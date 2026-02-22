# FastTicket Setup Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Stripe account (for payments)
- Google OAuth credentials (optional, for Google sign-in)

## Installation Steps

### 1. Install Dependencies

```bash
cd fastticket
npm install
```

### 2. Set Up Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_URL`: Your app URL (e.g., `http://localhost:3000`)
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
- `STRIPE_SECRET_KEY`: From Stripe dashboard
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: From Stripe dashboard
- `STRIPE_WEBHOOK_SECRET`: From Stripe webhook settings
- `QR_CODE_SECRET`: Generate with `openssl rand -base64 32`
- `STAFF_EMAIL_DOMAIN`: Domain for staff emails (e.g., `@fastticket.com`)
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: Optional, for Google OAuth

### 3. Set Up Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed sample events (optional)
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

### 5. Set Up Stripe Webhook

1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://your-domain.com/api/webhooks/stripe`
3. Select events: `checkout.session.completed`
4. Copy webhook secret to `.env`

### 6. Mobile Scanner Setup

```bash
cd mobile-scanner
npm install
```

Create `.env` file:
```
EXPO_PUBLIC_API_URL=http://your-api-url.com
```

Start Expo:
```bash
npx expo start
```

## Creating Staff Accounts

Staff accounts must have emails ending with `STAFF_EMAIL_DOMAIN`. Create them through:

1. Sign up normally on the web app
2. Or create directly in database:
```sql
INSERT INTO "User" (id, email, password, "createdAt", "updatedAt")
VALUES ('staff-id', 'staff@fastticket.com', '$2a$10$hashedpassword', NOW(), NOW());
```

## Testing

1. **Purchase Flow:**
   - Sign up/login
   - Browse events
   - Click "Buy Ticket"
   - Complete Stripe checkout
   - View ticket in "My Tickets"

2. **Scanner Flow:**
   - Sign in to mobile app with staff email
   - Scan QR code from ticket
   - Verify success/failure messages

3. **Security:**
   - Try scanning same ticket twice (should fail)
   - Try modifying QR code (should fail)

## Troubleshooting

- **Database connection issues:** Check `DATABASE_URL` format
- **Stripe webhook not working:** Ensure webhook URL is accessible and secret matches
- **QR codes not scanning:** Check camera permissions on mobile device
- **Staff access denied:** Verify email domain matches `STAFF_EMAIL_DOMAIN`
