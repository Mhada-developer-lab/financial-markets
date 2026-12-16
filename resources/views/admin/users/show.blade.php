@extends('layouts.admin')

@section('title', __('User Profile'))
@section('page-title', __('User Profile'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('USER PROFILE') }} · #{{ $student->id }}</span>
            <h1>{{ $student->name }}</h1>
            <p>{{ $student->email }}</p>
        </div>
        <div class="admin-form-actions">
            <a class="btn btn-outline-gold" href="{{ route('admin.users.edit', $student) }}">{{ __('Edit User') }}</a>
            <a class="admin-back-link" href="{{ route('admin.users') }}">{{ __('Back to users') }}</a>
        </div>
    </div>

    <section class="row g-3">
        <div class="col-md-6">
            <article class="admin-card platform-admin-profile-card">
                <h2>{{ __('Account details') }}</h2>
                <dl>
                    <div><dt>{{ __('Username') }}</dt><dd>{{ $student->username ?: '—' }}</dd></div>
                    <div><dt>{{ __('Phone') }}</dt><dd>{{ $student->phone ?: '—' }}</dd></div>
                    <div><dt>{{ __('Registration date') }}</dt><dd>{{ $student->created_at?->format('d M Y, H:i') ?? '—' }}</dd></div>
                    <div><dt>{{ __('Status') }}</dt><dd>{{ $student->account_status === 'active' ? __('Active') : __('Suspended') }}</dd></div>
                    <div><dt>{{ __('Membership') }}</dt><dd>{{ __($student->membership_type) }}</dd></div>
                    <div><dt>{{ __('Membership expiry') }}</dt><dd>{{ $student->membership_expires_at?->format('d M Y') ?? __('No expiry set') }}</dd></div>
                </dl>
            </article>
        </div>
        <div class="col-md-6">
            <article class="admin-card platform-admin-profile-card">
                <h2>{{ __('Account actions') }}</h2>
                <div class="platform-admin-profile-actions">
                    <form method="POST" action="{{ route('admin.users.password-reset', $student) }}">
                        @csrf
                        <button class="btn btn-outline-gold" type="submit">{{ __('Send password reset link') }}</button>
                    </form>
                    <form method="POST" action="{{ route($student->account_status === 'active' ? 'admin.users.suspend' : 'admin.users.activate', $student) }}">
                        @csrf
                        @method('PATCH')
                        <button class="btn btn-outline-gold" type="submit">{{ $student->account_status === 'active' ? __('Suspend account') : __('Activate account') }}</button>
                    </form>
                </div>
                <p class="admin-help">{{ __('The reset link will be sent to this account’s email address.') }}</p>
            </article>
        </div>
        <div class="col-md-6">
            <article class="admin-card platform-admin-profile-card">
                <h2>{{ __('Payments') }}</h2>
                <p>{{ __('Payment history will appear here when the payment module is connected.') }}</p>
            </article>
        </div>
        <div class="col-md-6">
            <article class="admin-card platform-admin-profile-card">
                <h2>{{ __('Learning progress') }}</h2>
                <p>{{ __('Learning progress will appear here when enrollments and lessons are connected.') }}</p>
            </article>
        </div>
    </section>
@endsection
