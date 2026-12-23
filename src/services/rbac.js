import { getFunctions, httpsCallable } from "firebase/functions";
import { app } from "../firebase";

const functions = getFunctions(app, "us-central1");

export async function inviteAccount(account) {
  const invite = httpsCallable(functions, "inviteAccount");
  return (await invite(account)).data;
}

export async function resendInvitation(uid) {
  const resend = httpsCallable(functions, "resendInvitation");
  return (await resend({ uid })).data;
}

export async function sendAccountPasswordReset(uid) {
  const sendReset = httpsCallable(functions, "sendAccountPasswordReset");
  return (await sendReset({ uid })).data;
}

export async function setAccountStatus(uid, status) {
  const updateStatus = httpsCallable(functions, "setAccountStatus");
  return (await updateStatus({ uid, status })).data;
}

export async function setAccountRole(uid, role) {
  const updateRole = httpsCallable(functions, "setAccountRole");
  return (await updateRole({ uid, role })).data;
}

export async function setAccountPermissions(uid, permissions) {
  const updatePermissions = httpsCallable(functions, "setAccountPermissions");
  return (await updatePermissions({ uid, permissions })).data;
}

export async function updateManagedProfile(uid, name, phone) {
  const updateProfile = httpsCallable(functions, "updateManagedProfile");
  return (await updateProfile({ uid, name, phone })).data;
}

export async function updateOwnProfile(name, phone) {
  const updateProfile = httpsCallable(functions, "updateOwnProfile");
  return (await updateProfile({ name, phone })).data;
}
