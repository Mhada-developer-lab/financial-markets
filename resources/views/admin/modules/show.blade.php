@extends('layouts.admin')

@section('title', $module['title'])
@section('page-title', $module['title'])

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __(':group MANAGEMENT', ['group' => $module['group']]) }}</span>
            <h1>{{ $module['title'] }}</h1>
            <p>{{ $module['description'] }}</p>
        </div>
    </div>

    @if ($moduleSlug === 'users')
        <section class="platform-admin-stats platform-admin-module-stats">
            <article class="platform-admin-stat">
                <span>{{ __('STUDENT USERS') }}</span>
                <strong>{{ number_format($studentCount) }}</strong>
                <small>{{ __('Registered student accounts') }}</small>
            </article>
        </section>
    @endif

    <section class="platform-admin-module-card admin-card">
        <div class="platform-admin-module-status">
            <span class="platform-admin-status-dot" aria-hidden="true"></span>
            <div>
                <strong>{{ __('The :title page is ready', ['title' => $module['title']]) }}</strong>
                <p>{{ __('Forms and data-saving actions will be added in a later phase.') }}</p>
            </div>
        </div>

        <div class="platform-admin-module-details">
            <h2>{{ __('Module responsibilities') }}</h2>
            <ul>
                @foreach ($module['capabilities'] as $capability)
                    <li>{{ $capability }}</li>
                @endforeach
            </ul>
        </div>

        @if ($moduleSlug === 'payments')
            <p class="platform-admin-workflow-note">
                {{ __('Selected workflow: an administrator will manually review and approve or reject payments.') }}
            </p>
        @elseif ($moduleSlug === 'membership')
            <p class="platform-admin-workflow-note">
                {{ __('Selected workflow: an administrator will configure membership plans and manage subscriptions manually.') }}
            </p>
        @elseif ($moduleSlug === 'notifications')
            <p class="platform-admin-workflow-note">
                {{ __('Administrator announcements are planned to be sent by email.') }}
            </p>
        @endif
    </section>
@endsection
