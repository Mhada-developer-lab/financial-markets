@extends('layouts.student')

@section('title', $page['title'].' | Makombe Platform')
@section('page-title', $page['title'])

@section('content')
<div class="mhada-dashboard-content">
    <nav class="mhada-breadcrumb" aria-label="{{ __('Breadcrumb') }}">
        <a href="{{ route('student.dashboard') }}">{{ __('Overview') }}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{{ $page['title'] }}</span>
    </nav>

    <header class="mhada-page-heading">
        <div>
            <span class="mhada-eyebrow">{{ $page['category'] }}</span>
            <h1>{{ $page['title'] }}</h1>
            <p>{{ $page['description'] }}</p>
        </div>
    </header>

    <section class="mhada-page-summary" aria-label="{{ __(':page summary', ['page' => $page['title']]) }}">
        <article class="mhada-stat-card">
            <span class="mhada-stat-icon" aria-hidden="true">
                @if ($pageSlug === 'my-progress')
                    ◒
                @elseif ($pageSlug === 'forex-signals' || $pageSlug === 'stock-signals')
                    ↗
                @elseif ($pageSlug === 'live-classes')
                    ◷
                @elseif ($pageSlug === 'membership')
                    ♢
                @else
                    ▤
                @endif
            </span>
            <span class="mhada-stat-label">{{ $page['metric_label'] }}</span>
            <strong>{{ $page['metric_value'] }}</strong>
            <small>{{ $page['metric_hint'] }}</small>
        </article>
    </section>

    @if ($pageSlug === 'my-progress')
        <section class="mhada-page-detail-grid" aria-label="{{ __('Learning progress') }}">
            <article class="mhada-panel">
                <div class="mhada-panel-heading">
                    <div>
                        <span class="mhada-panel-kicker">{{ __('LESSONS') }}</span>
                        <h2>{{ __('Completed Lessons') }}</h2>
                    </div>
                    <span class="mhada-panel-icon cyan" aria-hidden="true">✓</span>
                </div>
                <p class="mhada-detail-value">0</p>
                <p class="mhada-panel-copy">{{ __('Completed lessons will be counted when you start a course.') }}</p>
            </article>
            <article class="mhada-panel">
                <div class="mhada-panel-heading">
                    <div>
                        <span class="mhada-panel-kicker">{{ __('ACHIEVEMENTS') }}</span>
                        <h2>{{ __('Certificates') }}</h2>
                    </div>
                    <span class="mhada-panel-icon violet" aria-hidden="true">◇</span>
                </div>
                <p class="mhada-detail-value">0</p>
                <p class="mhada-panel-copy">{{ __('Certificates for completed courses will appear here.') }}</p>
            </article>
        </section>
    @endif

    @if ($pageSlug === 'membership')
        <section class="mhada-page-detail-grid" aria-label="{{ __('Membership details') }}">
            <article class="mhada-panel">
                <span class="mhada-panel-kicker">{{ __('CURRENT PLAN') }}</span>
                <h2>{{ __(ucfirst($user->membership_type)) }}</h2>
                <p class="mhada-panel-copy">{{ __('This is the plan currently assigned to your account.') }}</p>
            </article>
            <article class="mhada-panel">
                <span class="mhada-panel-kicker">{{ __('EXPIRY') }}</span>
                <h2>{{ $user->membership_expires_at?->format('d M Y') ?? __('No expiry date is set') }}</h2>
                <p class="mhada-panel-copy">{{ __('The expiry date recorded for your membership.') }}</p>
            </article>
        </section>
    @endif

    @if ($pageSlug === 'forex-signals')
        <div class="mhada-table-wrap">
            <table class="mhada-table">
                <thead>
                    <tr>
                        <th>{{ __('Instrument') }}</th>
                        <th>{{ __('Entry') }}</th>
                        <th>{{ __('Stop Loss') }}</th>
                        <th>{{ __('Take Profit') }}</th>
                        <th>{{ __('Status') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td colspan="5">{{ $page['empty_title'] }}. {{ $page['empty_message'] }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    @elseif ($pageSlug === 'stock-signals')
        <div class="mhada-table-wrap">
            <table class="mhada-table">
                <thead>
                    <tr>
                        <th>{{ __('Company / Instrument') }}</th>
                        <th>{{ __('Entry') }}</th>
                        <th>{{ __('Target') }}</th>
                        <th>{{ __('Stop Loss') }}</th>
                        <th>{{ __('Analysis') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td colspan="5">{{ $page['empty_title'] }}. {{ $page['empty_message'] }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    @elseif ($pageSlug === 'payments')
        <div class="mhada-table-wrap">
            <table class="mhada-table">
                <thead>
                    <tr>
                        <th>{{ __('Date') }}</th>
                        <th>{{ __('Description') }}</th>
                        <th>{{ __('Amount') }}</th>
                        <th>{{ __('Status') }}</th>
                        <th>{{ __('Invoice') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td colspan="5">{{ $page['empty_title'] }}. {{ $page['empty_message'] }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    @else
        <section class="mhada-panel mhada-page-empty">
            <div class="mhada-panel-heading">
                <div>
                    <span class="mhada-panel-kicker">{{ $page['category'] }}</span>
                    <h2>{{ $page['panel_title'] }}</h2>
                </div>
                <span class="mhada-panel-icon" aria-hidden="true">◇</span>
            </div>
            <div class="mhada-empty-state">
                <span aria-hidden="true">◇</span>
                <strong>{{ $page['empty_title'] }}</strong>
                <p>{{ $page['empty_message'] }}</p>
            </div>
        </section>
    @endif
</div>
@endsection
