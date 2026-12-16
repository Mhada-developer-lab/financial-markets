@extends('layouts.student')

@section('title', __('Overview').' | Makombe Platform')
@section('page-title', __('Overview'))

@section('content')
<div class="mhada-dashboard-content" id="overview">
    @if (session('status'))
        <div class="mhada-alert" role="status">{{ session('status') }}</div>
    @endif

    @if ($errors->any())
        <div class="mhada-alert mhada-alert-error" role="alert">
            {{ $errors->first() }}
        </div>
    @endif

    <section class="mhada-welcome">
        <div>
            <span class="mhada-eyebrow">{{ __('YOUR LEARNING OVERVIEW') }}</span>
            <h1>{{ __('Welcome back, :name!', ['name' => $user->name]) }}</h1>
            <p>{{ __('Keep building your financial market skills, step by step.') }}</p>
        </div>
        <div class="mhada-account-status {{ strtolower($accountStatus) }}">
            <span></span>
            {{ __('Account :status', ['status' => $accountStatus]) }}
        </div>
    </section>

    <section class="mhada-stats" aria-label="{{ __('Dashboard summary') }}">
        <article class="mhada-stat-card">
            <span class="mhada-stat-icon" aria-hidden="true">▤</span>
            <span class="mhada-stat-label">{{ __('ENROLLED COURSES') }}</span>
            <strong>0</strong>
            <small>{{ __('Total courses you have enrolled in') }}</small>
        </article>
        <article class="mhada-stat-card">
            <span class="mhada-stat-icon cyan" aria-hidden="true">↗</span>
            <span class="mhada-stat-label">{{ __('AVAILABLE SIGNALS') }}</span>
            <strong>0</strong>
            <small>{{ __('Signals currently available') }}</small>
        </article>
        <article class="mhada-stat-card">
            <span class="mhada-stat-icon violet" aria-hidden="true">◷</span>
            <span class="mhada-stat-label">{{ __('UPCOMING CLASSES') }}</span>
            <strong>0</strong>
            <small>{{ __('Scheduled upcoming classes') }}</small>
        </article>
        <article class="mhada-stat-card">
            <span class="mhada-stat-icon orange" aria-hidden="true">◒</span>
            <span class="mhada-stat-label">{{ __('LEARNING PROGRESS') }}</span>
            <strong>0%</strong>
            <small>{{ __('Your learning progress') }}</small>
        </article>
    </section>

    <section class="mhada-overview-grid">
        <article class="mhada-panel">
            <div class="mhada-panel-heading">
                <div>
                    <span class="mhada-panel-kicker">{{ __('RECENT ACTIVITY') }}</span>
                    <h2>{{ __('Recent Activities') }}</h2>
                </div>
                <span class="mhada-panel-icon cyan" aria-hidden="true">◉</span>
            </div>
            @if ($user->created_at)
                <div class="mhada-activity">
                    <span class="mhada-activity-dot"></span>
                    <div>
                        <strong>{{ __('Your account was created') }}</strong>
                        <small>{{ $user->created_at->format('d M Y') }}</small>
                    </div>
                </div>
            @else
                <p class="mhada-panel-copy">{{ __('Your recent activity will appear here.') }}</p>
            @endif
        </article>

        <article class="mhada-panel">
            <div class="mhada-panel-heading">
                <div>
                    <span class="mhada-panel-kicker">{{ __('ACCOUNT') }}</span>
                    <h2>{{ __('Membership Status') }}</h2>
                </div>
                <span class="mhada-panel-icon violet" aria-hidden="true">♢</span>
            </div>
            <div class="mhada-membership-summary">
                <strong>{{ __(ucfirst($user->membership_type)) }}</strong>
                <span>{{ __('Account :status', ['status' => $accountStatus]) }}</span>
            </div>
            <p class="mhada-panel-copy">
                @if ($user->membership_expires_at)
                    {{ __('Membership expires :date.', ['date' => $user->membership_expires_at->format('d M Y')]) }}
                @else
                    {{ __('No expiry date has been set for your membership.') }}
                @endif
            </p>
        </article>
    </section>
</div>
@endsection
