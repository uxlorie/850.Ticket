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

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await checkStaff()
  if (authError) return authError

  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: "Event ID required" }, { status: 400 })
  }

  try {
    const event = await prisma.event.findUnique({ where: { id } })
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    await prisma.event.delete({
      where: { id },
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Admin delete event error:", error)
    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    )
  }
}
