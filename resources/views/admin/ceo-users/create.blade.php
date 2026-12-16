@extends('layouts.admin')

@section('title', __('Register CEO'))

@section('content')
<div class="admin-page-heading">
    <div>
        <span class="eyebrow">{{ __('CEO MANAGEMENT') }}</span>
        <h1>{{ __('Register CEO') }}</h1>
    </div>
</div>

<form method="POST" action="{{ route('admin.ceo-users.store') }}" class="admin-content-form auth-form">
    @csrf
    <label>{{ __('Name') }}
        <input type="text" name="name" value="{{ old('name') }}" required>
    </label>
    <label>{{ __('Username') }}
        <input type="text" name="username" value="{{ old('username') }}" required>
    </label>
    <label>{{ __('Email') }}
        <input type="email" name="email" value="{{ old('email') }}" required>
    </label>
    <label>{{ __('Password') }}
        <input type="password" name="password" required>
    </label>
    <label>{{ __('Confirm password') }}
        <input type="password" name="password_confirmation" required>
    </label>
    <button type="submit" class="btn btn-gold">{{ __('Create CEO') }} <span>↗</span></button>
</form>
@endsection
