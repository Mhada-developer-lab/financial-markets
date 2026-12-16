<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ __('Admin sign in') }} | Makombe Platform</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
</head>
<body class="admin-body">
    <main class="admin-login-wrap">
        <div class="admin-login-language"><x-language-switcher /></div>
        <section class="admin-login-card">
            <a class="footer-brand" href="/">
                <span class="footer-brand-mark">MP</span>
                <span>MAKOMBE PLATFORM<small>{{ __('ADMIN PANEL') }}</small></span>
            </a>
            <span class="eyebrow">{{ __('SECURE AREA') }}</span>
            <h1>{{ __('Sign in to the dashboard') }}</h1>
            <p>{{ __('Only administrators may manage platform content and market prices.') }}</p>

            @if ($errors->any())
                <div class="admin-errors" role="alert">
                    {{ $errors->first() }}
                </div>
            @endif

            <form method="POST" action="{{ route('admin.login.store') }}" class="admin-form">
                @csrf
                <label for="username">{{ __('Username or email') }}</label>
                <input id="username" name="username" type="text" value="{{ old('username') }}" autocomplete="username" required autofocus>

                <label for="password">{{ __('Password') }}</label>
                <input id="password" name="password" type="password" autocomplete="current-password" required>

                <label class="admin-check">
                    <input type="checkbox" name="remember" value="1">
                    <span>{{ __('Remember me') }}</span>
                </label>

                <button class="btn btn-gold" type="submit">{{ __('Sign in') }} <span aria-hidden="true">↗</span></button>
            </form>
            <a class="admin-back-link" href="/">{{ __('Back to homepage') }}</a>
        </section>
    </main>
</body>
</html>
