# FM Wealth Gain

React, Vite, Firebase Authentication, Firestore, and Firebase Cloud Functions application.

## Local development

1. Copy `.env.example` to `.env` and add the Firebase web app configuration.
2. Install frontend and Functions dependencies with `npm install` and `npm install --prefix functions`.
3. Start the website with `npm run dev`.

The public registration page only creates customers. Roles and account statuses are set by Firebase Admin SDK functions and carried in Firebase Authentication custom claims. Firestore rules deny client profile creation and role/status/permission edits.

## Initial administrator

Create the first administrator in Firebase Authentication, then authenticate Google Application Default Credentials with access to the project. From PowerShell:

```powershell
gcloud auth application-default login
$env:FIREBASE_PROJECT_ID = "your-firebase-project-id"
$env:INITIAL_ADMIN_UID = "the-auth-user-uid"
npm --prefix functions run bootstrap:admin
```

The bootstrap script is intentionally required for Admin accounts. Never put service-account keys in the frontend or commit them to the repository.

## Invitation email (SMTP)

Set these Firebase Functions secrets before deploying. Values must be entered through the CLI prompts; do not put credentials in source files or `.env`.

```powershell
firebase functions:secrets:set SMTP_HOST
firebase functions:secrets:set SMTP_PORT
firebase functions:secrets:set SMTP_USER
firebase functions:secrets:set SMTP_PASSWORD
firebase functions:secrets:set SMTP_FROM
```

Admin users can invite CEOs. CEOs can invite customers and grant only the allowlisted staff capabilities shown in the invitation form. Invitations create password-reset setup links and deliver them through SMTP. If delivery fails, the invited account remains recorded as pending and an authorized manager can resend the invitation after fixing SMTP.

## Deploy

Authenticate the Firebase CLI, confirm the selected project, then deploy the backend and Firestore rules before publishing the frontend:

```powershell
firebase login
firebase use your-firebase-project-id
firebase deploy --only functions,firestore:rules,hosting
```

Configure Firebase Authentication email/password sign-in and the project's authorized domains in the Firebase console. Callable functions are deployed in `us-central1`.

## Authorization model

- `admin`, `ceo`, and `customer` roles are server-set custom claims. Admin is provisioned only by the trusted bootstrap script.
- Admins can invite CEOs, manage customer/CEO roles, set account status, and read server-generated audit events.
- CEOs can manage the shared customer base, invite customers, assign only the allowlisted staff permissions, and review audit events involving customers. CEOs cannot modify CEO/Admin accounts or inspect Admin-only audit events.
- Customers can read their own profile and update only their name and phone through the authenticated backend endpoint.
- Suspended/deactivated accounts are denied access by Firestore rules and dashboard authorization checks.
- Existing customer profiles can receive customer claims through authenticated profile provisioning. The bootstrapped Admin can reconcile an existing CEO by applying its CEO role in account management; additional Admins still require the trusted bootstrap script. Do not restore the old profile-role authorization rules.

Course, signal, payment, and financial-report panels are not yet backed by production content/payment data sources. The dashboards label these areas as disconnected rather than presenting sample figures as live reports. Staff permission claims are server-controlled; corresponding content-management endpoints still need to be added with their source data.
