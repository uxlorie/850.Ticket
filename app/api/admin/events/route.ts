import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

const STAFF_EMAIL_DOMAIN = process.env.STAFF_EMAIL_DOMAIN || "@fastticket.com"

async function checkStaff(): Promise<NextResponse | null> {
  const session = await getServerSession(authOptions)
  const email = session?.user?.email ?? null
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!email.endsWith(STAFF_EMAIL_DOMAIN)) {
    return NextResponse.json(
      { error: "Staff access required" },
      { status: 403 }
    )
  }
  return null
}

export async function GET() {
  const authError = await checkStaff()
  if (authError) return authError

  try {
    const events = await prisma.event.findMany({
      orderBy: { date: "desc" },
    })
    return NextResponse.json(events)
  } catch (error) {
    console.error("Admin events list error:", error)
    return NextResponse.json(
      { error: "Failed to load events" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const authError = await checkStaff()
  if (authError) return authError

  try {
    const body = await request.json()
    const {
      title,
      description,
      date,
      venue,
      venueAddress,
      image,
      totalCapacity,
      price,
    } = body

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      )
    }
    if (!description || typeof description !== "string" || !description.trim()) {
      return NextResponse.json(
        { error: "Description is required" },
        { status: 400 }
      )
    }
    if (!date) {
      return NextResponse.json(
        { error: "Date is required" },
        { status: 400 }
      )
    }
    if (!venue || typeof venue !== "string" || !venue.trim()) {
      return NextResponse.json(
        { error: "Venue is required" },
        { status: 400 }
      )
    }
    const capacity = parseInt(String(totalCapacity), 10)
    if (Number.isNaN(capacity) || capacity < 1) {
      return NextResponse.json(
        { error: "Total capacity must be at least 1" },
        { status: 400 }
      )
    }
    const priceNum = parseFloat(String(price))
    if (Number.isNaN(priceNum) || priceNum < 0) {
      return NextResponse.json(
        { error: "Price must be 0 or greater" },
        { status: 400 }
      )
    }

    const eventDate = new Date(date)
    if (Number.isNaN(eventDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid date" },
        { status: 400 }
      )
    }

    const event = await prisma.event.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        date: eventDate,
        venue: venue.trim(),
        venueAddress:
          venueAddress != null && String(venueAddress).trim() !== ""
            ? String(venueAddress).trim()
            : null,
        image:
          image != null && String(image).trim() !== ""
            ? String(image).trim()
            : null,
        totalCapacity: capacity,
        remainingTickets: capacity,
        price: priceNum,
      },
    })

    return NextResponse.json(event)
  } catch (error) {
    console.error("Admin create event error:", error)
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    )
  }
}
