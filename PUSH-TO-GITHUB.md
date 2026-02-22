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

---

## If the terminal never asks for a password

**Option A – Force a prompt**  
Run this once, then try `git push -u origin main` again:
```bash
git config --global --unset credential.helper
```

**Option B – Push once with your token in the URL**  
Replace `YOUR_TOKEN` with your Personal Access Token, run the line once, then set the remote back:
```bash
cd /Users/lorie/fastticket
git push https://uxlorie:YOUR_TOKEN@github.com/uxlorie/850.Ticket.git main
git remote set-url origin https://uxlorie@github.com/uxlorie/850.Ticket.git
```
Then regenerate your token on GitHub if you’re worried it was exposed.

**Option C – Use SSH (no password each time)**  
1. Create a key: `ssh-keygen -t ed25519 -C "your@email.com"` (Enter through the prompts).  
2. Copy the public key: `pbcopy < ~/.ssh/id_ed25519.pub`  
3. GitHub → Settings → SSH and GPG keys → New SSH key → paste, save.  
4. Then:
```bash
cd /Users/lorie/fastticket
git remote set-url origin git@github.com:uxlorie/850.Ticket.git
git push -u origin main
```

## 3. What gets pushed

- All app code, Prisma schema, and config
- **Not** pushed (in `.gitignore`): `.env`, `node_modules`, `.next`, `prisma/dev.db`

After pushing, add your `.env` (with secrets) only in your local project or in your host’s env vars (e.g. Vercel); never commit `.env` to the repo.
