# Connect FastTicket to Your New PostgreSQL Database

## 1. Get your connection string

In your database provider’s dashboard (Neon, Supabase, etc.):

- Open your project and the database you created.
- Find **Connection string**, **Connection URI**, or **DSN**.
- Copy the **PostgreSQL** URL. It will look like:
  ```text
  postgresql://user:password@host-name.region.aws.neon.tech/neondb?sslmode=require
  ```
  or
  ```text
  postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres
  ```

If you only see host, user, and password, build the URL like this:
```text
postgresql://USER:PASSWORD@HOST/DATABASE_NAME?sslmode=require
```

## 2. Put it in `.env`

Open your project’s `.env` and set (or replace) `DATABASE_URL`:

```env
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
```

Paste your real URL in place of the example above.  
If the password has special characters (e.g. `#`, `@`, `%`), encode them (e.g. `%23` for `#`) or wrap the whole URL in single quotes.

## 3. Create tables and seed (in Terminal)

From the project folder:

```bash
cd /Users/lorie/fastticket

# Generate Prisma client for PostgreSQL
npx prisma generate

# Create tables in the new database
npx prisma db push

# (Optional) Add sample events
npm run db:seed
```

## 4. Run the app

```bash
npm run dev
```

Open http://localhost:3000. The app now uses your cloud PostgreSQL database.

---

**Troubleshooting**

- **Connection refused / timeout** – Check that the host and port are correct and that your IP is allowed (if the provider has an allowlist).
- **Authentication failed** – Double-check user and password; escape special characters in the URL.
- **SSL required** – Add `?sslmode=require` at the end of `DATABASE_URL`.
