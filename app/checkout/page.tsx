"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { loadStripe } from "@stripe/stripe-js"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "pk_test_placeholder"
)

export default function CheckoutPage() {
  const searchParams = useSearchParams()
  const eventId = searchParams.get("eventId")
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/auth/signin?callbackUrl=/checkout?eventId=${eventId}`)
    }
  }, [status, router, eventId])

  const handleCheckout = async () => {
    if (!eventId) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/checkout/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, quantity: 1 }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Checkout failed")
        setLoading(false)
        return
      }

      const sessionId = data.sessionId
      const stripe = await stripePromise
      if (stripe && sessionId) {
        await stripe.redirectToCheckout({ sessionId })
      } else {
        setError("Could not start payment")
      }
    } catch (err) {
      console.error("Checkout error:", err)
      setError("Something went wrong. Please try again.")
    }
    setLoading(false)
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="container py-12">
          <p>Loading...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold mb-4">Checkout</h1>
          {error && (
            <div className="mb-4 p-3 text-sm text-destructive bg-destructive/10 rounded-md">
              {error}
            </div>
          )}
          <Button
            onClick={handleCheckout}
            disabled={loading || !eventId}
            className="w-full"
            size="lg"
          >
            {loading ? "Processing..." : "Proceed to Payment"}
          </Button>
        </div>
      </main>
    </div>
  )
}
