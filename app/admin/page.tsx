"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Navbar } from "@/components/navbar"
import { formatDate, formatCurrency } from "@/lib/utils"

const STAFF_EMAIL_DOMAIN =
  process.env.NEXT_PUBLIC_STAFF_EMAIL_DOMAIN || "@fastticket.com"

type Event = {
  id: string
  title: string
  description: string
  date: string
  venue: string
  venueAddress: string | null
  image: string | null
  totalCapacity: number
  remainingTickets: number
  price: number
}

export default function AdminPage() {
  const { data: session, status } = useSession()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    venue: "",
    venueAddress: "",
    image: "",
    totalCapacity: "100",
    price: "0",
  })

  const isStaff =
    session?.user?.email?.endsWith(STAFF_EMAIL_DOMAIN) ?? false

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/admin/events")
      if (res.ok) {
        const data = await res.json()
        setEvents(data)
      }
    } catch {
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (status === "unauthenticated" || (status === "authenticated" && !isStaff)) {
      setLoading(false)
      return
    }
    if (status === "authenticated" && isStaff) {
      fetchEvents()
    }
  }, [status, isStaff])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          date: form.date || new Date().toISOString(),
          venue: form.venue.trim(),
          venueAddress: form.venueAddress.trim() || undefined,
          image: form.image.trim() || undefined,
          totalCapacity: parseInt(form.totalCapacity, 10) || 0,
          price: parseFloat(form.price) || 0,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to create event")
        return
      }
      setForm({
        title: "",
        description: "",
        date: "",
        venue: "",
        venueAddress: "",
        image: "",
        totalCapacity: "100",
        price: "0",
      })
      await fetchEvents()
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (eventId: string, eventTitle: string) => {
    if (!confirm(`Delete "${eventTitle}"? This will also remove all tickets and reservations for this event. This cannot be undone.`)) {
      return
    }
    setError(null)
    setDeletingId(eventId)
    try {
      const res = await fetch(`/api/admin/events/${eventId}`, { method: "DELETE" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to delete event")
        return
      }
      await fetchEvents()
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setDeletingId(null)
    }
  }

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (!selected) return
    if (!selected.type.startsWith("image/")) {
      setError("Please select an image file (JPEG, PNG, GIF, or WebP)")
      return
    }
    setError(null)
    setUploadingImage(true)
    try {
      const formData = new FormData()
      formData.append("image", selected)
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Upload failed")
        return
      }
      setForm((f) => ({ ...f, image: data.url }))
    } catch {
      setError("Failed to upload image")
    } finally {
      setUploadingImage(false)
      e.target.value = ""
    }
  }

  if (status === "loading" || (status === "authenticated" && isStaff && loading)) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="container py-12 flex justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </main>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="container py-12">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle>Sign in required</CardTitle>
              <CardDescription>
                You must be signed in to access the admin area.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/auth/signin?callbackUrl=/admin">
                <Button>Sign In</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  if (!isStaff) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="container py-12">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle>Access denied</CardTitle>
              <CardDescription>
                Only staff can access the admin area. Your email domain must match the configured staff domain.
              </CardDescription>
            </CardHeader>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12 space-y-10">
        <div>
          <h1 className="text-3xl font-bold mb-2">Admin – Events</h1>
          <p className="text-muted-foreground">
            Add events and manage your ticketing. Only staff can access this page.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Add event</CardTitle>
            <CardDescription>
              Create a new event. It will appear on the homepage and be available for ticket sales.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                  {error}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Summer Music Festival 2026"
                    required
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="description">Description *</Label>
                  <textarea
                    id="description"
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Describe the event..."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date & time *</Label>
                  <Input
                    id="date"
                    type="datetime-local"
                    value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="venue">Venue *</Label>
                  <Input
                    id="venue"
                    value={form.venue}
                    onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
                    placeholder="e.g. Central Park"
                    required
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="venueAddress">Venue address (optional)</Label>
                  <Input
                    id="venueAddress"
                    value={form.venueAddress}
                    onChange={(e) => setForm((f) => ({ ...f, venueAddress: e.target.value }))}
                    placeholder="123 Park Ave, New York, NY"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalCapacity">Total capacity *</Label>
                  <Input
                    id="totalCapacity"
                    type="number"
                    min={1}
                    value={form.totalCapacity}
                    onChange={(e) => setForm((f) => ({ ...f, totalCapacity: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price (USD) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min={0}
                    step={0.01}
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="0"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Minimum charge for Stripe is $0.50. Use 0 for free events.
                  </p>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Event image (optional)</Label>
                  <div className="space-y-2">
                    <Input
                      id="image"
                      type="url"
                      value={form.image}
                      onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                      placeholder="Paste image URL or upload below"
                    />
                    <div className="flex items-center gap-2 flex-wrap">
                      <Label htmlFor="image-upload" className="cursor-pointer">
                        <span className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2">
                          {uploadingImage ? "Uploading…" : "Upload image file"}
                        </span>
                        <input
                          id="image-upload"
                          type="file"
                          accept="image/jpeg,image/png,image/gif,image/webp"
                          className="sr-only"
                          disabled={uploadingImage}
                          onChange={handleImageFileChange}
                        />
                      </Label>
                      <span className="text-xs text-muted-foreground">
                        JPEG, PNG, GIF or WebP, max 5MB
                      </span>
                    </div>
                    {form.image && (
                      <div className="mt-2">
                        <p className="text-xs text-muted-foreground mb-1">Preview:</p>
                        <img
                          src={form.image}
                          alt="Event"
                          className="h-32 w-auto rounded-md border object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Creating…" : "Add event"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>All events</CardTitle>
            <CardDescription>
              Events you’ve added. New events appear on the homepage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-muted-foreground">No events yet. Add one above.</p>
            ) : (
              <ul className="space-y-3">
                {events.map((event) => {
                  const isPast = new Date(event.date) < new Date()
                  const isSoldOut = event.remainingTickets === 0
                  return (
                    <li
                      key={event.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-4"
                    >
                      <div>
                        <Link
                          href={`/events/${event.id}`}
                          className="font-medium hover:underline"
                        >
                          {event.title}
                        </Link>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(event.date)} · {event.venue}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {event.remainingTickets} / {event.totalCapacity} left ·{" "}
                          {formatCurrency(event.price)}
                          {isPast && " · Past"}
                          {!isPast && isSoldOut && " · Sold out"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link href={`/events/${event.id}`}>
                          <Button variant="outline" size="sm">View</Button>
                        </Link>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={deletingId === event.id}
                          onClick={() => handleDelete(event.id, event.title)}
                        >
                          {deletingId === event.id ? "Deleting…" : "Delete"}
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
