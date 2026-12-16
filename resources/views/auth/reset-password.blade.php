@extends('layouts.app')

@section('title', __('Set a new password').' | Makombe Platform')

@section('content')
<section class="auth-page">
    <div class="container">
        <div class="auth-card">
            <span class="eyebrow">{{ __('ACCOUNT RECOVERY') }}</span>
            <h1>{{ __('Set a new password') }}</h1>
            @if ($errors->any())
                <div class="auth-errors" role="alert">
                    @foreach ($errors->all() as $error)<div>{{ $error }}</div>@endforeach
                </div>
            @endif
            <form method="POST" action="{{ route('password.update') }}" class="auth-form">
                @csrf
                <input type="hidden" name="token" value="{{ $token }}">
                <label>{{ __('Email') }}
                    <input type="email" name="email" value="{{ old('email', $email) }}" autocomplete="email" required>
                </label>
                <label>{{ __('Password') }}
                    <input type="password" name="password" autocomplete="new-password" required>
                </label>
                <label>{{ __('Confirm password') }}
                    <input type="password" name="password_confirmation" autocomplete="new-password" required>
                </label>
                <button type="submit" class="btn btn-gold w-100">{{ __('Change password') }} <span>↗</span></button>
            </form>
        </div>
    </div>
</section>
@endsection
