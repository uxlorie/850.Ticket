import { prisma } from './db'

const RESERVATION_DURATION_MINUTES = 10

/**
 * Reserve tickets for an event (prevents overselling)
 * Returns true if reservation successful, false if not enough tickets available
 */
export async function reserveTickets(
  eventId: string,
  quantity: number,
  userId?: string,
  sessionId?: string
): Promise<{ success: boolean; reservationId?: string; error?: string }> {
  // Check available tickets
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  })

  if (!event) {
    return { success: false, error: 'Event not found' }
  }

  // Count existing reservations that haven't expired
  const activeReservations = await prisma.ticketReservation.count({
    where: {
      eventId,
      expiresAt: {
        gt: new Date(),
      },
    },
  })

  // Count sold tickets
  const soldTickets = await prisma.ticket.count({
    where: {
      eventId,
      status: {
        in: ['ACTIVE', 'USED'],
      },
    },
  })

  const availableTickets = event.totalCapacity - soldTickets - activeReservations

  if (availableTickets < quantity) {
    return {
      success: false,
      error: `Only ${availableTickets} tickets available`,
    }
  }

  // Create reservation
  const expiresAt = new Date()
  expiresAt.setMinutes(expiresAt.getMinutes() + RESERVATION_DURATION_MINUTES)

  const reservation = await prisma.ticketReservation.create({
    data: {
      eventId,
      userId,
      sessionId,
      quantity,
      expiresAt,
    },
  })

  return { success: true, reservationId: reservation.id }
}

/**
 * Clean up expired reservations
 */
export async function cleanupExpiredReservations() {
  await prisma.ticketReservation.deleteMany({
    where: {
      expiresAt: {
        lt: new Date(),
      },
    },
  })
}
