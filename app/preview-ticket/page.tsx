import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TicketQRCode } from "@/components/ticket-qrcode"
import { Navbar } from "@/components/navbar"

export default function PreviewTicketPage() {
  const mockTicket = {
    id: "clxy_sample_ticket_123",
    event: {
      title: "Summer Music Festival 2026",
      venue: "Central Park",
      date: new Date("2026-07-15T18:00:00Z"),
    },
    qrHash: "a1b2c3d4e5f6sample_hash_for_display_only",
    status: "ACTIVE",
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">My Tickets</h1>
          <p className="text-sm text-muted-foreground">
            Preview — sample ticket only
          </p>
        </div>

        <div className="grid gap-6 max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>{mockTicket.event.title}</CardTitle>
              <CardDescription>
                {mockTicket.event.venue} •{" "}
                {mockTicket.event.date.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                <div className="flex-1 space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Ticket ID</p>
                    <p className="font-mono text-sm">{mockTicket.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <p className="text-sm font-semibold text-green-600">
                      Active
                    </p>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <TicketQRCode
                    qrHash={mockTicket.qrHash}
                    ticketId={mockTicket.id}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          Real tickets look like this and appear under My Tickets after purchase. This QR is for preview only.
        </p>
        <Link href="/">
          <Button variant="outline" className="mt-4">
            Back to home
          </Button>
        </Link>
      </main>
    </div>
  )
}
