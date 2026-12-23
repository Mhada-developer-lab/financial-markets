import { getFunctions, httpsCallable } from "firebase/functions";
import { app } from "../firebase";

const provisionProfile = httpsCallable(getFunctions(app, "us-central1"), "provisionCustomerProfile");

export async function ensureUserProfile(user, details = {}) {
  if (!user?.uid || !user.email) {
    throw new Error("A signed-in Firebase account with an email is required to create a profile.");
  }

  const result = await provisionProfile({
    name: details.name || user.displayName || "",
    phone: details.phone || user.phoneNumber || "",
  });
  await user.getIdToken(true);
  return result.data;
}
