"use client"

import { QRCodeSVG } from "qrcode.react"

interface TicketQRCodeProps {
  qrHash: string
  ticketId: string
}

export function TicketQRCode({ qrHash, ticketId }: TicketQRCodeProps) {
  // QR code contains both ticket ID and hash for verification
  const qrData = JSON.stringify({
    ticketId,
    hash: qrHash,
  })

  return (
    <div className="p-4 bg-white rounded-lg border-2 border-gray-200">
      <QRCodeSVG value={qrData} size={200} level="H" />
      <p className="text-xs text-center mt-2 text-muted-foreground">
        Show this QR code at the venue
      </p>
    </div>
  )
}
