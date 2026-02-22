# FastTicket: Real-World Setup & Payment (Stripe)

Your app already has Stripe wired up. Follow these steps to accept real payments and run in production.

---

## 1. Stripe (payment processor)

### Create a Stripe account
- Go to [stripe.com](https://stripe.com) and sign up.
- Complete business verification when you’re ready to go live (you can test first with test keys).

### Get your keys
1. In Stripe: **Developers → API keys**.
2. **Test mode** (toggle on):
   - **Publishable key** (starts with `pk_test_...`) → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key** (starts with `sk_test_...`) → `STRIPE_SECRET_KEY`
3. Add them to your `.env`:
   ```
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   ```

### Webhook (so tickets are created after payment)
Stripe calls your server when a payment succeeds. You must expose a public URL (localhost is only for testing).

**Option A – Testing with Stripe CLI (local)**  
1. Install [Stripe CLI](https://stripe.com/docs/stripe-cli).  
2. Run: `stripe login` then:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
3. Copy the **webhook signing secret** (e.g. `whsec_...`) and set it in `.env`:
   ```
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
4. Restart your app and complete a test purchase. The CLI forwards Stripe events to your local server.

**Option B – Production (deployed app)**  
1. Deploy your app first (e.g. Vercel) so you have a URL like `https://your-app.vercel.app`.  
2. In Stripe: **Developers → Webhooks → Add endpoint**.  
3. **Endpoint URL:** `https://your-app.vercel.app/api/webhooks/stripe`  
4. **Events:** select `checkout.session.completed`.  
5. Create the endpoint and copy the **Signing secret** → set as `STRIPE_WEBHOOK_SECRET` in your production env.

### Go live with real payments
1. In Stripe Dashboard, complete **Activate your account** (identity and business details).  
2. Switch to **Live mode** in the Stripe Dashboard.  
3. Copy the **live** publishable and secret keys (e.g. `pk_live_...`, `sk_live_...`).  
4. Create a **live** webhook for `https://your-production-domain.com/api/webhooks/stripe` and use the live webhook secret.  
5. In production env, set:
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...`
   - `STRIPE_SECRET_KEY=sk_live_...`
   - `STRIPE_WEBHOOK_SECRET=whsec_...` (live webhook secret)

---

## 2. Database for production

Development uses SQLite. For production, use **PostgreSQL** (recommended).

### Hosted PostgreSQL (no server to manage)
- **[Neon](https://neon.tech)** – free tier, good for Next.js  
- **[Supabase](https://supabase.com)** – free tier, includes DB + optional auth  
- **[Railway](https://railway.app)** – simple, has a free tier  

Create a project, get the connection string (e.g. `postgresql://user:pass@host/db?sslmode=require`), and set it as `DATABASE_URL` in production.

### Point the app at PostgreSQL
1. In `prisma/schema.prisma`, set:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. If you had SQLite-only changes (e.g. no enums), re-add enums if you want and run:
   ```bash
   npx prisma migrate dev --name init
   ```
   For a fresh production DB:
   ```bash
   npx prisma migrate deploy
   ```
3. Seed events if needed:
   ```bash
   npm run db:seed
   ```

---

## 3. Deploy the app (e.g. Vercel)

1. Push your code to **GitHub** (or GitLab/Bitbucket).  
2. Go to [vercel.com](https://vercel.com) and **Import** the repo.  
3. In **Settings → Environment Variables**, add every variable from `.env` (see list below). Use **Production** (and optionally Preview).  
4. Deploy. Your site will be `https://your-project.vercel.app` (or your custom domain).

### Important production env vars
- `DATABASE_URL` – PostgreSQL URL  
- `NEXTAUTH_URL` – **Must be your production URL**, e.g. `https://your-domain.com`  
- `NEXTAUTH_SECRET` – Generate with: `openssl rand -base64 32`  
- `STRIPE_*` – All three Stripe keys (and live keys when going live)  
- `QR_CODE_SECRET` – e.g. `openssl rand -base64 32`  
- `STAFF_EMAIL_DOMAIN` and `NEXT_PUBLIC_STAFF_EMAIL_DOMAIN` – Your staff email domain  
- Optional: `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Google sign-in  

---

## 4. HTTPS and scanner on phones

- Stripe **requires HTTPS** in production.  
- Many phones **only allow camera on HTTPS** (or localhost).  

Once your app is on `https://your-domain.com`, open `https://your-domain.com/scan` on a phone and allow camera when prompted.

---

## 5. Checklist before going live

- [ ] Stripe account activated (live keys and live webhook).  
- [ ] `DATABASE_URL` is PostgreSQL; migrations run.  
- [ ] `NEXTAUTH_URL` is your real production URL.  
- [ ] All env vars set in the hosting dashboard (no secrets in code).  
- [ ] Test: sign up → buy ticket (live) → see ticket with QR → scan with staff scanner.  
- [ ] Staff scanner: staff emails match `STAFF_EMAIL_DOMAIN`; scanner used over HTTPS.

---

## 6. Optional next steps

- **Custom domain:** In Vercel (or your host), add your domain and set `NEXTAUTH_URL` to it.  
- **Email tickets:** Use Resend, SendGrid, or similar to send a “Your ticket” email with a link to the ticket/QR page after purchase.  
- **Event management:** Add an admin or organizer area to create/edit events instead of seeding.  
- **Analytics:** Add Vercel Analytics, Plausible, or Google Analytics.  
- **Monitoring:** Use Sentry (or similar) for error tracking.

---

## Quick reference: what happens when someone pays

1. User clicks “Buy Ticket” → your app calls Stripe to create a **Checkout Session** (and reserves a ticket).  
2. User pays on Stripe’s page; Stripe redirects back to your success URL.  
3. Stripe sends a **webhook** to `/api/webhooks/stripe` with `checkout.session.completed`.  
4. Your webhook creates the **ticket(s)** in the DB, generates the QR hash, and decrements event capacity.  
5. User sees the ticket (and QR) on **My Tickets**.

If the webhook fails or isn’t set up, payment can succeed but no ticket is created—so always verify the webhook in Stripe and that `STRIPE_WEBHOOK_SECRET` is correct in production.
