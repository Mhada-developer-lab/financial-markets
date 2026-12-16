@extends('layouts.admin')

@section('title', __('User Management'))
@section('page-title', __('User Management'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('PLATFORM MANAGEMENT') }}</span>
            <h1>{{ __('User Management') }}</h1>
            <p>{{ __('Search, filter, and manage student accounts.') }}</p>
        </div>
        <div class="admin-form-actions">
            <a class="btn btn-outline-gold" href="{{ route('admin.users.export', request()->query()) }}">{{ __('Export CSV') }}</a>
            <a class="btn btn-gold" href="{{ route('admin.users.create') }}">{{ __('Add New User') }} <span aria-hidden="true">↗</span></a>
        </div>
    </div>

    <section class="platform-admin-stats platform-admin-module-stats">
        <article class="platform-admin-stat">
            <span>{{ __('TOTAL STUDENT USERS') }}</span>
            <strong>{{ number_format($studentCount) }}</strong>
            <small>{{ __('Student accounts that have not been deleted') }}</small>
        </article>
    </section>

    <form method="GET" action="{{ route('admin.users') }}" class="admin-card admin-filters">
        <label>
            {{ __('Search name or email') }}
            <input type="search" name="search" value="{{ $filters['search'] ?? '' }}" placeholder="{{ __('Name or email') }}">
        </label>
        <label>
            {{ __('Membership') }}
            <select name="membership">
                <option value="">{{ __('All memberships') }}</option>
                <option value="free" @selected(($filters['membership'] ?? '') === 'free')>{{ __('Free') }}</option>
                <option value="premium" @selected(($filters['membership'] ?? '') === 'premium')>{{ __('Premium') }}</option>
            </select>
        </label>
        <label>
            {{ __('Account status') }}
            <select name="status">
                <option value="">{{ __('All statuses') }}</option>
                <option value="active" @selected(($filters['status'] ?? '') === 'active')>{{ __('Active') }}</option>
                <option value="blocked" @selected(($filters['status'] ?? '') === 'blocked')>{{ __('Suspended') }}</option>
            </select>
        </label>
        <label>
            {{ __('Registered from') }}
            <input type="date" name="registered_from" value="{{ $filters['registered_from'] ?? '' }}">
        </label>
        <label>
            {{ __('Registered to') }}
            <input type="date" name="registered_to" value="{{ $filters['registered_to'] ?? '' }}">
        </label>
        <div class="admin-filter-actions">
            <button type="submit" class="btn btn-gold">{{ __('Apply filters') }}</button>
            <a class="admin-back-link" href="{{ route('admin.users') }}">{{ __('Clear') }}</a>
        </div>
    </form>

    <section class="admin-card admin-table-wrap">
        @if ($users->isNotEmpty())
            <div class="table-responsive">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>{{ __('User ID') }}</th>
                            <th>{{ __('Full Name') }}</th>
                            <th>{{ __('Email') }}</th>
                            <th>{{ __('Phone') }}</th>
                            <th>{{ __('Registration Date') }}</th>
                            <th>{{ __('Membership') }}</th>
                            <th>{{ __('Status') }}</th>
                            <th><span class="visually-hidden">{{ __('Actions') }}</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($users as $student)
                            <tr>
                                <td>#{{ $student->id }}</td>
                                <td><strong>{{ $student->name }}</strong></td>
                                <td>{{ $student->email }}</td>
                                <td>{{ $student->phone ?: '—' }}</td>
                                <td>{{ $student->created_at?->format('d M Y') ?? '—' }}</td>
                                <td>{{ __($student->membership_type) }}</td>
                                <td>{{ $student->account_status === 'active' ? __('Active') : __('Suspended') }}</td>
                                <td class="admin-table-actions">
                                    <a href="{{ route('admin.users.show', $student) }}">{{ __('View') }}</a>
                                    <a href="{{ route('admin.users.edit', $student) }}">{{ __('Edit') }}</a>
                                    <form method="POST" action="{{ route($student->account_status === 'active' ? 'admin.users.suspend' : 'admin.users.activate', $student) }}">
                                        @csrf
                                        @method('PATCH')
                                        <button type="submit">{{ $student->account_status === 'active' ? __('Suspend') : __('Activate') }}</button>
                                    </form>
                                    <form method="POST" action="{{ route('admin.users.destroy', $student) }}" onsubmit="return confirm(@js(__('Remove this account from the list? Its data will be retained safely.')));">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit">{{ __('Delete') }}</button>
                                    </form>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
            {{ $users->links() }}
        @else
            <div class="admin-empty-state">
                <h2>{{ __('No users match these filters.') }}</h2>
                <p>{{ __('Change your search or add a new account.') }}</p>
            </div>
        @endif
    </section>
@endsection
