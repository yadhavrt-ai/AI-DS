# Admin Custom Claim Scripts (`symposium-e8eba`)

Run these scripts **locally on your laptop only** — never deploy them to hosting and never commit the service account key.

## 1. Download Service Account Key (One Time)
1. Open [Firebase Console](https://console.firebase.google.com/) -> **symposium-e8eba**.
2. Click the gear icon -> **Project settings** -> **Service accounts**.
3. Click **Generate new private key** and download the `.json` file.
4. Save it as `scripts/admin-claims/serviceAccountKey.json` (this filename is in `.gitignore`).

## 2. Install Dependency & Set Admin Claim
Make sure the faculty/organiser Google account has signed in to the site (or exists in Firebase Authentication -> Users) first, then run:

```powershell
cd D:\Symposim\scripts\admin-claims
npm install
node setAdmin.mjs faculty1@gmail.com organiser2@gmail.com
```

## 3. Remove Admin Access Anytime
```powershell
cd D:\Symposim\scripts\admin-claims
node removeAdmin.mjs oldadmin@gmail.com
```

## 4. Keep the Service Account Key Safe
- **NEVER** put `serviceAccountKey.json` inside `src/`, `public/`, or `admin-app/`.
- **NEVER** commit it to GitHub (`.gitignore` blocks it, but always double-check `git status`).
- **DELETE** `serviceAccountKey.json` from your laptop (and Downloads / Recycle Bin) immediately after setting your admins. If a key is ever leaked, revoke it immediately in Google Cloud Console -> IAM & Admin -> Service Accounts.
