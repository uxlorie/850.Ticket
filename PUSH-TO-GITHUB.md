# Push FastTicket to GitHub

Your repo: **https://github.com/uxlorie/850.Ticket.git**

## 1. Accept Xcode license (one-time, if you see a license error)

```bash
sudo xcodebuild -license
```
Accept the agreement, then continue below.

## 2. Push from the project folder

Run these in Terminal from the **fastticket** folder:

```bash
cd /Users/lorie/fastticket

git init
git remote add origin https://github.com/uxlorie/850.Ticket.git

git add .
git status
git commit -m "Initial commit: FastTicket event ticketing platform"

git branch -M main
git push -u origin main
```

If GitHub asks for auth, use a **Personal Access Token** (not your password):
- GitHub → Settings → Developer settings → Personal access tokens → Generate new token (repo scope).
- When `git push` asks for password, paste the token.

## 3. What gets pushed

- All app code, Prisma schema, and config
- **Not** pushed (in `.gitignore`): `.env`, `node_modules`, `.next`, `prisma/dev.db`

After pushing, add your `.env` (with secrets) only in your local project or in your host’s env vars (e.g. Vercel); never commit `.env` to the repo.
