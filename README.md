<<<<<<< HEAD
<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
=======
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
>>>>>>> 05dbda9 (Prepare FM Wealth Gain for deployment)
