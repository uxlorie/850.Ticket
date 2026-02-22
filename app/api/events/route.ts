import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  try {
    const events = await prisma.event.findMany({
      where: {
        date: {
          gte: new Date(),
        },
        remainingTickets: {
          gt: 0,
        },
      },
      orderBy: {
        date: "asc",
      },
      take: 12,
    })
    return NextResponse.json(events)
  } catch (error) {
    console.error("Failed to load events:", error)
    return NextResponse.json([], { status: 200 })
  }
}
