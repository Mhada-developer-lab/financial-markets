@extends('layouts.admin')

@section('title', $student->exists ? __('Edit User') : __('Add User'))
@section('page-title', $student->exists ? __('Edit User') : __('Add User'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('USER MANAGEMENT') }}</span>
            <h1>{{ $student->exists ? __('Edit User') : __('Add New User') }}</h1>
            <p>{{ __('Enter the student’s details and account status.') }}</p>
        </div>
    </div>

    <form
        method="POST"
        action="{{ $student->exists ? route('admin.users.update', $student) : route('admin.users.store') }}"
        class="admin-card admin-form admin-content-form"
    >
        @csrf
        @if ($student->exists)
            @method('PUT')
        @endif

        <div class="row g-3">
            <div class="col-md-6">
                <label for="name">{{ __('Full name') }}</label>
                <input id="name" name="name" type="text" maxlength="255" value="{{ old('name', $student->name) }}" required>
            </div>
            <div class="col-md-6">
                <label for="email">{{ __('Email') }}</label>
                <input id="email" name="email" type="email" maxlength="255" value="{{ old('email', $student->email) }}" required>
            </div>
            <div class="col-md-6">
                <label for="username">{{ __('Username (optional)') }}</label>
                <input id="username" name="username" type="text" maxlength="100" value="{{ old('username', $student->username) }}">
            </div>
            <div class="col-md-6">
                <label for="phone">{{ __('Phone (optional)') }}</label>
                <input id="phone" name="phone" type="tel" maxlength="20" value="{{ old('phone', $student->phone) }}">
            </div>

            @unless ($student->exists)
                <div class="col-md-6">
                    <label for="password">{{ __('Temporary password (at least 12 characters)') }}</label>
                    <input id="password" name="password" type="password" autocomplete="new-password" required>
                </div>
                <div class="col-md-6">
                    <label for="password_confirmation">{{ __('Confirm password') }}</label>
                    <input id="password_confirmation" name="password_confirmation" type="password" autocomplete="new-password" required>
                </div>
            @endunless

            <div class="col-md-4">
                <label for="membership_type">{{ __('Membership') }}</label>
                <select id="membership_type" name="membership_type" required>
                    <option value="free" @selected(old('membership_type', $student->membership_type) === 'free')>{{ __('Free') }}</option>
                    <option value="premium" @selected(old('membership_type', $student->membership_type) === 'premium')>{{ __('Premium') }}</option>
                </select>
            </div>
            <div class="col-md-4">
                <label for="membership_expires_at">{{ __('Membership expiry (optional)') }}</label>
                <input id="membership_expires_at" name="membership_expires_at" type="date" value="{{ old('membership_expires_at', $student->membership_expires_at?->toDateString()) }}">
            </div>
            <div class="col-md-4">
                <label for="account_status">{{ __('Account status') }}</label>
                <select id="account_status" name="account_status" required>
                    <option value="active" @selected(old('account_status', $student->account_status) === 'active')>{{ __('Active') }}</option>
                    <option value="blocked" @selected(old('account_status', $student->account_status) === 'blocked')>{{ __('Suspended') }}</option>
                </select>
            </div>
        </div>

        <div class="admin-form-actions">
            <button type="submit" class="btn btn-gold">{{ $student->exists ? __('Save changes') : __('Create user') }}</button>
            <a class="admin-back-link" href="{{ $student->exists ? route('admin.users.show', $student) : route('admin.users') }}">{{ __('Cancel') }}</a>
        </div>
    </form>
@endsection
