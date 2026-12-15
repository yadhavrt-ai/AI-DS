# Tech Fest 2027 — AIQUBIT Symposium Platform

**Karpagam Academy of Higher Education — Department of Artificial Intelligence and Data Science**

- **Live Student Portal:** https://symposium-e8eba.web.app
- **Live Organiser Admin Console:** https://symposium-e8eba-admin.web.app

---

## Project Folder Structure

```text
Symposim/
├── frontend/
│   ├── student/                 # Public student symposium site (React + TypeScript + Vite + Tailwind)
│   └── admin/                   # Separate claim-protected Organiser Admin Console
├── backend/
│   ├── firestore.rules          # Hardened Cloud Firestore rules (custom-claim admin + <uid>_<event> doc IDs)
│   ├── firestore.indexes.json   # Firestore indexes
│   ├── storage.rules            # Deny-all Firebase Storage rules
│   ├── admin-claims/            # Local firebase-admin CLI scripts (setAdmin.mjs / removeAdmin.mjs)
│   ├── security/                # Firestore Rules Playground test matrix
│   └── FIREBASE_CONSOLE_CHECKLIST.md
├── firebase.json                # Multi-site Firebase Hosting + Firestore config
├── .firebaserc                  # Firebase project (`symposium-e8eba`) and hosting targets
└── package.json                 # Root workspace scripts
```

---

## Local Development Commands (from `D:\Symposim`)

```powershell
# Run student portal (http://localhost:5173)
npm run dev

# Run separate admin console (http://localhost:5174)
npm run dev:admin

# Run TypeScript checks & student unit tests
npm run lint
npm test

# Build both student and admin production bundles
npm run build

# Deploy Firestore rules + both Hosting sites
firebase deploy --only firestore,hosting --project symposium-e8eba
```
