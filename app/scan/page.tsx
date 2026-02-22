"use client"

import { useEffect, useRef, useState } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import jsQR from "jsqr"
import { Button } from "@/components/ui/button"

const STAFF_EMAIL_DOMAIN =
  process.env.NEXT_PUBLIC_STAFF_EMAIL_DOMAIN || "@fastticket.com"

export default function ScanPage() {
  const { data: session, status } = useSession()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [result, setResult] = useState<"valid" | "invalid" | "error" | null>(null)
  const [message, setMessage] = useState("")
  const [cameraError, setCameraError] = useState<string | null>(null)
  const verifyingRef = useRef(false)

  const isStaff =
    session?.user?.email?.endsWith(STAFF_EMAIL_DOMAIN) ?? false

  useEffect(() => {
    if (!isStaff || status !== "authenticated") return

    let stream: MediaStream | null = null
    let animationId: number
    let stopped = false

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        setCameraError(null)
        scanLoop()
      } catch (err) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
          })
          if (videoRef.current) {
            videoRef.current.srcObject = stream
            await videoRef.current.play()
          }
          setCameraError(null)
          scanLoop()
        } catch {
          setCameraError(
            "Camera access denied. Allow camera for this site in your browser settings, then refresh."
          )
        }
      }
    }

    const scanLoop = () => {
      if (stopped) return
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas || !stream || verifyingRef.current) {
        animationId = requestAnimationFrame(scanLoop)
        return
      }

      const ctx = canvas.getContext("2d")
      if (!ctx || video.readyState !== video.HAVE_ENOUGH_DATA) {
        animationId = requestAnimationFrame(scanLoop)
        return
      }

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.drawImage(video, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

      try {
        const code = jsQR(imageData.data, imageData.width, imageData.height)
        if (code) {
          verifyingRef.current = true
          verifyTicket(code.data)
          return
        }
      } catch {
        // Continue scanning
      }

      animationId = requestAnimationFrame(scanLoop)
    }

    const verifyTicket = async (data: string) => {
      let qrData: { ticketId?: string; hash?: string }
      try {
        qrData = JSON.parse(data)
      } catch {
        setResult("invalid")
        setMessage("Invalid QR code")
        setTimeout(reset, 2000)
        return
      }

      const { ticketId, hash } = qrData
      if (!ticketId || !hash) {
        setResult("invalid")
        setMessage("Invalid ticket format")
        setTimeout(reset, 2000)
        return
      }

      try {
        const res = await fetch("/api/tickets/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ticketId, hash }),
        })
        const json = await res.json()
        if (json.valid) {
          setResult("valid")
          setMessage(`${json.ticket.eventTitle} ✓`)
        } else {
          setResult("invalid")
          setMessage(json.error || "Invalid ticket")
        }
      } catch {
        setResult("error")
        setMessage("Verification failed")
      }
      setTimeout(reset, 2000)
    }

    const reset = () => {
      setResult(null)
      setMessage("")
      verifyingRef.current = false
      if (!stopped) scanLoop()
    }

    startCamera()
    return () => {
      stopped = true
      if (animationId) cancelAnimationFrame(animationId)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [isStaff, status])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
        <p className="text-muted-foreground">Sign in to use the scanner</p>
        <Link href="/auth/signin?callbackUrl=/scan">
          <Button>Sign In</Button>
        </Link>
      </div>
    )
  }

  if (!isStaff) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 bg-background">
        <p className="text-muted-foreground text-center">
          Staff access required. Your email ({session.user?.email}) must end with{" "}
          <strong>{STAFF_EMAIL_DOMAIN}</strong>
        </p>
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          To use the scanner, add to your .env: STAFF_EMAIL_DOMAIN and
          NEXT_PUBLIC_STAFF_EMAIL_DOMAIN set to your email domain (e.g. @gmail.com), then restart the server.
        </p>
        <Link href="/">
          <Button variant="outline">Back to Events</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-black">
      <div className="p-4 flex justify-between items-center bg-black/80">
        <Link href="/">
          <Button variant="ghost" className="text-white">
            ← Back
          </Button>
        </Link>
        <span className="text-white font-medium">Scan Ticket</span>
        <span className="text-white/70 text-sm">{session.user?.email}</span>
      </div>

      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        <div className="absolute inset-0 bg-black/30 pointer-events-none" />
        <div className="absolute w-64 h-64 border-4 border-green-500 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />

        {cameraError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 bg-black/90 z-10">
            <p className="text-white text-center font-medium">{cameraError}</p>
            <p className="text-white/80 text-sm text-center max-w-sm">
              On iPhone: Settings → Safari → Camera → Allow. Then reload the page.
              <br />
              On Android: Tap the lock or info icon in the address bar → Permissions → Camera → Allow.
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                setCameraError(null)
                window.location.reload()
              }}
            >
              Reload page
            </Button>
          </div>
        )}

        {result && (
          <div
            className={`absolute bottom-1/4 left-4 right-4 p-4 rounded-lg text-center text-lg font-semibold ${
              result === "valid"
                ? "bg-green-600 text-white"
                : result === "invalid"
                ? "bg-red-600 text-white"
                : "bg-amber-600 text-white"
            }`}
          >
            {message}
          </div>
        )}
      </div>
    </div>
  )
}
