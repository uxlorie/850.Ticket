import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Update old 1¢ test event to 50¢ if it exists (Stripe minimum)
  await prisma.event.updateMany({
    where: { title: 'Test Payment - $0.01' },
    data: { title: 'Test Payment - $0.50', price: 0.50 },
  }).catch(() => {})

  // Create sample events
  const events = [
    {
      title: 'Test Payment - $0.50',
      description: 'Use this event to test Stripe checkout. Minimum charge is 50¢ (Stripe requirement).',
      date: new Date('2026-12-31T20:00:00Z'),
      venue: 'Test Venue',
      venueAddress: '123 Test St',
      image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
      totalCapacity: 100,
      remainingTickets: 100,
      price: 0.50,
    },
    {
      title: 'Summer Music Festival 2026',
      description: 'Join us for an amazing day of live music featuring top artists from around the world. Food trucks, drinks, and great vibes!',
      date: new Date('2026-07-15T18:00:00Z'),
      venue: 'Central Park',
      venueAddress: '123 Park Avenue, New York, NY',
      image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
      totalCapacity: 5000,
      remainingTickets: 5000,
      price: 75.00,
    },
    {
      title: 'Jazz Night at Blue Note',
      description: 'An intimate evening of smooth jazz featuring Grammy-winning artists. Limited seating available.',
      date: new Date('2026-06-20T20:00:00Z'),
      venue: 'Blue Note Jazz Club',
      venueAddress: '131 W 3rd St, New York, NY',
      image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800',
      totalCapacity: 200,
      remainingTickets: 150,
      price: 45.00,
    },
    {
      title: 'Rock Concert: The Legends Tour',
      description: 'Experience the greatest rock bands of all time in one epic night. This is a once-in-a-lifetime event!',
      date: new Date('2026-08-10T19:00:00Z'),
      venue: 'Madison Square Garden',
      venueAddress: '4 Pennsylvania Plaza, New York, NY',
      image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
      totalCapacity: 20000,
      remainingTickets: 18500,
      price: 120.00,
    },
    {
      title: 'Electronic Music Festival',
      description: 'Dance the night away with world-renowned DJs and electronic music producers. State-of-the-art sound and lighting.',
      date: new Date('2026-09-05T17:00:00Z'),
      venue: 'Brooklyn Mirage',
      venueAddress: '140 Stewart Ave, Brooklyn, NY',
      image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800',
      totalCapacity: 6000,
      remainingTickets: 4500,
      price: 85.00,
    },
  ]

  for (const event of events) {
    await prisma.event.upsert({
      where: { title: event.title },
      update: {},
      create: event,
    })
  }

  console.log('✅ Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
