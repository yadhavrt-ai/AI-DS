# Task 6 – Firebase & Google Cloud Console Security Checklist (`symposium-e8eba`)

Complete these manual steps in your browser so your project stays locked down on the free tier:

## 1. Enable App Check with reCAPTCHA v3 (then enforce for Firestore)
1. Go to [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin/create):
   - Choose **reCAPTCHA v3**
   - Add domains: `symposium-e8eba.web.app`, `symposium-e8eba.firebaseapp.com`, `symposium-e8eba-admin.web.app`, `localhost`
   - Copy the **Site Key** and **Secret Key**.
2. Go to **Firebase Console -> Build -> App Check -> Apps**:
   - Register your Web App -> select **reCAPTCHA v3** -> paste the **Secret Key** -> Save.
3. Add the Site Key to `.env` / App Check client init (optional extra defense) and once verified with a test registration, open **App Check -> APIs -> Cloud Firestore -> Enforce**.

## 2. Authentication -> Authorized Domains
1. Open **Firebase Console -> Build -> Authentication -> Settings -> Authorized domains**.
2. Keep **only** your real domains:
   - `symposium-e8eba.web.app`
   - `symposium-e8eba.firebaseapp.com`
   - `symposium-e8eba-admin.web.app` (or your Cloudflare `*.pages.dev` domain)
   - `localhost` (remove `localhost` only if you don't test locally anymore).
3. Remove any old test/unused domains.

## 3. Disable Unused Providers & Enable Email Enumeration Protection
1. Open **Firebase Console -> Authentication -> Sign-in method**.
   - Keep enabled **only**: **Google** and **Email/Password**. Disable all other providers (Phone, Anonymous, GitHub, etc.).
2. Open **Authentication -> Settings -> User actions**:
   - Enable **Email enumeration protection** (recommended) so attackers cannot probe which emails have accounts.

## 4. Google Cloud Console: Restrict Firebase Web API Key (HTTP Referrers)
1. Open [Google Cloud Console -> APIs & Services -> Credentials](https://console.cloud.google.com/apis/credentials?project=symposium-e8eba).
2. Click your **Browser key (auto created by Firebase)**.
3. Under **Application restrictions**, choose **Websites (HTTP referrers)** and add:
   - `https://symposium-e8eba.web.app/*`
   - `https://symposium-e8eba.firebaseapp.com/*`
   - `https://symposium-e8eba-admin.web.app/*`
   - `http://localhost:5173/*` and `http://localhost:5174/*` (remove localhost before event day if desired).
4. Under **API restrictions**, choose **Restrict key** and allow only the Firebase APIs your app uses (Identity Toolkit API, Token Service API, Cloud Firestore API, Firebase Installations API, Firebase App Check API).
5. Click **Save**.

## 5. Cloud Storage Rules (Deny All)
- `storage.rules` is already configured to deny all reads and writes (`allow read, write: if false;`) and deployed via `firebase deploy`.

## 6. Clean Up Old Admin Accounts & Firebase Console Access
1. **Firebase Console -> Project Settings -> Users and permissions**:
   - Remove any former students/organisers from last year who should no longer manage `symposium-e8eba`.
2. **Firebase Console -> Authentication -> Users**:
   - Delete any compromised or old admin accounts from last year, and run `backend/admin-claims/removeAdmin.mjs <email>` if any remain.
3. Also delete any old `users/{uid}` Firestore documents with `role: "admin"` from last year in **Firestore Database** if present.

## 7. Turn On Google 2-Step Verification (2FA) for All Admin Accounts
- Require every faculty coordinator and organiser who receives the `{ admin: true }` custom claim (or Firebase Console access) to enable **Google 2-Step Verification** at https://myaccount.google.com/security.
