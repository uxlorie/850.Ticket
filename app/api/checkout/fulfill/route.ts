import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Stripe from "stripe"
import { prisma } from "@/lib/db"
import { generateQRHash } from "@/lib/qr"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

/**
 * After payment, if the webhook hasn't run yet (e.g. local dev without Stripe CLI),
 * this endpoint creates the tickets from the checkout session.
 * Idempotent: if reservation was already consumed by webhook, does nothing.
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { session_id: sessionId } = await request.json()
    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing session_id" },
        { status: 400 }
      )
    }

    const checkoutSession = await stripe.checkout.sessions.retrieve(
      sessionId as string
    )

    if (checkoutSession.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment not completed" },
        { status: 400 }
      )
    }

    const eventId = checkoutSession.metadata?.eventId
    const userId = checkoutSession.metadata?.userId
    const reservationId = checkoutSession.metadata?.reservationId
    const quantity = parseInt(checkoutSession.metadata?.quantity || "1")

    if (!eventId || !userId || userId !== session.user.id) {
      return NextResponse.json({ error: "Invalid session" }, { status: 400 })
    }

    const stripeSessionId = checkoutSession.id
    const alreadyFulfilled = await prisma.ticket.count({
      where: { stripeSessionId },
    })
    if (alreadyFulfilled > 0) {
      return NextResponse.json({ ok: true, created: false })
    }

    const reservation = await prisma.ticketReservation.findUnique({
      where: { id: reservationId || "" },
    })

    for (let i = 0; i < quantity; i++) {
      const ticket = await prisma.ticket.create({
        data: {
          userId,
          eventId,
          qrHash: "",
          stripeSessionId,
        },
      })
      const qrHash = generateQRHash(ticket.id)
      await prisma.ticket.update({
        where: { id: ticket.id },
        data: { qrHash },
      })
    }

    if (reservation) {
      await prisma.ticketReservation.delete({
        where: { id: reservationId! },
      })
    }

    await prisma.event.update({
      where: { id: eventId },
      data: {
        remainingTickets: { decrement: quantity },
      },
    })

    return NextResponse.json({ ok: true, created: true })
  } catch (error) {
    console.error("Fulfill error:", error)
    return NextResponse.json(
      { error: "Could not fulfill order" },
      { status: 500 }
    )
  }
}
