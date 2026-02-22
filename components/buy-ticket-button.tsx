"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface BuyTicketButtonProps {
  eventId: string
  price: number
}

export function BuyTicketButton({ eventId, price }: BuyTicketButtonProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleClick = () => {
    if (!session) {
      router.push(`/auth/signin?callbackUrl=/events/${eventId}`)
      return
    }
    router.push(`/checkout?eventId=${eventId}`)
  }

  return (
    <Button onClick={handleClick} disabled={loading} size="lg" className="w-full md:w-auto">
      {loading ? "Processing..." : `Buy Ticket - $${price.toFixed(2)}`}
    </Button>
  )
}
