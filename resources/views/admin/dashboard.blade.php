@extends('layouts.admin')

@section('title', __('Dashboard Overview'))
@section('page-title', __('Dashboard Overview'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('DAILY PLATFORM OPERATIONS') }}</span>
            <h1>{{ __('Welcome, :name', ['name' => auth()->user()->name]) }}</h1>
            <p>{{ __('An overview of users, courses, and platform activity.') }}</p>
        </div>
        <div class="admin-form-actions">
            <a class="btn btn-outline-gold" href="{{ route('admin.users') }}">{{ __('View All Users') }}</a>
            <a class="btn btn-gold" href="{{ route('admin.courses.create') }}">{{ __('Add New Course') }} <span aria-hidden="true">↗</span></a>
        </div>
    </div>

    <section class="platform-admin-stats platform-admin-overview-stats" aria-label="{{ __('Platform overview') }}">
        <article class="platform-admin-stat">
            <span>{{ __('TOTAL USERS') }}</span>
            <strong>{{ number_format($studentCount) }}</strong>
            <small>{{ __('Registered students') }}</small>
            <a href="{{ route('admin.users') }}">{{ __('View users') }} <span aria-hidden="true">↗</span></a>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('ACTIVE USERS') }}</span>
            <strong>{{ number_format($activeStudentCount) }}</strong>
            <small>{{ __('Active accounts') }}</small>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('SUSPENDED USERS') }}</span>
            <strong>{{ number_format($suspendedStudentCount) }}</strong>
            <small>{{ __('Suspended accounts') }}</small>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('TOTAL COURSES') }}</span>
            <strong>{{ number_format($courseCount) }}</strong>
            <small>{{ $freeCourseCount }} {{ __('free') }} · {{ $premiumCourseCount }} {{ __('premium') }}</small>
            <a href="{{ route('admin.courses') }}">{{ __('Manage courses') }} <span aria-hidden="true">↗</span></a>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('TOTAL ENROLLMENTS') }}</span>
            <strong class="platform-admin-unavailable">{{ __('Not tracked') }}</strong>
            <small>{{ __('Enrollment tracking is not available yet.') }}</small>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('TOTAL REVENUE') }}</span>
            <strong class="platform-admin-unavailable">{{ __('Not tracked') }}</strong>
            <small>{{ __('Payment records are not available yet.') }}</small>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('ACTIVE MEMBERSHIPS') }}</span>
            <strong>{{ number_format($activeMembershipCount) }}</strong>
            <small>{{ __('Active premium accounts that have not expired') }}</small>
            <a href="{{ route('admin.membership') }}">{{ __('Membership') }} <span aria-hidden="true">↗</span></a>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('PENDING PAYMENTS') }}</span>
            <strong class="platform-admin-unavailable">{{ __('Not tracked') }}</strong>
            <small>{{ __('Manual payment review is planned for a later phase.') }}</small>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('PUBLISHED SIGNALS') }}</span>
            <strong class="platform-admin-unavailable">{{ __('Not tracked') }}</strong>
            <small>{{ __('The signals module is not connected yet.') }}</small>
            <a href="{{ route('admin.forex-signals') }}">{{ __('Signals module') }} <span aria-hidden="true">↗</span></a>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('UPCOMING CLASSES') }}</span>
            <strong class="platform-admin-unavailable">{{ __('Not tracked') }}</strong>
            <small>{{ __('The live classes module is not connected yet.') }}</small>
        </article>
    </section>

    <section class="platform-admin-section" id="registration-chart">
        <div class="platform-admin-section-heading">
            <div>
                <span class="eyebrow">{{ __('USER REGISTRATIONS') }}</span>
                <h2>{{ __('Registrations by month') }}</h2>
            </div>
        </div>
        <article class="admin-card platform-admin-chart-card">
            <div class="platform-admin-chart" role="img" aria-label="{{ __('Student registrations over the past six months') }}">
                @foreach ($registrationChart as $month)
                    <div class="platform-admin-chart-column">
                        <span>{{ $month['count'] }}</span>
                        <div class="platform-admin-chart-track">
                            <span style="height: {{ max(8, (int) round(($month['count'] / $maxRegistrationCount) * 100)) }}%"></span>
                        </div>
                        <small>{{ $month['label'] }}</small>
                    </div>
                @endforeach
            </div>
        </article>
    </section>

    <section class="platform-admin-section">
        <div class="platform-admin-section-heading">
            <div>
                <span class="eyebrow">{{ __('RECENT REGISTRATIONS') }}</span>
                <h2>{{ __('Recent users') }}</h2>
            </div>
            <a class="admin-back-link" href="{{ route('admin.users') }}">{{ __('View All Users') }} ↗</a>
        </div>
        <article class="admin-card admin-table-wrap">
            @if ($recentUsers->isNotEmpty())
                <div class="table-responsive">
                    <table class="admin-table">
                        <thead>
                            <tr><th>{{ __('User') }}</th><th>{{ __('Email') }}</th><th>{{ __('Registered') }}</th><th>{{ __('Membership') }}</th><th>{{ __('Status') }}</th></tr>
                        </thead>
                        <tbody>
                            @foreach ($recentUsers as $student)
                                <tr>
                                    <td><a href="{{ route('admin.users.show', $student) }}">{{ $student->name }}</a></td>
                                    <td>{{ $student->email }}</td>
                                    <td>{{ $student->created_at?->format('d M Y') ?? '—' }}</td>
                                    <td>{{ __($student->membership_type) }}</td>
                                    <td>{{ $student->account_status === 'active' ? __('Active') : __('Suspended') }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @else
                <div class="admin-empty-state"><p>{{ __('No students have registered yet.') }}</p></div>
            @endif
        </article>
    </section>

    <section class="platform-admin-section">
        <div class="platform-admin-section-heading">
            <div>
                <span class="eyebrow">{{ __('SYSTEM ACTIVITY') }}</span>
                <h2>{{ __('Recently updated content') }}</h2>
            </div>
        </div>
        <div class="platform-admin-activity-grid">
            <article class="admin-card platform-admin-activity-card">
                <h3>{{ __('Courses') }}</h3>
                @forelse ($recentCourses as $course)
                    <div class="platform-admin-activity-row">
                        <div><strong>{{ $course->title }}</strong><small>{{ $course->is_published ? __('Published') : __('Draft') }} · {{ __($course->type) }}</small></div>
                        <time datetime="{{ $course->updated_at->toAtomString() }}">{{ $course->updated_at->format('d M, H:i') }}</time>
                    </div>
                @empty
                    <p class="platform-admin-empty">{{ __('No courses have been added yet.') }}</p>
                @endforelse
            </article>
            <article class="admin-card platform-admin-activity-card">
                <h3>{{ __('Winning Trades') }}</h3>
                @forelse ($recentTradeScreenshots as $tradeScreenshot)
                    <div class="platform-admin-activity-row">
                        <div><strong>{{ $tradeScreenshot->title }}</strong><small>{{ $tradeScreenshot->is_published ? __('Published') : __('Draft') }}</small></div>
                        <time datetime="{{ $tradeScreenshot->updated_at->toAtomString() }}">{{ $tradeScreenshot->updated_at->format('d M, H:i') }}</time>
                    </div>
                @empty
                    <p class="platform-admin-empty">{{ __('No trade screenshots have been saved yet.') }}</p>
                @endforelse
            </article>
            <article class="admin-card platform-admin-activity-card">
                <h3>{{ __('Testimonials') }}</h3>
                @forelse ($recentTestimonials as $testimonial)
                    <div class="platform-admin-activity-row">
                        <div><strong>{{ $testimonial->student_name }}</strong><small>{{ $testimonial->is_published ? __('Published') : __('Draft') }}</small></div>
                        <time datetime="{{ $testimonial->updated_at->toAtomString() }}">{{ $testimonial->updated_at->format('d M, H:i') }}</time>
                    </div>
                @empty
                    <p class="platform-admin-empty">{{ __('No testimonials have been saved yet.') }}</p>
                @endforelse
            </article>
        </div>
    </section>

    <section class="platform-admin-section">
        <div class="platform-admin-section-heading">
            <div>
                <span class="eyebrow">{{ __('QUICK ACTIONS') }}</span>
                <h2>{{ __('Quick actions') }}</h2>
            </div>
        </div>
        <div class="platform-admin-shortcuts">
            <a href="{{ route('admin.users') }}">{{ __('View All Users') }} <span aria-hidden="true">↗</span></a>
            <a href="{{ route('admin.users.create') }}">{{ __('Add New User') }} <span aria-hidden="true">↗</span></a>
            <a href="{{ route('admin.courses.create') }}">{{ __('Add New Course') }} <span aria-hidden="true">↗</span></a>
            <a href="{{ route('admin.users.export') }}">{{ __('Export Users CSV') }} <span aria-hidden="true">↗</span></a>
            <a href="#registration-chart">{{ __('View Reports') }} <span aria-hidden="true">↗</span></a>
            <a href="{{ route('admin.forex-signals') }}">{{ __('Publish Signal · next phase') }} <span aria-hidden="true">↗</span></a>
        </div>
    </section>

    <section class="platform-admin-section">
        <div class="platform-admin-activity-grid">
            <article class="admin-card platform-admin-activity-card">
                <h3>{{ __('Recent Payments') }}</h3>
                <p class="platform-admin-empty">{{ __('Payment records are not connected, so revenue will not be shown until the payment module is ready.') }}</p>
            </article>
            <article class="admin-card platform-admin-activity-card">
                <h3>{{ __('Notifications') }}</h3>
                <p class="platform-admin-empty">{{ __('No notification records have been saved yet.') }}</p>
                <a class="platform-admin-inline-link" href="{{ route('admin.notifications') }}">{{ __('Notifications module') }} ↗</a>
            </article>
        </div>
    </section>
@endsection
