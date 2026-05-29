import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const serviceAccount = {
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
  clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
};

if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount),
  });
}

const db = getFirestore();

async function checkData() {
  console.log("Checking Public Profiles...");
  const profilesSnapshot = await db.collection("publicProfiles").get();
  
  if (profilesSnapshot.empty) {
    console.log("No users found.");
    return;
  }

  for (const doc of profilesSnapshot.docs) {
    console.log(`\nUser: ${doc.data().displayName} (@${doc.data().username}) [UID: ${doc.id}]`);
    
    const linksSnapshot = await db.collection(`publicProfiles/${doc.id}/links`).get();
    console.log(`  Links count: ${linksSnapshot.size}`);
    
    linksSnapshot.forEach(linkDoc => {
      console.log(`  - [${linkDoc.id}] ${linkDoc.data().title}: ${linkDoc.data().url} (isActive: ${linkDoc.data().isActive})`);
    });
  }
}

checkData().catch(console.error);
