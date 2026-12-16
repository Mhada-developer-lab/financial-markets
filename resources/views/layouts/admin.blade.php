<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', __('Admin')) | {{ config('app.name') }}</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
</head>
<body class="admin-body">
    <div class="platform-admin-shell">
        <aside
            class="offcanvas-lg offcanvas-start platform-admin-sidebar"
            tabindex="-1"
            id="adminSidebar"
            aria-labelledby="adminSidebarLabel"
        >
            <div class="platform-admin-brand">
                <a class="footer-brand" href="{{ route('admin.dashboard') }}" id="adminSidebarLabel">
                    <span class="footer-brand-mark">MP</span>
                    <span>MAKOMBE PLATFORM<small>{{ __('ADMIN PANEL') }}</small></span>
                </a>
                <button
                    class="btn-close btn-close-white d-lg-none"
                    type="button"
                    data-bs-dismiss="offcanvas"
                    aria-label="{{ __('Close menu') }}"
                ></button>
            </div>

            <nav class="platform-admin-nav" aria-label="{{ __('Admin dashboard') }}">
                <span class="platform-admin-nav-label">{{ __('OVERVIEW') }}</span>
                <a href="{{ route('admin.dashboard') }}" @class(['active' => request()->routeIs('admin.dashboard')]) @if (request()->routeIs('admin.dashboard')) aria-current="page" @endif>
                    <span aria-hidden="true">⌂</span>{{ __('Dashboard Overview') }}
                </a>

                <span class="platform-admin-nav-label">{{ __('PLATFORM MANAGEMENT') }}</span>
                <a href="{{ route('admin.users') }}" @class(['active' => request()->routeIs('admin.users')]) @if (request()->routeIs('admin.users')) aria-current="page" @endif>
                    <span aria-hidden="true">♙</span>{{ __('User Management') }}
                </a>
                <a href="{{ route('admin.courses') }}" @class(['active' => request()->routeIs('admin.courses')]) @if (request()->routeIs('admin.courses')) aria-current="page" @endif>
                    <span aria-hidden="true">▤</span>{{ __('Course Management') }}
                </a>
                <a href="{{ route('admin.free-courses') }}" @class(['active' => request()->routeIs('admin.free-courses')]) @if (request()->routeIs('admin.free-courses')) aria-current="page" @endif>
                    <span aria-hidden="true">◇</span>{{ __('Free Courses') }}
                </a>
                <a href="{{ route('admin.premium-courses') }}" @class(['active' => request()->routeIs('admin.premium-courses')]) @if (request()->routeIs('admin.premium-courses')) aria-current="page" @endif>
                    <span aria-hidden="true">◆</span>{{ __('Premium Courses') }}
                </a>
                <a href="{{ route('admin.forex-signals') }}" @class(['active' => request()->routeIs('admin.forex-signals')]) @if (request()->routeIs('admin.forex-signals')) aria-current="page" @endif>
                    <span aria-hidden="true">↗</span>{{ __('Forex Signals') }}
                </a>
                <a href="{{ route('admin.stock-signals') }}" @class(['active' => request()->routeIs('admin.stock-signals')]) @if (request()->routeIs('admin.stock-signals')) aria-current="page" @endif>
                    <span aria-hidden="true">◫</span>{{ __('Stock Signals') }}
                </a>
                <a href="{{ route('admin.books') }}" @class(['active' => request()->routeIs('admin.books')]) @if (request()->routeIs('admin.books')) aria-current="page" @endif>
                    <span aria-hidden="true">□</span>{{ __('Books Library') }}
                </a>
                <a href="{{ route('admin.live-classes') }}" @class(['active' => request()->routeIs('admin.live-classes')]) @if (request()->routeIs('admin.live-classes')) aria-current="page" @endif>
                    <span aria-hidden="true">●</span>{{ __('Live Classes') }}
                </a>
                <a href="{{ route('admin.payments') }}" @class(['active' => request()->routeIs('admin.payments')]) @if (request()->routeIs('admin.payments')) aria-current="page" @endif>
                    <span aria-hidden="true">₫</span>{{ __('Payments Management') }}
                </a>
                <a href="{{ route('admin.membership') }}" @class(['active' => request()->routeIs('admin.membership')]) @if (request()->routeIs('admin.membership')) aria-current="page" @endif>
                    <span aria-hidden="true">♢</span>{{ __('Membership Management') }}
                </a>
                <a href="{{ route('admin.notifications') }}" @class(['active' => request()->routeIs('admin.notifications')]) @if (request()->routeIs('admin.notifications')) aria-current="page" @endif>
                    <span aria-hidden="true">◉</span>{{ __('Notifications') }}
                </a>

                <span class="platform-admin-nav-label">{{ __('WEBSITE CONTENT') }}</span>
                <a href="{{ route('admin.market-quotes.edit') }}" @class(['active' => request()->routeIs('admin.market-quotes.*')]) @if (request()->routeIs('admin.market-quotes.*')) aria-current="page" @endif>
                    <span aria-hidden="true">⌁</span>{{ __('DSE Market Quotes') }}
                </a>
                <a href="{{ route('admin.trade-screenshots.index') }}" @class(['active' => request()->routeIs('admin.trade-screenshots.*')]) @if (request()->routeIs('admin.trade-screenshots.*')) aria-current="page" @endif>
                    <span aria-hidden="true">▧</span>{{ __('Winning Trades') }}
                </a>
                <a href="{{ route('admin.testimonials.index') }}" @class(['active' => request()->routeIs('admin.testimonials.*')]) @if (request()->routeIs('admin.testimonials.*')) aria-current="page" @endif>
                    <span aria-hidden="true">☆</span>{{ __('Testimonials') }}
                </a>
                @if (Auth::user()?->role === 'ceo')
                    <a href="{{ route('admin.ceo-users.index') }}" @class(['active' => request()->routeIs('admin.ceo-users.*')]) @if (request()->routeIs('admin.ceo-users.*')) aria-current="page" @endif>
                        <span aria-hidden="true">♙</span>{{ __('CEO Users') }}
                    </a>
                @endif
            </nav>

            <form method="POST" action="{{ route('admin.logout') }}" class="platform-admin-logout">
                @csrf
                <button type="submit"><span aria-hidden="true">↪</span>{{ __('Logout') }}</button>
            </form>
        </aside>

        <div class="platform-admin-main">
            <header class="platform-admin-topbar">
                <div class="platform-admin-topbar-title">
                    <button
                        class="platform-admin-menu-toggle d-lg-none"
                        type="button"
                        data-bs-toggle="offcanvas"
                        data-bs-target="#adminSidebar"
                        aria-controls="adminSidebar"
                        aria-label="{{ __('Open admin menu') }}"
                    >
                        ☰
                    </button>
                    <div>
                        <span>{{ __('ADMIN WORKSPACE') }}</span>
                        <strong>@yield('page-title', 'Dashboard Overview')</strong>
                    </div>
                </div>
                <div class="platform-admin-user">
                    <span class="platform-admin-avatar" aria-hidden="true">{{ mb_strtoupper(mb_substr(Auth::user()->name, 0, 1)) }}</span>
                    <span>{{ Auth::user()->name }}</span>
                </div>
                <x-language-switcher />
            </header>

            <main class="platform-admin-content">
                <div class="container">
                    @if (session('status'))
                        <div class="admin-flash" role="status">{{ session('status') }}</div>
                    @endif

                    @if ($errors->any())
                        <div class="admin-errors" role="alert">
                            <strong>{{ __('Please correct the following information:') }}</strong>
                            <ul>
                                @foreach ($errors->all() as $error)
                                    <li>{{ $error }}</li>
                                @endforeach
                            </ul>
                        </div>
                    @endif

                    @yield('content')
                </div>
            </main>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    @stack('scripts')
</body>
</html>
