@extends('layouts.app')

@section('title', __('Sign in').' | Makombe Platform')

@section('content')
<section class="auth-page">
    <div class="container">
        <div class="auth-card">
            <span class="eyebrow">{{ __('STUDENT ACCOUNT') }}</span>
            <h1>{{ __('Sign in to your dashboard') }}</h1>
            <p>{{ __('Continue with your courses and learning.') }}</p>

            @if (session('status'))
                <div class="auth-status" role="status">{{ session('status') }}</div>
            @endif
            @if ($errors->any())
                <div class="auth-errors" role="alert">
                    @foreach ($errors->all() as $error)<div>{{ $error }}</div>@endforeach
                </div>
            @endif

            <form method="POST" action="{{ route('login.store') }}" class="auth-form">
                @csrf
                <label>{{ __('Email') }}
                    <input type="email" name="email" value="{{ old('email') }}" autocomplete="email" required>
                </label>
                <label>{{ __('Password') }}
                    <input type="password" name="password" autocomplete="current-password" required>
                </label>
                <label class="auth-check">
                    <input type="checkbox" name="remember" value="1">
                    {{ __('Remember me') }}
                </label>
                <button type="submit" class="btn btn-gold w-100">{{ __('Sign in') }} <span>↗</span></button>
            </form>

            <div class="auth-links">
                <a href="{{ route('password.request') }}">{{ __('Forgot your password?') }}</a>
                <a href="{{ route('register') }}">{{ __('Register for free') }}</a>
            </div>

            <p class="auth-switch">{{ __('Admin?') }} <a href="{{ route('admin.login') }}">{{ __('Sign in through the admin page') }}</a></p>
        </div>
    </div>
</section>
@endsection
