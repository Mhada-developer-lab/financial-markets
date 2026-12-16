@extends('layouts.admin')

@section('title', __('Testimonials'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('OUR STUDENTS') }}</span>
            <h1>{{ __('Student testimonials') }}</h1>
            <p>{{ __('Publish student feedback after confirming consent.') }}</p>
        </div>
        <a class="btn btn-gold" href="{{ route('admin.testimonials.create') }}">{{ __('Add testimonial') }} <span aria-hidden="true">↗</span></a>
    </div>

    <section class="admin-card admin-table-wrap">
        @if ($testimonials->isNotEmpty())
            <div class="table-responsive">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>{{ __('Student') }}</th>
                            <th>{{ __('Course') }}</th>
                            <th>{{ __('Feedback') }}</th>
                            <th>{{ __('Consent') }}</th>
                            <th>{{ __('Status') }}</th>
                            <th><span class="visually-hidden">{{ __('Actions') }}</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($testimonials as $testimonial)
                            <tr>
                                <td><strong>{{ $testimonial->student_name }}</strong></td>
                                <td>{{ $testimonial->course_name }}</td>
                                <td>{{ \Illuminate\Support\Str::limit($testimonial->feedback, 100) }}</td>
                                <td>{{ $testimonial->publication_consent ? __('Verified') : __('Pending') }}</td>
                                <td>{{ $testimonial->is_published ? __('Published') : __('Draft') }}</td>
                                <td class="admin-table-actions">
                                    <a href="{{ route('admin.testimonials.edit', $testimonial) }}">{{ __('Edit') }}</a>
                                    <form method="POST" action="{{ route('admin.testimonials.destroy', $testimonial) }}">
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
            {{ $testimonials->links() }}
        @else
            <div class="admin-empty-state">
                <h2>{{ __('No testimonials have been added yet.') }}</h2>
                <p>{{ __('Add genuine feedback only after receiving the student’s consent.') }}</p>
            </div>
        @endif
    </section>
@endsection
