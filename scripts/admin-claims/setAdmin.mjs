import fs from 'node:fs';
import path from 'node:path';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
  ? path.resolve(process.env.GOOGLE_APPLICATION_CREDENTIALS)
  : path.resolve('serviceAccountKey.json');

if (!fs.existsSync(keyPath)) {
  console.error(
    `Service account key not found at:\n  ${keyPath}\n\n` +
      'Download it from Firebase Console -> Project Settings -> Service accounts -> Generate new private key,\n' +
      'save it as serviceAccountKey.json in scripts/admin-claims/ (or set GOOGLE_APPLICATION_CREDENTIALS),\n' +
      'and DELETE the key file right after running these scripts.'
  );
  process.exit(1);
}

const emails = process.argv.slice(2).map((e) => e.trim()).filter(Boolean);
if (emails.length === 0) {
  console.error('Usage: node setAdmin.mjs <email1> [email2 ...]');
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
initializeApp({ credential: cert(serviceAccount) });

const auth = getAuth();

for (const email of emails) {
  try {
    const user = await auth.getUserByEmail(email);
    const existing = user.customClaims || {};
    await auth.setCustomUserClaims(user.uid, { ...existing, admin: true });
    // Revoke old tokens so next sign-in immediately gets { admin: true }
    await auth.revokeRefreshTokens(user.uid);
    console.log(`SUCCESS: Granted admin:true claim to ${email} (uid: ${user.uid})`);
  } catch (err) {
    console.error(`FAILED for ${email}:`, err?.message || err);
    process.exitCode = 1;
  }
}

console.log('\nReminder: Have the admin sign out and sign back in, and DELETE serviceAccountKey.json when finished.');
