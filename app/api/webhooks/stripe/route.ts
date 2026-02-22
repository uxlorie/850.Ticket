import { NextResponse } from "next/server"
import { headers } from "next/headers"
import Stripe from "stripe"
import { prisma } from "@/lib/db"
import { generateQRHash } from "@/lib/qr"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: Request) {
  const body = await request.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session

    const eventId = session.metadata?.eventId
    const userId = session.metadata?.userId
    const reservationId = session.metadata?.reservationId
    const quantity = parseInt(session.metadata?.quantity || "1")

    if (!eventId || !userId) {
      console.error("Missing metadata in checkout session")
      return NextResponse.json({ error: "Invalid session" }, { status: 400 })
    }

    const stripeSessionId = session.id
    const alreadyFulfilled = await prisma.ticket.count({
      where: { stripeSessionId },
    })
    if (alreadyFulfilled > 0) {
      if (reservationId) {
        await prisma.ticketReservation.deleteMany({
          where: { id: reservationId },
        })
      }
      return NextResponse.json({ received: true })
    }

    // Create tickets
    const tickets = []
    for (let i = 0; i < quantity; i++) {
      const ticket = await prisma.ticket.create({
        data: {
          userId,
          eventId,
          qrHash: "",
          stripeSessionId,
        },
      })

      // Generate secure QR hash
      const qrHash = generateQRHash(ticket.id)
      await prisma.ticket.update({
        where: { id: ticket.id },
        data: { qrHash },
      })

      tickets.push({ ...ticket, qrHash })
    }

    // Delete reservation
    if (reservationId) {
      await prisma.ticketReservation.delete({
        where: { id: reservationId },
      })
    }

    // Update event remaining tickets
    await prisma.event.update({
      where: { id: eventId },
      data: {
        remainingTickets: {
          decrement: quantity,
        },
      },
    })

    console.log(`Created ${quantity} tickets for event ${eventId}`)
  }

  return NextResponse.json({ received: true })
}
