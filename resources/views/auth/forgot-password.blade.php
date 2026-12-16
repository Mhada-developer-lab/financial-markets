@extends('layouts.app')

@section('title', __('Forgot password').' | Makombe Platform')

@section('content')
<section class="auth-page">
    <div class="container">
        <div class="auth-card">
            <span class="eyebrow">{{ __('ACCOUNT RECOVERY') }}</span>
            <h1>{{ __('Reset password') }}</h1>
            @if (session('status'))
                <div class="auth-status" role="status">{{ session('status') }}</div>
            @endif
            @if ($errors->any())
                <div class="auth-errors" role="alert">
                    @foreach ($errors->all() as $error)<div>{{ $error }}</div>@endforeach
                </div>
            @endif
            <form method="POST" action="{{ route('password.email') }}" class="auth-form">
                @csrf
                <label>{{ __('Email') }}
                    <input type="email" name="email" value="{{ old('email') }}" autocomplete="email" required>
                </label>
                <button type="submit" class="btn btn-gold w-100">{{ __('Send reset link') }} <span>↗</span></button>
            </form>
            <p class="auth-switch"><a href="{{ route('login') }}">{{ __('Back to sign in') }}</a></p>
        </div>
    </div>
</section>
@endsection
