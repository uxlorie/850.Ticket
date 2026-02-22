import { notFound } from "next/navigation"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/navbar"
import { formatDate, formatCurrency } from "@/lib/utils"
import Image from "next/image"
import { BuyTicketButton } from "@/components/buy-ticket-button"

async function getEvent(id: string) {
  const event = await prisma.event.findUnique({
    where: { id },
  })
  return event
}

export default async function EventPage({
  params,
}: {
  params: { id: string }
}) {
  const event = await getEvent(params.id)

  if (!event) {
    notFound()
  }

  const isSoldOut = event.remainingTickets === 0
  const isPast = new Date(event.date) < new Date()

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {event.image && (
            <div className="relative h-96 w-full rounded-lg overflow-hidden">
              <Image
                src={event.image}
                alt={event.title}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div>
            <h1 className="text-4xl font-bold mb-4">{event.title}</h1>
            <div className="space-y-4 mb-6">
              <div>
                <p className="text-sm text-muted-foreground">Date & Time</p>
                <p className="text-lg">{formatDate(event.date)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Venue</p>
                <p className="text-lg">{event.venue}</p>
                {event.venueAddress && (
                  <p className="text-sm text-muted-foreground">
                    {event.venueAddress}
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Price</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(event.price)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Availability</p>
                <p className="text-lg">
                  {event.remainingTickets} of {event.totalCapacity} tickets
                  remaining
                </p>
              </div>
            </div>
            {isPast ? (
              <Button disabled>Event has passed</Button>
            ) : isSoldOut ? (
              <Button disabled>Sold Out</Button>
            ) : (
              <BuyTicketButton eventId={event.id} price={event.price} />
            )}
          </div>
        </div>
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>About this event</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{event.description}</p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
