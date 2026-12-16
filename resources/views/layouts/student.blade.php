<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="{{ __('Makombe Platform student dashboard.') }}">
    <title>@yield('title', __('User Dashboard').' | Makombe Platform')</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
</head>
<body class="mhada-dashboard-body">
    <div class="mhada-dashboard-shell">
        <aside
            class="offcanvas-lg offcanvas-start mhada-sidebar"
            tabindex="-1"
            id="mhadaSidebar"
            aria-labelledby="mhadaSidebarLabel"
        >
            <div class="mhada-sidebar-heading">
                <a class="mhada-brand" href="{{ route('student.dashboard') }}" id="mhadaSidebarLabel">
                    <span class="mhada-brand-mark" aria-hidden="true">MP</span>
                    <span>Makombe Platform<small>{{ __('User Dashboard') }}</small></span>
                </a>
                <button
                    class="btn-close btn-close-white d-lg-none"
                    type="button"
                    data-bs-dismiss="offcanvas"
                    aria-label="{{ __('Close menu') }}"
                ></button>
            </div>

            <nav class="mhada-sidebar-nav" aria-label="{{ __('User Dashboard') }}">
                <span class="mhada-nav-label">{{ __('LEARNING') }}</span>
                <a href="{{ route('student.dashboard') }}" @class(['active' => request()->routeIs('student.dashboard')]) @if (request()->routeIs('student.dashboard')) aria-current="page" @endif>
                    <span aria-hidden="true">⌂</span>{{ __('Overview') }}
                </a>
                <a href="{{ route('student.my-courses') }}" @class(['active' => request()->routeIs('student.my-courses')]) @if (request()->routeIs('student.my-courses')) aria-current="page" @endif>
                    <span aria-hidden="true">▤</span>{{ __('My Courses') }}
                </a>
                <a href="{{ route('student.free-courses') }}" @class(['active' => request()->routeIs('student.free-courses')]) @if (request()->routeIs('student.free-courses')) aria-current="page" @endif>
                    <span aria-hidden="true">◇</span>{{ __('Free Courses') }}
                </a>
                <a href="{{ route('student.premium-courses') }}" @class(['active' => request()->routeIs('student.premium-courses')]) @if (request()->routeIs('student.premium-courses')) aria-current="page" @endif>
                    <span aria-hidden="true">◆</span>{{ __('Premium Courses') }}
                </a>
                <a href="{{ route('student.progress') }}" @class(['active' => request()->routeIs('student.progress')]) @if (request()->routeIs('student.progress')) aria-current="page" @endif>
                    <span aria-hidden="true">◒</span>{{ __('My Progress') }}
                </a>

                <span class="mhada-nav-label">{{ __('MARKETS') }}</span>
                <a href="{{ route('student.forex-signals') }}" @class(['active' => request()->routeIs('student.forex-signals')]) @if (request()->routeIs('student.forex-signals')) aria-current="page" @endif>
                    <span aria-hidden="true">↗</span>{{ __('Forex Signals') }}
                </a>
                <a href="{{ route('student.stock-signals') }}" @class(['active' => request()->routeIs('student.stock-signals')]) @if (request()->routeIs('student.stock-signals')) aria-current="page" @endif>
                    <span aria-hidden="true">◫</span>{{ __('Stock Signals') }}
                </a>
                <a href="{{ route('student.books-library') }}" @class(['active' => request()->routeIs('student.books-library')]) @if (request()->routeIs('student.books-library')) aria-current="page" @endif>
                    <span aria-hidden="true">□</span>{{ __('Books Library') }}
                </a>
                <a href="{{ route('student.live-classes') }}" @class(['active' => request()->routeIs('student.live-classes')]) @if (request()->routeIs('student.live-classes')) aria-current="page" @endif>
                    <span aria-hidden="true">●</span>{{ __('Live Classes') }}
                </a>

                <span class="mhada-nav-label">{{ __('ACCOUNT') }}</span>
                <a href="{{ route('student.payments') }}" @class(['active' => request()->routeIs('student.payments')]) @if (request()->routeIs('student.payments')) aria-current="page" @endif>
                    <span aria-hidden="true">₫</span>{{ __('Payments') }}
                </a>
                <a href="{{ route('student.membership') }}" @class(['active' => request()->routeIs('student.membership')]) @if (request()->routeIs('student.membership')) aria-current="page" @endif>
                    <span aria-hidden="true">♢</span>{{ __('Membership') }}
                </a>
            </nav>

            <form method="POST" action="{{ route('student.logout') }}" class="mhada-logout">
                @csrf
                <button type="submit"><span aria-hidden="true">↪</span>{{ __('Logout') }}</button>
            </form>
        </aside>

        <main class="mhada-main">
            <header class="mhada-topbar">
                <div class="mhada-topbar-title">
                    <button
                        class="mhada-menu-toggle d-lg-none"
                        type="button"
                        data-bs-toggle="offcanvas"
                        data-bs-target="#mhadaSidebar"
                        aria-controls="mhadaSidebar"
                        aria-label="{{ __('Open dashboard menu') }}"
                    >
                        ☰
                    </button>
                    <div>
                        <span>MAKOMBE PLATFORM</span>
                        <strong>@yield('page-title', __('Overview'))</strong>
                    </div>
                </div>
                <div class="mhada-topbar-user">
                    <span class="mhada-user-avatar" aria-hidden="true">{{ mb_strtoupper(mb_substr($user->name, 0, 1)) }}</span>
                    <span>{{ $user->name }}</span>
                </div>
                <x-language-switcher />
            </header>

            @yield('content')
        </main>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    @stack('scripts')
</body>
</html>
