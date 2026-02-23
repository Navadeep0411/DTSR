/**
 * Admin Account Seeding Script for Civic Connect
 * ================================================
 * This script creates mandal-level admin accounts in Firebase Authentication
 * and sets up their Firestore profiles with the admin role.
 *
 * HOW TO USE:
 * 1. Install firebase-admin: npm install firebase-admin --save-dev
 * 2. Download your Firebase service account key:
 *    Firebase Console → Project Settings → Service Accounts → Generate New Private Key
 * 3. Save it as: scripts/serviceAccountKey.json
 * 4. Run: node scripts/seedAdmins.js
 *
 * CREDENTIALS FORMAT:
 *   Email:    {mandalname}@civicconnect.in   (all lowercase, no spaces)
 *   Password: {mandalname}                   (same as mandal name, all lowercase)
 *   Example:  Email: nandyal@civicconnect.in | Password: nandyal
 */

const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

// ====================================================================
// MANDAL ADMIN LIST — Add your mandals and districts here
// Format: { mandal, district, state }
// Credentials: email = {mandal}@civicconnect.in, password = {mandal}
// ====================================================================
const mandals = [
    // Nandyal District
    { mandal: 'nandyal', district: 'Nandyal', state: 'Andhra Pradesh' },
    { mandal: 'srisailam', district: 'Nandyal', state: 'Andhra Pradesh' },
    { mandal: 'allagadda', district: 'Nandyal', state: 'Andhra Pradesh' },
    { mandal: 'kurnool', district: 'Kurnool', state: 'Andhra Pradesh' },
    { mandal: 'atmakur', district: 'Nandyal', state: 'Andhra Pradesh' },
    { mandal: 'banaganapalle', district: 'Nandyal', state: 'Andhra Pradesh' },
    { mandal: 'bethamcherla', district: 'Nandyal', state: 'Andhra Pradesh' },
    { mandal: 'gospadu', district: 'Nandyal', state: 'Andhra Pradesh' },

    // Add more mandals below as needed:
    // { mandal: 'examplemandal', district: 'ExampleDistrict', state: 'Andhra Pradesh' },
];

async function seedAdmins() {
    console.log(`\n🌱 Seeding ${mandals.length} mandal admin accounts...\n`);

    const results = { created: [], skipped: [], failed: [] };

    for (const entry of mandals) {
        const email = `${entry.mandal}@civicconnect.in`;
        const password = entry.mandal;
        const displayName = `${entry.mandal.charAt(0).toUpperCase() + entry.mandal.slice(1)} Admin`;

        try {
            // Try to create the Firebase Auth user
            let user;
            try {
                user = await auth.createUser({
                    email,
                    password,
                    displayName
                });
                console.log(`✅ Created: ${email}`);
                results.created.push(email);
            } catch (authErr) {
                if (authErr.code === 'auth/email-already-exists') {
                    user = await auth.getUserByEmail(email);
                    console.log(`⏭️  Skipped (already exists): ${email}`);
                    results.skipped.push(email);
                } else {
                    throw authErr;
                }
            }

            // Set/update Firestore profile with admin role
            await db.collection('users').doc(user.uid).set({
                uid: user.uid,
                email,
                displayName,
                role: 'admin',
                adminLevel: 'mandal',
                jurisdiction: entry.mandal.charAt(0).toUpperCase() + entry.mandal.slice(1),
                district: entry.district,
                state: entry.state,
                createdAt: new Date().toISOString(),
                photoURL: null
            }, { merge: true });

        } catch (err) {
            console.error(`❌ Failed: ${email} — ${err.message}`);
            results.failed.push({ email, error: err.message });
        }
    }

    console.log('\n========== SEEDING COMPLETE ==========');
    console.log(`✅ Created:  ${results.created.length}`);
    console.log(`⏭️  Skipped:  ${results.skipped.length}`);
    console.log(`❌ Failed:   ${results.failed.length}`);
    if (results.failed.length > 0) {
        console.log('\nFailed accounts:');
        results.failed.forEach(f => console.log(`  - ${f.email}: ${f.error}`));
    }
    console.log('\n📋 Admin Login Credentials:');
    console.log('   Email format:    {mandalname}@civicconnect.in');
    console.log('   Password format: {mandalname}');
    console.log('   Example:         nandyal@civicconnect.in / nandyal');
    console.log('\n⚠️  IMPORTANT: Change admin passwords after first login in production!');
    process.exit(0);
}

seedAdmins().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
