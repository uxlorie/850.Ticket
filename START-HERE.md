# FastTicket – Start Here

Setup is done. Run these commands **in order** from the project folder:

```bash
cd /Users/lorie/fastticket

# 1. Generate the database client
npm run db:generate

# 2. Create the database and tables
npm run db:push

# 3. Add sample events
npm run db:seed

# 4. Start the app
npm run dev
```

Then open **http://localhost:3000** in your browser.

---

## What’s configured

- **Database:** SQLite (file `prisma/dev.db`) – no PostgreSQL install needed.
- **Environment:** `.env` created with dev secrets and placeholders.
- **Staff scanner:** Only emails ending with `@fastticket.com` can use the scanner. To test with your email, change `STAFF_EMAIL_DOMAIN` in `.env` to your domain (e.g. `@gmail.com`).

## Payments (optional)

To test real checkout:

1. Sign up at [Stripe](https://stripe.com) and get **test** API keys.
2. In `.env`, set:
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `STRIPE_SECRET_KEY`
3. For webhooks (e.g. after payment), add `STRIPE_WEBHOOK_SECRET` from the Stripe dashboard.

Until Stripe is set up, the rest of the app (browse events, sign up, sign in, My Tickets) works; only the payment step will fail.

## If something fails

- **`npm run db:generate` or `db:push` errors:** Make sure you’re in `/Users/lorie/fastticket` and have run `npm install`.
- **“Module not found” or Prisma errors:** Run `npm install` again, then `npm run db:generate`.
- **Port in use:** Either stop the other app or use `npm run dev -- -p 3001` to use port 3001.
