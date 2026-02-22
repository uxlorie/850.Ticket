import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { verifyQRHash } from "@/lib/qr"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

const STAFF_EMAIL_DOMAIN = process.env.STAFF_EMAIL_DOMAIN || "@fastticket.com"

export async function POST(request: Request) {
  try {
    // Verify staff access
    // For mobile apps, check Authorization header or session
    const authHeader = request.headers.get("authorization")
    let userEmail: string | null = null

    if (authHeader) {
      // Mobile app might send email in header
      userEmail = authHeader.replace("Bearer ", "")
    } else {
      // Web app uses session
      const session = await getServerSession(authOptions)
      userEmail = session?.user?.email || null
    }

    if (!userEmail) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!userEmail.endsWith(STAFF_EMAIL_DOMAIN)) {
      return NextResponse.json(
        { error: "Staff access required" },
        { status: 403 }
      )
    }

    const { ticketId, hash } = await request.json()

    if (!ticketId || !hash) {
      return NextResponse.json(
        { error: "Missing ticketId or hash" },
        { status: 400 }
      )
    }

    // Verify hash
    if (!verifyQRHash(ticketId, hash)) {
      return NextResponse.json(
        {
          valid: false,
          error: "Invalid ticket",
        },
        { status: 200 }
      )
    }

    // Find ticket
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        event: true,
      },
    })

    if (!ticket) {
      return NextResponse.json(
        {
          valid: false,
          error: "Ticket not found",
        },
        { status: 200 }
      )
    }

    // Check status
    if (ticket.status === "USED") {
      return NextResponse.json(
        {
          valid: false,
          error: "Ticket already scanned",
          ticket: {
            id: ticket.id,
            eventTitle: ticket.event.title,
            scannedAt: ticket.scannedAt,
          },
        },
        { status: 200 }
      )
    }

    if (ticket.status === "CANCELLED") {
      return NextResponse.json(
        {
          valid: false,
          error: "Ticket cancelled",
        },
        { status: 200 }
      )
    }

    // Mark as used
    await prisma.ticket.update({
      where: { id: ticketId },
      data: {
        status: "USED",
        scannedAt: new Date(),
      },
    })

    return NextResponse.json({
      valid: true,
      ticket: {
        id: ticket.id,
        eventTitle: ticket.event.title,
        eventDate: ticket.event.date,
        venue: ticket.event.venue,
      },
    })
  } catch (error) {
    console.error("Verification error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
