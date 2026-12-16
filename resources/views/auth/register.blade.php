@extends('layouts.app')

@section('title', __('Register').' | Makombe Platform')

@section('content')
<section class="auth-page">
    <div class="container">
        <div class="auth-card">
            <span class="eyebrow">{{ __('START LEARNING') }}</span>
            <h1>{{ __('Register for free') }}</h1>
            <p>{{ __('Create your student account and start learning about Forex and the stock market.') }}</p>

            @if ($errors->any())
                <div class="auth-errors" role="alert">
                    @foreach ($errors->all() as $error)<div>{{ $error }}</div>@endforeach
                </div>
            @endif

            <form method="POST" action="{{ route('register.store') }}" class="auth-form">
                @csrf
                <label>{{ __('Full name') }}
                    <input type="text" name="name" value="{{ old('name') }}" autocomplete="name" required>
                </label>
                <label>{{ __('Phone number') }}
                    <input type="tel" name="phone" value="{{ old('phone') }}" autocomplete="tel" required>
                </label>
                <label>{{ __('Email') }}
                    <input type="email" name="email" value="{{ old('email') }}" autocomplete="email" required>
                </label>
                <label>{{ __('Password') }}
                    <input type="password" name="password" autocomplete="new-password" required>
                </label>
                <label>{{ __('Confirm password') }}
                    <input type="password" name="password_confirmation" autocomplete="new-password" required>
                </label>
                <button type="submit" class="btn btn-gold w-100">{{ __('Register for free') }} <span>↗</span></button>
            </form>

            <p class="auth-switch">{{ __('Already have an account?') }} <a href="{{ route('login') }}">{{ __('Sign in') }}</a></p>
        </div>
    </div>
</section>
@endsection
