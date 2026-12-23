import { apiRequest } from "./api";

export async function inviteAccount(account) {
  return apiRequest("/invitations", { method: "POST", body: account });
}

export async function resendInvitation(uid) {
  return apiRequest(`/invitations/${encodeURIComponent(uid)}/resend`, { method: "POST" });
}

export async function sendAccountPasswordReset(uid) {
  return apiRequest(`/users/${encodeURIComponent(uid)}/reset-password`, { method: "POST" });
}

export async function setAccountStatus(uid, status) {
  return apiRequest(`/users/${encodeURIComponent(uid)}`, { method: "PATCH", body: { status } });
}

export async function setAccountRole(uid, role) {
  return apiRequest(`/users/${encodeURIComponent(uid)}`, { method: "PATCH", body: { role } });
}

export async function setAccountPermissions(uid, permissions) {
  return apiRequest(`/users/${encodeURIComponent(uid)}`, { method: "PATCH", body: { permissions } });
}

export async function updateManagedProfile(uid, name, phone) {
  return apiRequest(`/users/${encodeURIComponent(uid)}`, { method: "PATCH", body: { name, phone } });
}

export async function updateOwnProfile(uid, name, phone) {
  return apiRequest(`/users/${encodeURIComponent(uid)}`, { method: "PATCH", body: { name, phone } });
}
