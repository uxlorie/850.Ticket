# FastTicket - Event Ticketing Platform

A full-stack event ticketing platform built with Next.js, TypeScript, PostgreSQL, and React Native.

## Features

- 🎫 Event discovery and browsing
- 🔐 User authentication (Email/Password & Google OAuth)
- 💳 Secure checkout with Stripe
- 📱 QR code tickets with secure verification
- 📱 Mobile staff scanner app for ticket validation
- ⚡ Real-time ticket reservation system
- 🔒 Secure QR code generation with signed hashes

## Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Shadcn/UI
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js
- **Payments**: Stripe
- **Mobile**: React Native (Expo)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Stripe account (for payments)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Configure your `.env` file with:
- Database URL
- NextAuth secret and OAuth credentials
- Stripe keys
- QR code secret key

4. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

5. Run the development server:
```bash
npm run dev
```

6. For the mobile scanner app:
```bash
cd mobile-scanner
npm install
npx expo start
```

## Project Structure

```
fastticket/
├── app/                 # Next.js app directory
│   ├── api/            # API routes
│   ├── (auth)/         # Auth pages
│   └── ...             # Other pages
├── components/          # React components
├── lib/                 # Utilities and configurations
├── prisma/              # Database schema
└── mobile-scanner/      # React Native scanner app
```

## Environment Variables

See `.env.example` for required environment variables.
