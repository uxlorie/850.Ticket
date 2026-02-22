import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

const STAFF_EMAIL_DOMAIN = process.env.STAFF_EMAIL_DOMAIN || "@fastticket.com"

export async function GET(request: Request) {
  try {
    // Support both session (web) and header (mobile) auth
    const authHeader = request.headers.get("authorization")
    let userEmail: string | null = null

    if (authHeader) {
      userEmail = authHeader.replace("Bearer ", "")
    } else {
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

    const { searchParams } = new URL(request.url)
    const eventId = searchParams.get("eventId")

    if (!eventId) {
      return NextResponse.json(
        { error: "eventId required" },
        { status: 400 }
      )
    }

    const totalSold = await prisma.ticket.count({
      where: {
        eventId,
        status: {
          in: ["ACTIVE", "USED"],
        },
      },
    })

    const checkedIn = await prisma.ticket.count({
      where: {
        eventId,
        status: "USED",
      },
    })

    return NextResponse.json({
      totalSold,
      checkedIn,
      remaining: totalSold - checkedIn,
    })
  } catch (error) {
    console.error("Stats error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
