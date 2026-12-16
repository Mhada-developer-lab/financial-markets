<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>@yield('title', config('app.name'))</title>

    <meta name="description"
          content="{{ __('Learn Forex and the Stock Market in Swahili through Makombe Platform.') }}">

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
          rel="stylesheet">

    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
</head>

<body>

<nav class="navbar navbar-expand-xl navbar-dark main-navbar">
    <div class="container">

        <a class="navbar-brand" href="/">
            <span class="brand-mark">MP</span>
            <span class="brand-name">MAKOMBE<span>PLATFORM</span></span>
        </a>

        <button class="navbar-toggler" type="button"
                data-bs-toggle="collapse"
                data-bs-target="#mainNavbar"
                aria-controls="mainNavbar"
                aria-expanded="false"
                aria-label="{{ __('Open menu') }}">
            <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNavbar">

            <ul class="navbar-nav ms-auto align-items-xl-center">

                <li class="nav-item">
                    <a class="nav-link" href="/">{{ __('Home') }}</a>
                </li>

                <li class="nav-item">
                    <a class="nav-link" href="/#courses">{{ __('Courses') }}</a>
                </li>

                <li class="nav-item">
                    <a class="nav-link" href="/#signals">{{ __('Trading Signals') }}</a>
                </li>

                <li class="nav-item">
                    <a class="nav-link" href="/#books">{{ __('Books') }}</a>
                </li>

                <li class="nav-item">
                    <a class="nav-link" href="/#live-classes">{{ __('Live Classes') }}</a>
                </li>

                <li class="nav-item">
                    <a class="nav-link" href="/#about-us">{{ __('About Us') }}</a>
                </li>

                <li class="nav-item">
                    <a class="nav-link" href="/#contact">{{ __('Contact') }}</a>
                </li>

                @auth
                    <li class="nav-item ms-xl-3 mt-2 mt-xl-0">
                        <a href="{{ route('student.dashboard') }}" class="btn btn-outline-gold">
                            {{ __('Dashboard') }}
                        </a>
                    </li>
                @else
                    <li class="nav-item ms-xl-2 mt-2 mt-xl-0">
                        <a href="{{ route('login') }}" class="nav-link">{{ __('Login') }}</a>
                    </li>
                    <li class="nav-item ms-xl-2 mt-2 mt-xl-0">
                        <a href="{{ route('register') }}" class="btn btn-gold">
                            {{ __('Register') }}
                            <span aria-hidden="true">↗</span>
                        </a>
                    </li>
                @endauth

            </ul>

        </div>
        <x-language-switcher />
    </div>
</nav>

<main>
    @yield('content')
</main>

<footer class="main-footer" id="contact">
    <div class="container">
        <div class="footer-top">
            <div>
                <a class="footer-brand" href="/">
                    <span class="footer-brand-mark">MP</span>
                    <span>MAKOMBE PLATFORM<small>{{ __('Financial education') }}</small></span>
                </a>
                <p class="footer-tagline">
                    {{ __('Learn financial markets with knowledge, discipline, and an understanding of risk.') }}
                </p>
            </div>

            <div class="footer-social">
                <h3>{{ __('Our social media') }}</h3>
                <div class="social-list" aria-label="{{ __('Our social media') }}">
                    <span>Instagram</span>
                    <span>YouTube</span>
                    <span>WhatsApp</span>
                </div>
                <p class="social-note">{{ __('Official social links will be added here.') }}</p>
            </div>
        </div>

        <p class="footer-disclaimer">
            {{ __('Content is for educational purposes only; it is not financial, investment, or trading advice. Forex and investing involve the risk of losing capital. Prices may be delayed or unavailable. Past performance does not guarantee future results. Profit or income is not guaranteed. Do your own research and seek independent advice when needed.') }}
        </p>

        <div class="footer-bottom">
            <p>© {{ date('Y') }} Makombe Platform. {{ __('All rights reserved.') }}</p>
            <a href="{{ route('admin.login') }}">{{ __('Admin') }}</a>
        </div>
    </div>
</footer>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
@stack('scripts')

</body>
</html>
