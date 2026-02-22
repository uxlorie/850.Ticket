import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDate } from "@/lib/utils"
import { TicketQRCode } from "@/components/ticket-qrcode"

async function getTickets(userId: string) {
  const tickets = await prisma.ticket.findMany({
    where: { userId },
    include: {
      event: true,
    },
    orderBy: {
      purchaseTimestamp: "desc",
    },
  })
  return tickets
}

export default async function TicketsPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect("/auth/signin?callbackUrl=/tickets")
  }

  const tickets = await getTickets(session.user.id)

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12">
        <h1 className="text-3xl font-bold mb-8">My Tickets</h1>

        {tickets.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              You don't have any tickets yet
            </p>
            <a href="/" className="text-primary hover:underline">
              Browse events
            </a>
          </div>
        ) : (
          <div className="grid gap-6">
            {tickets.map((ticket) => (
              <Card key={ticket.id}>
                <CardHeader>
                  <CardTitle>{ticket.event.title}</CardTitle>
                  <CardDescription>
                    {ticket.event.venue} • {formatDate(ticket.event.date)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                    <div className="flex-1">
                      <div className="space-y-2">
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Ticket ID
                          </p>
                          <p className="font-mono text-sm">{ticket.id}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Status
                          </p>
                          <p
                            className={`text-sm font-semibold ${
                              ticket.status === "USED"
                                ? "text-destructive"
                                : ticket.status === "CANCELLED"
                                ? "text-muted-foreground"
                                : "text-green-600"
                            }`}
                          >
                            {ticket.status === "ACTIVE" && "Active"}
                            {ticket.status === "USED" && "Used"}
                            {ticket.status === "CANCELLED" && "Cancelled"}
                          </p>
                        </div>
                        {ticket.scannedAt && (
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Scanned at
                            </p>
                            <p className="text-sm">
                              {formatDate(ticket.scannedAt)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    {ticket.status === "ACTIVE" && (
                      <div className="flex-shrink-0">
                        <TicketQRCode qrHash={ticket.qrHash} ticketId={ticket.id} />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
