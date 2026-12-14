import fs from 'node:fs';
import path from 'node:path';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
  ? path.resolve(process.env.GOOGLE_APPLICATION_CREDENTIALS)
  : path.resolve('serviceAccountKey.json');

if (!fs.existsSync(keyPath)) {
  console.error(`Service account key not found at: ${keyPath}`);
  process.exit(1);
}

const emails = process.argv.slice(2).map((e) => e.trim()).filter(Boolean);
if (emails.length === 0) {
  console.error('Usage: node removeAdmin.mjs <email1> [email2 ...]');
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
initializeApp({ credential: cert(serviceAccount) });

const auth = getAuth();

for (const email of emails) {
  try {
    const user = await auth.getUserByEmail(email);
    const existing = { ...(user.customClaims || {}) };
    delete existing.admin;
    await auth.setCustomUserClaims(
      user.uid,
      Object.keys(existing).length > 0 ? existing : null
    );
    // Immediately invalidate active refresh tokens so access ends right away
    await auth.revokeRefreshTokens(user.uid);
    console.log(`SUCCESS: Removed admin claim & revoked sessions for ${email} (uid: ${user.uid})`);
  } catch (err) {
    console.error(`FAILED for ${email}:`, err?.message || err);
    process.exitCode = 1;
  }
}
