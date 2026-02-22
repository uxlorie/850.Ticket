import * as crypto from 'crypto'

const QR_SECRET = process.env.QR_CODE_SECRET || 'default-secret-change-in-production'

/**
 * Generate a secure hash for QR code
 * Uses SHA256 with ticket ID and secret key
 */
export function generateQRHash(ticketId: string): string {
  const hash = crypto
    .createHash('sha256')
    .update(`${ticketId}:${QR_SECRET}`)
    .digest('hex')
  return hash
}

/**
 * Verify a QR hash against a ticket ID
 */
export function verifyQRHash(ticketId: string, hash: string): boolean {
  const expectedHash = generateQRHash(ticketId)
  return crypto.timingSafeEqual(
    Buffer.from(hash),
    Buffer.from(expectedHash)
  )
}
