import { Navbar } from "@/components/navbar"
import { EventList } from "@/components/event-list"

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Discover Music Events</h1>
          <p className="text-muted-foreground">
            Find and purchase tickets for your favorite concerts and shows
          </p>
        </div>
        <EventList />
      </main>
    </div>
  )
}
