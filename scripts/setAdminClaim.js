/**
 * Standalone Admin Claim Utility for NOOMI ABAYAS
 *
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node scripts/setAdminClaim.js admin@noomiabayas.com
 *   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node scripts/setAdminClaim.js --uid=<FIREBASE_UID>
 */
import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
}

async function run() {
  const arg = process.argv[2];
  if (!arg) {
    console.error('Usage: node scripts/setAdminClaim.js <email | --uid=UID>');
    process.exit(1);
  }

  let userRecord;
  if (arg.startsWith('--uid=')) {
    const uid = arg.replace('--uid=', '').trim();
    userRecord = await admin.auth().getUser(uid);
  } else {
    userRecord = await admin.auth().getUserByEmail(arg.trim());
  }

  await admin.auth().setCustomUserClaims(userRecord.uid, {
    ...(userRecord.customClaims || {}),
    admin: true,
  });

  console.log(
    `Success: Assigned { admin: true } custom claim to ${userRecord.email || userRecord.uid} (uid: ${userRecord.uid}).`
  );
  process.exit(0);
}

run().catch((err) => {
  console.error('Failed to assign admin claim:', err.message);
  process.exit(1);
});

