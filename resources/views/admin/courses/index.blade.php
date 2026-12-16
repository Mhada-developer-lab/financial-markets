@extends('layouts.admin')

@php($coursePageTitle = match ($courseType) {
    'free' => __('Free Courses'),
    'premium' => __('Premium Courses'),
    default => __('Course Management'),
})

@section('title', $coursePageTitle)
@section('page-title', $coursePageTitle)

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('LEARNING MANAGEMENT') }}</span>
            <h1>{{ $coursePageTitle }}</h1>
            <p>{{ __('Manage free and premium courses in one place.') }}</p>
        </div>
        <a class="btn btn-gold" href="{{ route('admin.courses.create', $courseType ? ['type' => $courseType] : []) }}">{{ __('Add New Course') }} <span aria-hidden="true">↗</span></a>
    </div>

    <section class="platform-admin-stats platform-admin-course-stats">
        <article class="platform-admin-stat">
            <span>{{ __('TOTAL COURSES') }}</span>
            <strong>{{ number_format($courseCount) }}</strong>
            <small>{{ __('All courses that have not been deleted') }}</small>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('FREE COURSES') }}</span>
            <strong>{{ number_format($freeCourseCount) }}</strong>
            <small>{{ __('Free courses') }}</small>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('PREMIUM COURSES') }}</span>
            <strong>{{ number_format($premiumCourseCount) }}</strong>
            <small>{{ __('Paid courses') }}</small>
        </article>
        <article class="platform-admin-stat">
            <span>{{ __('PUBLISHED') }}</span>
            <strong>{{ number_format($publishedCourseCount) }}</strong>
            <small>{{ __('Courses visible on the platform') }}</small>
        </article>
    </section>

    <nav class="platform-admin-tabs" aria-label="{{ __('Course categories') }}">
        <a href="{{ route('admin.courses') }}" @class(['active' => $courseType === null])>{{ __('All Courses') }}</a>
        <a href="{{ route('admin.free-courses') }}" @class(['active' => $courseType === 'free'])>{{ __('Free Courses') }}</a>
        <a href="{{ route('admin.premium-courses') }}" @class(['active' => $courseType === 'premium'])>{{ __('Premium Courses') }}</a>
    </nav>

    <form method="GET" action="{{ $courseType === 'free' ? route('admin.free-courses') : ($courseType === 'premium' ? route('admin.premium-courses') : route('admin.courses')) }}" class="admin-card admin-filters">
        <label>
            {{ __('Search') }}
            <input type="search" name="search" value="{{ $filters['search'] ?? '' }}" placeholder="{{ __('Title, category, or instructor') }}">
        </label>
        @unless ($courseType)
            <label>
                {{ __('Course type') }}
                <select name="type">
                    <option value="">{{ __('All types') }}</option>
                    <option value="free" @selected(($filters['type'] ?? '') === 'free')>{{ __('Free') }}</option>
                    <option value="premium" @selected(($filters['type'] ?? '') === 'premium')>{{ __('Premium') }}</option>
                </select>
            </label>
        @endunless
        <label>
            {{ __('Publication') }}
            <select name="status">
                <option value="">{{ __('All statuses') }}</option>
                <option value="published" @selected(($filters['status'] ?? '') === 'published')>{{ __('Published') }}</option>
                <option value="draft" @selected(($filters['status'] ?? '') === 'draft')>{{ __('Draft') }}</option>
            </select>
        </label>
        <div class="admin-filter-actions">
            <button type="submit" class="btn btn-gold">{{ __('Apply filters') }}</button>
            <a class="admin-back-link" href="{{ $courseType === 'free' ? route('admin.free-courses') : ($courseType === 'premium' ? route('admin.premium-courses') : route('admin.courses')) }}">{{ __('Clear') }}</a>
        </div>
    </form>

    <section class="admin-card admin-table-wrap">
        @if ($courses->isNotEmpty())
            <div class="table-responsive">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>{{ __('Course') }}</th>
                            <th>{{ __('Category') }}</th>
                            <th>{{ __('Level') }}</th>
                            <th>{{ __('Type') }}</th>
                            <th>{{ __('Price') }}</th>
                            <th>{{ __('Students') }}</th>
                            <th>{{ __('Status') }}</th>
                            <th><span class="visually-hidden">{{ __('Actions') }}</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($courses as $course)
                            <tr>
                                <td>
                                    <strong>{{ $course->title }}</strong>
                                    <small>{{ $course->instructor_name }}</small>
                                </td>
                                <td>{{ $course->category }}</td>
                                <td>{{ __($course->level) }}</td>
                                <td>{{ __($course->type) }}</td>
                                <td>{{ $course->type === 'free' ? __('Free') : $course->currency.' '.number_format((float) ($course->discount_price ?? $course->price), 2) }}</td>
                                <td>{{ __('Not tracked') }}</td>
                                <td>{{ $course->is_published ? __('Published') : __('Draft') }}</td>
                                <td class="admin-table-actions">
                                    <a href="{{ route('admin.courses.edit', $course) }}">{{ __('Edit') }}</a>
                                    <form method="POST" action="{{ route('admin.courses.destroy', $course) }}" onsubmit="return confirm(this.dataset.confirm)" data-confirm="{{ __('Remove this course from the list? Its data will be retained safely.') }}">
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
            {{ $courses->links() }}
        @else
            <div class="admin-empty-state">
                <h2>{{ __('No courses match these filters.') }}</h2>
                <p>{{ __('Add a course or change your search.') }}</p>
            </div>
        @endif
    </section>
@endsection
