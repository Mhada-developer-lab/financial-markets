# FM Wealth Gain

FM Wealth Gain uses a React/Vite website, an Express API, and SQLite as its primary data store. The API manages Admin, CEO, and customer accounts, invitations, website content, payment records, and audit history.

## Requirements

- Node.js 20 or newer
- npm

## Local development

In the `financial-markets` directory:

1. Install frontend dependencies with `npm install`.
2. Copy `.env.example` to `.env`. The defaults use the Vite proxy to reach `http://localhost:4000`.
3. Start the website with `npm run dev`.

In a second terminal:

1. Install API dependencies with `npm install --prefix backend`.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `JWT_SECRET` to a random value of at least 32 characters.
4. Start the API with `npm run dev --prefix backend`.

The API health endpoint is `http://localhost:4000/api/health`. SQLite creates its database file at the path configured by `SQLITE_PATH`; uploaded media is stored outside SQLite in the directory configured by `UPLOAD_DIR` (default: `backend/uploads`). In production, point `UPLOAD_DIR` to a mounted persistent volume so uploaded files survive redeployments. SQLite stores only media paths and metadata.

## Vercel frontend deployment

The Vercel project must use the repository root as its Root Directory. `vercel.json` installs development dependencies for the build, runs `npm run build`, and serves the `dist` output. Vite is already declared in the root `package.json` and lockfile; do not install it in the backend folder.

## Initial administrator

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` in `backend/.env`, then run:

```powershell
npm run bootstrap-admin --prefix backend
```

The script creates or updates the initial Admin account. Do not commit `.env` files or real credentials. CEO and customer invitations are created from the Admin or CEO dashboard. SMTP is optional; without it, authorized managers receive a shareable invitation or reset link in the dashboard.

## Website content and files

Admins and CEOs can manage homepage sections in the Homepage Editor, including hero copy and background, banners, videos and links, market information, announcements, and footer contacts. Courses, signals, books, live classes, testimonials, and team details can be edited in the linked content sections. Drafts remain private; publishing updates the homepage without a code change or redeploy. Uploaded files are stored by the API outside SQLite, while `media_files` stores their paths and metadata.

Payment records are administrative records, not payment processing. Connect a payment provider separately before accepting or verifying real payments.

## Data migration

The application no longer uses Firebase. Existing Firebase Auth accounts, Firestore documents, and Storage files are not copied automatically; export and migrate any data that must be retained before retiring the old Firebase project. SQLite database and uploads require regular backups.
