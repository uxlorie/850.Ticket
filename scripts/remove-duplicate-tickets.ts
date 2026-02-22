/**
 * One-time script: removes duplicate tickets from the same purchase
 * (same user, event, and purchase within 5 seconds). Keeps the first, deletes the rest.
 * Run with: npx tsx scripts/remove-duplicate-tickets.ts
 */
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const tickets = await prisma.ticket.findMany({
    orderBy: [{ userId: "asc" }, { eventId: "asc" }, { purchaseTimestamp: "asc" }],
  })

  const toDelete: string[] = []
  for (let i = 1; i < tickets.length; i++) {
    const prev = tickets[i - 1]
    const curr = tickets[i]
    const samePurchase =
      prev.userId === curr.userId &&
      prev.eventId === curr.eventId &&
      Math.abs(prev.purchaseTimestamp.getTime() - curr.purchaseTimestamp.getTime()) < 5000
    if (samePurchase) toDelete.push(curr.id)
  }

  if (toDelete.length === 0) {
    console.log("No duplicate tickets found.")
    return
  }

  await prisma.ticket.deleteMany({
    where: { id: { in: toDelete } },
  })
  console.log(`Removed ${toDelete.length} duplicate ticket(s).`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
