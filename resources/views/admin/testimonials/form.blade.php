@extends('layouts.admin')

@section('title', $testimonial->exists ? __('Edit Testimonial') : __('Add Testimonial'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('STUDENT CONSENT') }}</span>
            <h1>{{ $testimonial->exists ? __('Edit testimonial') : __('Add testimonial') }}</h1>
            <p>{{ __('Names, feedback, and photos are made public only after the student gives consent.') }}</p>
        </div>
    </div>

    <form
        method="POST"
        action="{{ $testimonial->exists ? route('admin.testimonials.update', $testimonial) : route('admin.testimonials.store') }}"
        enctype="multipart/form-data"
        class="admin-card admin-form admin-content-form"
    >
        @csrf
        @if ($testimonial->exists)
            @method('PUT')
        @endif

        <div class="row g-3">
            <div class="col-md-6">
                <label for="student_name">{{ __('Student name') }}</label>
                <input id="student_name" name="student_name" type="text" maxlength="120" value="{{ old('student_name', $testimonial->student_name) }}" required>
            </div>
            <div class="col-md-6">
                <label for="course_name">{{ __('Course or training attended') }}</label>
                <input id="course_name" name="course_name" type="text" maxlength="160" value="{{ old('course_name', $testimonial->course_name) }}" required>
            </div>
            <div class="col-12">
                <label for="feedback">{{ __('Student feedback') }}</label>
                <textarea id="feedback" name="feedback" rows="5" maxlength="2000" required>{{ old('feedback', $testimonial->feedback) }}</textarea>
            </div>
            <div class="col-md-6">
                <label for="rating">{{ __('Rating (optional)') }}</label>
                <select id="rating" name="rating">
                    <option value="">{{ __('No rating') }}</option>
                    @for ($rating = 1; $rating <= 5; $rating++)
                        <option value="{{ $rating }}" @selected((string) old('rating', $testimonial->rating) === (string) $rating)>{{ $rating }} / 5</option>
                    @endfor
                </select>
            </div>
            <div class="col-md-6">
                <label for="photo">{{ __('Student photo (JPG, PNG, or WebP, up to 2 MB; optional)') }}</label>
                <input id="photo" name="photo" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp">
                @if ($testimonial->photo_path)
                    <img class="admin-image-preview testimonial-admin-preview" src="{{ asset('storage/'.$testimonial->photo_path) }}" alt="{{ __('Current student photo') }}">
                    <label class="admin-check">
                        <input type="checkbox" name="remove_photo" value="1">
                        <span>{{ __('Remove current photo') }}</span>
                    </label>
                @endif
            </div>
        </div>

        <label class="admin-check">
            <input type="checkbox" name="publication_consent" value="1" required>
            <span>{{ __('I confirm that the feedback is genuine and the student has consented to publication; photo permission is confirmed if a photo was provided.') }}</span>
        </label>

        <label class="admin-check">
            <input type="checkbox" name="is_published" value="1" @checked(old('is_published', $testimonial->is_published))>
            <span>{{ __('Publish on the homepage.') }}</span>
        </label>

        <div class="admin-form-actions">
            <button type="submit" class="btn btn-gold">{{ __('Save testimonial') }}</button>
            <a class="admin-back-link" href="{{ route('admin.testimonials.index') }}">{{ __('Cancel') }}</a>
        </div>
    </form>
@endsection
