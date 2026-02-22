import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Stripe from "stripe"
import { prisma } from "@/lib/db"
import { reserveTickets } from "@/lib/reservation"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { eventId, quantity = 1 } = await request.json()

    // Get event
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    })

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    if (event.remainingTickets < quantity) {
      return NextResponse.json(
        { error: "Not enough tickets available" },
        { status: 400 }
      )
    }

    // Reserve tickets
    const reservation = await reserveTickets(
      eventId,
      quantity,
      session.user.id
    )

    if (!reservation.success) {
      return NextResponse.json(
        { error: reservation.error || "Failed to reserve tickets" },
        { status: 400 }
      )
    }

    // Stripe minimum is 50 cents USD
    const amountCents = Math.round(event.price * 100)
    if (amountCents < 50) {
      return NextResponse.json(
        { error: "Minimum charge is $0.50 (Stripe requirement)" },
        { status: 400 }
      )
    }

    const baseUrl =
      process.env.NEXTAUTH_URL || "http://localhost:3000"
    if (!baseUrl.startsWith("http")) {
      return NextResponse.json(
        { error: "NEXTAUTH_URL must be set to a full URL (e.g. http://localhost:3000)" },
        { status: 500 }
      )
    }

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: event.title,
              description: `${event.venue} - ${new Date(event.date).toLocaleDateString()}`,
            },
            unit_amount: amountCents,
          },
          quantity,
        },
      ],
      mode: "payment",
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/events/${eventId}`,
      metadata: {
        eventId,
        userId: session.user.id,
        reservationId: reservation.reservationId!,
        quantity: quantity.toString(),
      },
    })

    return NextResponse.json({ sessionId: checkoutSession.id })
  } catch (error: unknown) {
    console.error("Checkout error:", error)
    let message = "Internal server error"
    if (error && typeof error === "object") {
      if ("message" in error) message = String((error as { message: unknown }).message)
      if ("raw" in error && (error as { raw: { message?: string } }).raw?.message)
        message = (error as { raw: { message: string } }).raw.message
    }
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}
