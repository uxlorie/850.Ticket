import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"

/**
 * Mobile-friendly auth endpoint
 * Returns a simple token for mobile apps
 */
export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    // Use NextAuth credentials provider logic
    const { prisma } = await import("@/lib/db")
    const bcrypt = await import("bcryptjs")

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password required" },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user || !user.password) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      )
    }

    const isValid = await bcrypt.default.compare(password, user.password)

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      )
    }

    // Return success (mobile app can store email as token)
    return NextResponse.json({
      token: "authenticated",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    console.error("Mobile auth error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
