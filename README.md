# AIQUBIT — National Level Technical Symposium Platform

**Tagline:** *Innovate. Compete. Celebrate.*  
**Secondary Tagline:** *Your Talent. Your Stage. Your Victory.*

A production-ready college symposium registration and administration web application built with **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, **Firebase Authentication**, and **Firebase Firestore**.

---

## Key Features

- **Premium Black & White Design**: Minimalist tech aesthetic featuring the official circular AIQUBIT emblem in the navbar, hero section, and subtle rotating background aura, with gold accents reserved exclusively for the **₹10,000 Cash Prize Pool** section.
- **Dynamic Firestore Architecture**: Events, coordinators, ₹10,000 prize distributions, symposium countdown/settings, and registrations are loaded live from Cloud Firestore.
- **Student Registration System**: Supports Individual & Team registrations with dynamic team member additions constrained by each event's `maxTeamSize`, Indian mobile validation, closed-event prevention, atomic transactional duplicate-registration locks (`registrationLocks`), and instant printable Registration ID confirmation passes (`AQ26-XXXXXX`).
- **Role-Based Admin Dashboard (`/admin`)**:
  - Live statistics overview + one-click initial sample event seeding.
  - Registration Management table with search (Name / Registration ID), multi-field filters (Event, College, Department, Academic Year, Date), view/print modal, edit, delete (with lock cleanup), and **All / Event-Wise CSV Export**.
  - Event Management CRUD (add, edit, delete, open/close registrations, assign coordinators).
  - Coordinator Management CRUD (auto-syncs `coordinators.assignedEvents` and `events.coordinatorIds`).
  - ₹10,000 Prize Management (validates `1st + 2nd + 3rd === ₹10,000` before saving & publishing; never invents split amounts).
  - Symposium Settings & Live Countdown Timer configuration.

---

## 1. How to Configure Firebase

1. Open the [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g., `aiqubit-symposium`).
2. **Enable Authentication**:
   - Go to **Build → Authentication → Get started**.
   - Under **Sign-in method**, enable **Email/Password** and **Google** (leave public admin signup disabled—there is no public signup route).
3. **Create Cloud Firestore Database**:
   - Go to **Build → Firestore Database → Create database**.
   - Choose a region (e.g., `asia-south1` Mumbai for India) and start in **Production mode**.
4. **Register a Web App & Copy Keys**:
   - Go to **Project Settings → General → Your apps → Web (`</>`)**.
   - Copy the `firebaseConfig` values into a `.env` file in the project root (based on `.env.example`):
     ```env
     VITE_FIREBASE_API_KEY=...
     VITE_FIREBASE_AUTH_DOMAIN=...
     VITE_FIREBASE_PROJECT_ID=...
     VITE_FIREBASE_STORAGE_BUCKET=...
     VITE_FIREBASE_MESSAGING_SENDER_ID=...
     VITE_FIREBASE_APP_ID=...
     ```
5. **Deploy Firestore Security Rules & Indexes**:
   - Install Firebase CLI (`npm install -g firebase-tools`), run `firebase login`, select your project (`firebase use --add`), and deploy:
     ```bash
     firebase deploy --only firestore:rules,firestore:indexes
     ```
   - Alternatively, paste the contents of `firestore.rules` directly into **Firestore Database → Rules** in the Firebase Console and click **Publish**.

---

## 2. How to Create the First Admin Account Securely

Admin privileges are strictly controlled via Firebase Auth + the `users/{uid}` Firestore document (`role == "admin"`). Public users cannot register as admins.

1. In the **Firebase Console → Authentication → Users**, click **Add user** and create your admin email + strong password.
2. Copy the generated **User UID** from the Users table.
3. In **Firestore Database → Data**, click **Start collection**:
   - Collection ID: `users`
   - Document ID: `<paste the Admin User UID>`
   - Add fields:
     - `uid` (string): `<Admin User UID>`
     - `name` (string): `Symposium Admin`
     - `email` (string): `<admin email>`
     - `role` (string): `admin`
     - `createdAt` (timestamp): *current time*
4. Visit `/admin/login` on the website and sign in.
5. On the Admin **Overview** tab, click **"Seed Initial Data"** to populate the 6 Technical + 5 Non-Technical sample events, default settings, and the ₹10,000 prize container.

---

## 3. How to Run the Project Locally

```bash
# 1. Install dependencies
npm install

# 2. Create .env from .env.example and fill in your Firebase keys
cp .env.example .env

# 3. Run unit tests
npm test

# 4. Start development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 4. How to Deploy Using Netlify

`netlify.toml` is already configured with SPA fallback routing (`/* -> /index.html`).

### Option A: Git-Connected Netlify Deploy
1. Push this repository to GitHub / GitLab / Bitbucket.
2. Log in to [Netlify](https://app.netlify.com/) → **Add new site → Import an existing project**.
3. Build command: `npm run build` | Publish directory: `dist`.
4. Under **Site configuration → Environment variables**, add all 6 `VITE_FIREBASE_*` keys from `.env`.
5. Click **Deploy site**.

### Option B: Netlify CLI Deploy
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

Finally, add your deployed Netlify domain (e.g. `aiqubit.netlify.app`) to **Firebase Console → Authentication → Settings → Authorized domains**.
