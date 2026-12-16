@extends('layouts.admin')

@section('title', __('CEO Users'))

@section('content')
<div class="admin-page-heading">
    <div>
        <span class="eyebrow">{{ __('CEO MANAGEMENT') }}</span>
        <h1>{{ __('Registered CEOs') }}</h1>
    </div>
    <a class="btn btn-gold" href="{{ route('admin.ceo-users.create') }}">{{ __('Register CEO') }} <span>↗</span></a>
</div>

<div class="admin-table-wrap">
    <table class="admin-table">
        <thead>
            <tr>
                <th>{{ __('Name') }}</th>
                <th>{{ __('Username') }}</th>
                <th>{{ __('Email') }}</th>
                <th>{{ __('Status') }}</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($ceoUsers as $ceo)
                <tr>
                    <td>{{ $ceo->name }}</td>
                    <td>{{ $ceo->username }}</td>
                    <td>{{ $ceo->email }}</td>
                    <td>{{ __($ceo->account_status) }}</td>
                </tr>
            @empty
                <tr><td colspan="4">{{ __('No other CEOs are registered.') }}</td></tr>
            @endforelse
        </tbody>
    </table>
</div>
@endsection
