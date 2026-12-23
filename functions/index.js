const { initializeApp } = require("firebase-admin/app");
const { FieldValue, getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const { defineSecret } = require("firebase-functions/params");
const { HttpsError, onCall } = require("firebase-functions/v2/https");
const nodemailer = require("nodemailer");

initializeApp();

const db = getFirestore();
const auth = getAuth();
const smtpHost = defineSecret("SMTP_HOST");
const smtpPort = defineSecret("SMTP_PORT");
const smtpUser = defineSecret("SMTP_USER");
const smtpPassword = defineSecret("SMTP_PASSWORD");
const smtpFrom = defineSecret("SMTP_FROM");
const allowedStaffPermissions = new Set([
  "courses.manage",
  "signals.manage",
  "books.manage",
  "liveClasses.manage",
  "support.manage",
]);
const validRoles = new Set(["admin", "ceo", "customer"]);
const validStatuses = new Set(["active", "suspended", "deactivated"]);

function cleanText(value, field, maxLength) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
    throw new HttpsError("invalid-argument", `${field} is required and must be at most ${maxLength} characters.`);
  }
  return value.trim();
}

async function getActiveCaller(request, allowedRoles) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in before performing this action.");
  }
  const role = request.auth.token.role;
  if (!allowedRoles.includes(role) || request.auth.token.status !== "active") {
    throw new HttpsError("permission-denied", "Your account is not authorized to perform this action.");
  }
  const profile = await db.collection("users").doc(request.auth.uid).get();
  if (!profile.exists || profile.data().status !== "active" || profile.data().role !== role) {
    throw new HttpsError("permission-denied", "Your account is inactive or its role is not provisioned.");
  }
  return { uid: request.auth.uid, role, profile: profile.data() };
}

async function writeAudit(action, actorUid, targetUid, details = {}) {
  const [actorProfile, targetProfile] = await Promise.all([
    db.collection("users").doc(actorUid).get(),
    targetUid && targetUid !== actorUid ? db.collection("users").doc(targetUid).get() : Promise.resolve(null),
  ]);
  await db.collection("auditLogs").add({
    action,
    actorUid,
    targetUid: targetUid || null,
    actorRole: actorProfile.exists ? actorProfile.data().role : null,
    targetRole: !targetUid
      ? null
      : targetUid === actorUid
        ? actorProfile.exists ? actorProfile.data().role : null
        : targetProfile?.exists ? targetProfile.data().role : null,
    details,
    createdAt: FieldValue.serverTimestamp(),
  });
}

function getMailer() {
  const port = Number(smtpPort.value());
  if (!smtpHost.value() || !Number.isInteger(port) || port < 1 || port > 65535
    || !smtpUser.value() || !smtpPassword.value() || !smtpFrom.value()) {
    throw new HttpsError("failed-precondition", "Invitation email is not configured. Contact the system administrator.");
  }
  return nodemailer.createTransport({
    host: smtpHost.value(),
    port,
    secure: port === 465,
    auth: { user: smtpUser.value(), pass: smtpPassword.value() },
  });
}

async function sendInvitationEmail(email, name, role, link) {
  const mailer = getMailer();
  await mailer.sendMail({
    from: smtpFrom.value(),
    to: email,
    subject: "Your FM Wealth Gain account invitation",
    text: `Hello ${name},\n\nAn FM Wealth Gain ${role.toUpperCase()} account has been created for you. Set your password securely using this link:\n\n${link}\n\nIf you were not expecting this invitation, you can ignore this email.`,
  });
}

async function sendSetupLink(uid, email, name, role, actorUid, action, extraDetails = {}) {
  const link = await auth.generatePasswordResetLink(email);
  try {
    await sendInvitationEmail(email, name, role, link);
    await writeAudit(action, actorUid, uid, { role, email, ...extraDetails });
  } catch (error) {
    await writeAudit("invitation-email-failed", actorUid, uid, {
      role,
      email,
      error: error instanceof Error ? error.message.slice(0, 300) : "Unknown email delivery error",
    });
    throw new HttpsError("internal", "The account was created, but the invitation email could not be sent. Use Resend invitation after SMTP is fixed.");
  }
}

exports.provisionCustomerProfile = onCall({ region: "us-central1" }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in before creating your profile.");
  }

  const uid = request.auth.uid;
  const tokenRole = request.auth.token.role;
  const profileRef = db.collection("users").doc(uid);
  const profileSnapshot = await profileRef.get();
  let role = tokenRole;
  let status = request.auth.token.status;

  if (profileSnapshot.exists) {
    const stored = profileSnapshot.data();
    if (!role && stored.role === "customer") {
      role = "customer";
      status = stored.status === "suspended" || stored.status === "deactivated" ? stored.status : "active";
    } else if (!validRoles.has(role) || stored.role !== role) {
      throw new HttpsError("failed-precondition", "This existing account needs administrator role migration.");
    } else {
      status = stored.status;
    }
  } else if (!validRoles.has(role)) {
    role = "customer";
    status = "active";
  }

  if (!validRoles.has(role) || !validStatuses.has(status)) {
    throw new HttpsError("failed-precondition", "Your account role or status is not configured.");
  }

  const name = typeof request.data?.name === "string" && request.data.name.trim()
    ? request.data.name.trim().slice(0, 100)
    : request.auth.token.name || request.auth.token.email?.split("@")[0] || "FM Wealth Gain member";
  const phone = typeof request.data?.phone === "string"
    ? request.data.phone.trim().slice(0, 30)
    : request.auth.token.phone_number || "";

  if (!profileSnapshot.exists) {
    await profileRef.set({
      uid,
      name,
      phone,
      email: request.auth.token.email || null,
      role,
      status,
      permissions: Array.isArray(request.auth.token.permissions) ? request.auth.token.permissions : [],
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  if (profileSnapshot.exists && profileSnapshot.data().invitationPending) {
    await profileRef.update({ invitationPending: false });
  }

  const account = await auth.getUser(uid);
  const claims = {
    ...account.customClaims,
    role,
    status,
    permissions: Array.isArray(request.auth.token.permissions) ? request.auth.token.permissions : [],
  };
  await auth.setCustomUserClaims(uid, claims);
  if (!profileSnapshot.exists || !tokenRole) {
    await writeAudit("profile-provisioned", uid, uid, { role });
  }
  return { role, status };
});

exports.inviteAccount = onCall({
  region: "us-central1",
  secrets: [smtpHost, smtpPort, smtpUser, smtpPassword, smtpFrom],
}, async (request) => {
  const caller = await getActiveCaller(request, ["admin", "ceo"]);
  const name = cleanText(request.data?.name, "Full name", 100);
  const email = cleanText(request.data?.email, "Email address", 254).toLowerCase();
  const phone = cleanText(request.data?.phone, "Phone number", 30);
  const requestedRole = request.data?.role;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpsError("invalid-argument", "Enter a valid email address.");
  }
  if (caller.role === "ceo" && requestedRole !== "customer") {
    throw new HttpsError("permission-denied", "CEOs can only invite customers and permitted staff.");
  }
  if (caller.role === "admin" && !["ceo", "customer"].includes(requestedRole)) {
    throw new HttpsError("invalid-argument", "Admins can invite CEO or customer accounts.");
  }
  const role = requestedRole;
  const permissions = request.data?.permissions === undefined ? [] : request.data.permissions;
  if (!Array.isArray(permissions)
    || permissions.length > allowedStaffPermissions.size
    || new Set(permissions).size !== permissions.length
    || permissions.some((permission) => !allowedStaffPermissions.has(permission))) {
    throw new HttpsError("invalid-argument", "One or more requested staff permissions are not allowed.");
  }
  if (caller.role !== "ceo" && permissions.length > 0) {
    throw new HttpsError("permission-denied", "Only CEOs may grant the permitted staff capabilities.");
  }

  let account;
  try {
    account = await auth.createUser({ email, displayName: name, disabled: false });
  } catch (error) {
    if (error.code === "auth/email-already-exists" || error.code === "auth/phone-number-already-exists") {
      throw new HttpsError("already-exists", "An account with this email or phone number already exists.");
    }
    throw error;
  }

  try {
    await auth.setCustomUserClaims(account.uid, { role, status: "active", permissions });
    await db.collection("users").doc(account.uid).set({
      uid: account.uid,
      name,
      phone,
      email,
      role,
      status: "active",
      permissions,
      invitedBy: caller.uid,
      invitationPending: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    await sendSetupLink(account.uid, email, name, role, caller.uid, "account-invited", { permissions });
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    await writeAudit("invitation-provisioning-failed", caller.uid, account.uid, { role });
    throw new HttpsError("internal", "The account could not be fully provisioned. Contact the administrator.");
  }
  return { uid: account.uid, role, email };
});

exports.resendInvitation = onCall({
  region: "us-central1",
  secrets: [smtpHost, smtpPort, smtpUser, smtpPassword, smtpFrom],
}, async (request) => {
  const caller = await getActiveCaller(request, ["admin", "ceo"]);
  const uid = cleanText(request.data?.uid, "User UID", 128);
  if (uid === caller.uid) {
    throw new HttpsError("failed-precondition", "You cannot resend an invitation to yourself.");
  }
  const profileRef = db.collection("users").doc(uid);
  const profile = await profileRef.get();
  if (!profile.exists) throw new HttpsError("not-found", "The invited account was not found.");
  const data = profile.data();
  if (caller.role === "ceo" && data.role !== "customer") {
    throw new HttpsError("permission-denied", "CEOs may resend invitations only to customer accounts.");
  }
  if (data.status !== "active" || !data.email || data.invitationPending !== true) {
    throw new HttpsError("failed-precondition", "Only active accounts with an email address can receive invitations.");
  }
  const account = await auth.getUser(uid);
  if (account.metadata.lastSignInTime) {
    throw new HttpsError("failed-precondition", "This account has already signed in; use the password reset workflow instead.");
  }
  await sendSetupLink(uid, data.email, data.name || data.email, data.role, caller.uid, "invitation-resent");
  return { uid };
});

exports.sendAccountPasswordReset = onCall({
  region: "us-central1",
  secrets: [smtpHost, smtpPort, smtpUser, smtpPassword, smtpFrom],
}, async (request) => {
  const caller = await getActiveCaller(request, ["admin", "ceo"]);
  const uid = cleanText(request.data?.uid, "User UID", 128);
  if (uid === caller.uid) {
    throw new HttpsError("failed-precondition", "Use the password reset option on the login page for your own account.");
  }
  const profile = await db.collection("users").doc(uid).get();
  if (!profile.exists) throw new HttpsError("not-found", "The account profile was not found.");
  const data = profile.data();
  if (caller.role === "ceo" && data.role !== "customer") {
    throw new HttpsError("permission-denied", "CEOs may reset customer account access only.");
  }
  if (caller.role === "admin" && data.role === "admin") {
    throw new HttpsError("failed-precondition", "Admin account recovery uses the Firebase Authentication admin workflow.");
  }
  if (data.status !== "active" || !data.email) {
    throw new HttpsError("failed-precondition", "Only active accounts with an email address can receive a password reset.");
  }
  const link = await auth.generatePasswordResetLink(data.email);
  try {
    await getMailer().sendMail({
      from: smtpFrom.value(),
      to: data.email,
      subject: "Reset your FM Wealth Gain password",
      text: `Hello ${data.name || "FM Wealth Gain member"},\n\nAn authorized account manager requested a password reset. Set a new password securely using this link:\n\n${link}\n\nIf you did not expect this message, contact support.`,
    });
  } catch (error) {
    await writeAudit("password-reset-email-failed", caller.uid, uid, {
      error: error instanceof Error ? error.message.slice(0, 300) : "Unknown email delivery error",
    });
    throw new HttpsError("internal", "The reset link could not be emailed. Contact the system administrator.");
  }
  await writeAudit("password-reset-requested", caller.uid, uid);
  return { uid };
});

exports.setAccountStatus = onCall({ region: "us-central1" }, async (request) => {
  const caller = await getActiveCaller(request, ["admin", "ceo"]);
  const uid = cleanText(request.data?.uid, "User UID", 128);
  const status = request.data?.status;
  if (!validStatuses.has(status)) {
    throw new HttpsError("invalid-argument", "Choose active, suspended, or deactivated.");
  }
  if (uid === caller.uid) throw new HttpsError("failed-precondition", "You cannot change your own account status.");
  const profileRef = db.collection("users").doc(uid);
  const profile = await profileRef.get();
  if (!profile.exists) throw new HttpsError("not-found", "The account profile was not found.");
  const data = profile.data();
  if (caller.role === "ceo" && data.role !== "customer") {
    throw new HttpsError("permission-denied", "CEOs may manage customer accounts only.");
  }
  if (caller.role === "admin" && data.role === "admin") {
    throw new HttpsError("failed-precondition", "Admin accounts must be managed through the trusted system bootstrap.");
  }
  const account = await auth.getUser(uid);
  await auth.updateUser(uid, { disabled: status === "deactivated" });
  await auth.setCustomUserClaims(uid, {
    ...account.customClaims,
    role: data.role,
    status,
    permissions: Array.isArray(data.permissions) ? data.permissions : [],
  });
  await profileRef.update({ status, updatedAt: FieldValue.serverTimestamp() });
  if (status !== "active") await auth.revokeRefreshTokens(uid);
  await writeAudit("account-status-changed", caller.uid, uid, { previousStatus: data.status, status });
  return { uid, status };
});

exports.setAccountRole = onCall({ region: "us-central1" }, async (request) => {
  const caller = await getActiveCaller(request, ["admin"]);
  const uid = cleanText(request.data?.uid, "User UID", 128);
  const role = request.data?.role;
  if (uid === caller.uid) throw new HttpsError("failed-precondition", "You cannot change your own role.");
  if (!["customer", "ceo"].includes(role)) {
    throw new HttpsError("invalid-argument", "Only customer or CEO roles may be assigned here.");
  }
  const profileRef = db.collection("users").doc(uid);
  const profile = await profileRef.get();
  if (!profile.exists) throw new HttpsError("not-found", "The account profile was not found.");
  const data = profile.data();
  if (data.role === "admin") {
    throw new HttpsError("failed-precondition", "Admin role changes require the trusted system bootstrap.");
  }
  const account = await auth.getUser(uid);
  await auth.setCustomUserClaims(uid, {
    ...account.customClaims,
    role,
    status: data.status || "active",
    permissions: role === "customer" && Array.isArray(data.permissions) ? data.permissions : [],
  });
  await profileRef.update({
    role,
    permissions: role === "customer" && Array.isArray(data.permissions) ? data.permissions : [],
    updatedAt: FieldValue.serverTimestamp(),
  });
  await writeAudit("account-role-changed", caller.uid, uid, {
    previousRole: data.role,
    role,
    previousPermissions: data.permissions || [],
    permissions: role === "customer" && Array.isArray(data.permissions) ? data.permissions : [],
  });
  return { uid, role };
});

exports.setAccountPermissions = onCall({ region: "us-central1" }, async (request) => {
  const caller = await getActiveCaller(request, ["admin", "ceo"]);
  const uid = cleanText(request.data?.uid, "User UID", 128);
  if (uid === caller.uid) throw new HttpsError("failed-precondition", "You cannot assign staff permissions to yourself.");
  const permissions = request.data?.permissions;
  if (!Array.isArray(permissions)
    || permissions.length > allowedStaffPermissions.size
    || new Set(permissions).size !== permissions.length
    || permissions.some((permission) => !allowedStaffPermissions.has(permission))) {
    throw new HttpsError("invalid-argument", "One or more requested staff permissions are not allowed.");
  }
  const profileRef = db.collection("users").doc(uid);
  const profile = await profileRef.get();
  if (!profile.exists) throw new HttpsError("not-found", "The account profile was not found.");
  const data = profile.data();
  if (data.role !== "customer") {
    throw new HttpsError("failed-precondition", "Staff permissions can only be assigned to customer accounts.");
  }
  const account = await auth.getUser(uid);
  await auth.setCustomUserClaims(uid, {
    ...account.customClaims,
    role: "customer",
    status: data.status || "active",
    permissions,
  });
  await profileRef.update({ permissions, updatedAt: FieldValue.serverTimestamp() });
  await writeAudit("account-permissions-changed", caller.uid, uid, {
    previousPermissions: data.permissions || [],
    permissions,
  });
  return { uid, permissions };
});

exports.updateManagedProfile = onCall({ region: "us-central1" }, async (request) => {
  const caller = await getActiveCaller(request, ["admin", "ceo"]);
  const uid = cleanText(request.data?.uid, "User UID", 128);
  if (uid === caller.uid) {
    throw new HttpsError("failed-precondition", "Use your own profile settings to edit your account.");
  }
  const name = cleanText(request.data?.name, "Full name", 100);
  const phone = cleanText(request.data?.phone, "Phone number", 30);
  const profileRef = db.collection("users").doc(uid);
  const profile = await profileRef.get();
  if (!profile.exists) throw new HttpsError("not-found", "The account profile was not found.");
  const data = profile.data();
  if (caller.role === "ceo" && data.role !== "customer") {
    throw new HttpsError("permission-denied", "CEOs may edit customer accounts only.");
  }
  if (caller.role === "admin" && data.role === "admin") {
    throw new HttpsError("failed-precondition", "Admin profiles must be managed through the trusted system bootstrap.");
  }
  await profileRef.update({ name, phone, updatedAt: FieldValue.serverTimestamp() });
  await writeAudit("managed-profile-updated", caller.uid, uid);
  return { uid, name, phone };
});

exports.updateOwnProfile = onCall({ region: "us-central1" }, async (request) => {
  const caller = await getActiveCaller(request, ["admin", "ceo", "customer"]);
  const name = cleanText(request.data?.name, "Full name", 100);
  const phone = cleanText(request.data?.phone, "Phone number", 30);
  await db.collection("users").doc(caller.uid).update({
    name,
    phone,
    updatedAt: FieldValue.serverTimestamp(),
  });
  await writeAudit("profile-updated", caller.uid, caller.uid);
  return { name, phone };
});
