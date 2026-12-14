# Admin Portal Deployment Guide (Free Tiers)

Never put admin pages inside the public student website. Use **either** Option A (Cloudflare Pages + Access — strongest, puts a login wall *before* the JS even loads) **or** Option B (second Firebase Hosting site in `symposium-e8eba`).

---

## Option A (Strongest Free Option): Cloudflare Pages + Cloudflare Access

### 1. Deploy `admin-app` to Cloudflare Pages (Free)
1. Push your updated repo to GitHub (make sure `admin-app/.env` is NOT committed — `.gitignore` ignores it).
2. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/) -> **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
3. Select your GitHub repo and configure:
   - **Root directory:** `admin-app`
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Under **Environment variables (Production & Preview)**, add all 7 `VITE_FIREBASE_*` keys from `admin-app/.env`.
5. Deploy! You will get a production domain like `https://techfest-admin.pages.dev`.

### 2. Lock the entire site behind Cloudflare Access (Free up to 50 users)
1. In Cloudflare Dashboard, open **Zero Trust** (left sidebar) -> **Access** -> **Applications** -> **Add an application** -> **Self-hosted**.
2. Application configuration:
   - **Name:** `Tech Fest 2027 Admin`
   - **Application domain #1 (Production):** `techfest-admin.pages.dev` (replace with your exact `*.pages.dev` hostname, Path: empty / covers `/*`)
   - **Application domain #2 (Preview deployments):** `*.techfest-admin.pages.dev` (IMPORTANT: also protects branch/preview URLs!)
3. Add a Policy:
   - **Policy name:** `Organisers Only`
   - **Action:** `Allow`
   - **Include rule -> Emails:** Enter the exact Gmail/email addresses of your faculty & organiser admins.
4. Save! Wait ~30 seconds, then open `https://techfest-admin.pages.dev` in Incognito: Cloudflare Access blocks everyone before the page even loads, and **then** Google Login checks the Firebase `admin: true` claim!
5. Add `<your-project>.pages.dev` to **Firebase Console -> Authentication -> Settings -> Authorized domains** so Google Sign-In works there.

---

## Option B: Second Firebase Hosting Site (in `symposium-e8eba`)

If you want both sites hosted inside Firebase (`symposium-e8eba.web.app` for students, and `symposium-e8eba-admin.web.app` for admins):

1. Build both apps:
   ```powershell
   npm run build
   cd admin-app
   npm install
   npm run build
   cd ..
   ```
2. Create the second site (one-time) and apply hosting target:
   ```powershell
   firebase hosting:sites:create symposium-e8eba-admin --project symposium-e8eba
   firebase target:apply hosting student symposium-e8eba --project symposium-e8eba
   firebase target:apply hosting admin symposium-e8eba-admin --project symposium-e8eba
   ```
3. Deploy rules + both sites:
   ```powershell
   firebase deploy --project symposium-e8eba
   ```
4. Add `symposium-e8eba-admin.web.app` to **Firebase Console -> Authentication -> Settings -> Authorized domains**.
5. Remember: Only users with `{ admin: true }` custom claim (set via `scripts/admin-claims/setAdmin.mjs`) can read/write admin data, and any other Google account is signed out immediately.
