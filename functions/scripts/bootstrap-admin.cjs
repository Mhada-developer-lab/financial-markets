const { applicationDefault, initializeApp } = require("firebase-admin/app");
const { FieldValue, getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

const projectId = process.env.FIREBASE_PROJECT_ID;
const initialAdminUid = process.env.INITIAL_ADMIN_UID;

if (!projectId || !initialAdminUid) {
  throw new Error("Set FIREBASE_PROJECT_ID and INITIAL_ADMIN_UID before bootstrapping the administrator.");
}

initializeApp({ credential: applicationDefault(), projectId });

const db = getFirestore();
const auth = getAuth();

async function bootstrapAdmin() {
  const admins = await db.collection("users").where("role", "==", "admin").limit(1).get();
  if (!admins.empty && admins.docs[0].id !== initialAdminUid) {
    throw new Error(`An administrator already exists: ${admins.docs[0].id}`);
  }

  const account = await auth.getUser(initialAdminUid);
  if (!account.email) throw new Error("The initial administrator account must have an email address.");
  await auth.setCustomUserClaims(initialAdminUid, {
    ...account.customClaims,
    role: "admin",
    status: "active",
    permissions: [],
  });
  await db.collection("users").doc(initialAdminUid).set({
    uid: initialAdminUid,
    name: account.displayName || account.email,
    phone: account.phoneNumber || "",
    email: account.email,
    role: "admin",
    status: "active",
    permissions: [],
    updatedAt: FieldValue.serverTimestamp(),
    ...(admins.empty ? { createdAt: FieldValue.serverTimestamp() } : {}),
  }, { merge: true });
  await db.collection("auditLogs").add({
    action: "initial-admin-bootstrapped",
    actorUid: initialAdminUid,
    targetUid: initialAdminUid,
    createdAt: FieldValue.serverTimestamp(),
  });
  console.log(`Administrator role provisioned for Firebase Auth UID ${initialAdminUid} in project ${projectId}.`);
}

bootstrapAdmin().catch((error) => {
  console.error("Administrator bootstrap failed:", error);
  process.exitCode = 1;
});
