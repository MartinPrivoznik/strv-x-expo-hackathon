/* eslint-disable */
/**
 * Seed `tables/table-1` ... `tables/table-10` into Firestore.
 *
 * One-time setup:
 *   1. Firebase Console → Project Settings → Service accounts →
 *      "Generate new private key". Save as `service-account.json`
 *      at the repo root (it's gitignored).
 *   2. cd functions && npm install   (provides firebase-admin)
 *
 * Run from repo root:
 *   node scripts/seed-tables.js
 */

const path = require('path');
const fs = require('fs');
const Module = require('module');

const repoRoot = path.resolve(__dirname, '..');
const serviceAccountPath = path.join(repoRoot, 'service-account.json');
const functionsPkg = path.join(repoRoot, 'functions', 'package.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error('Missing service-account.json at repo root.');
  console.error('See the header of this script for setup instructions.');
  process.exit(1);
}

if (!fs.existsSync(functionsPkg)) {
  console.error('functions/package.json not found.');
  console.error('Run: cd functions && npm install');
  process.exit(1);
}

// Resolve firebase-admin via the functions package, using its exports map.
const fnRequire = Module.createRequire(functionsPkg);

let initializeApp, cert, getFirestore;
try {
  ({ initializeApp, cert } = fnRequire('firebase-admin/app'));
  ({ getFirestore } = fnRequire('firebase-admin/firestore'));
} catch (err) {
  console.error('firebase-admin is not installed in functions/.');
  console.error('Run: cd functions && npm install');
  console.error(err && err.message ? err.message : err);
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf-8'));
initializeApp({ credential: cert(serviceAccount) });

const db = getFirestore();

(async () => {
  const batch = db.batch();
  for (let i = 1; i <= 10; i++) {
    const id = `table-${i}`;
    batch.set(
      db.collection('tables').doc(id),
      { label: `Table ${i}`, sessionActive: false },
      { merge: true },
    );
  }
  await batch.commit();
  console.log('Seeded tables/table-1 ... tables/table-10');
  process.exit(0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
