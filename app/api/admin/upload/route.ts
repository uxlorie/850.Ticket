import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

const STAFF_EMAIL_DOMAIN = process.env.STAFF_EMAIL_DOMAIN || "@fastticket.com"
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]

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

function getExtension(mimeType: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
    "image/webp": "webp",
  }
  return map[mimeType] || "jpg"
}

export async function POST(request: Request) {
  const authError = await checkStaff()
  if (authError) return authError

  try {
    const formData = await request.formData()
    const file = formData.get("image") ?? formData.get("file")
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      )
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image must be 5MB or smaller" },
        { status: 400 }
      )
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, GIF, and WebP images are allowed" },
        { status: 400 }
      )
    }

    const ext = getExtension(file.type)
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`
    const uploadDir = path.join(process.cwd(), "public", "uploads")
    await mkdir(uploadDir, { recursive: true })
    const filepath = path.join(uploadDir, filename)
    const bytes = await file.arrayBuffer()
    await writeFile(filepath, Buffer.from(bytes))

    const url = `/uploads/${filename}`
    return NextResponse.json({ url })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    )
  }
}
