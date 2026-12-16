@extends('layouts.admin')

@section('title', $course->exists ? __('Edit Course') : __('Add Course'))
@section('page-title', $course->exists ? __('Edit Course') : __('Add Course'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('COURSE MANAGEMENT') }}</span>
            <h1>{{ $course->exists ? __('Edit Course') : __('Add New Course') }}</h1>
            <p>{{ __('Enter the course details and select whether it is free or premium.') }}</p>
        </div>
    </div>

    <form
        method="POST"
        action="{{ $course->exists ? route('admin.courses.update', $course) : route('admin.courses.store') }}"
        enctype="multipart/form-data"
        class="admin-card admin-form admin-content-form"
    >
        @csrf
        @if ($course->exists)
            @method('PUT')
        @endif

        <div class="row g-3">
            <div class="col-md-8">
                <label for="title">{{ __('Course title') }}</label>
                <input id="title" name="title" type="text" maxlength="180" value="{{ old('title', $course->title) }}" required>
            </div>
            <div class="col-md-4">
                <label for="category">{{ __('Category') }}</label>
                <input id="category" name="category" type="text" maxlength="100" value="{{ old('category', $course->category) }}" placeholder="Forex" required>
            </div>
            <div class="col-12">
                <label for="description">{{ __('Course description') }}</label>
                <textarea id="description" name="description" rows="5" maxlength="10000" required>{{ old('description', $course->description) }}</textarea>
            </div>
            <div class="col-md-4">
                <label for="instructor_name">{{ __('Instructor name') }}</label>
                <input id="instructor_name" name="instructor_name" type="text" maxlength="150" value="{{ old('instructor_name', $course->instructor_name) }}" required>
            </div>
            <div class="col-md-4">
                <label for="level">{{ __('Course level') }}</label>
                <select id="level" name="level" required>
                    @foreach (['beginner' => 'Beginner', 'intermediate' => 'Intermediate', 'advanced' => 'Advanced'] as $value => $label)
                        <option value="{{ $value }}" @selected(old('level', $course->level) === $value)>{{ __($label) }}</option>
                    @endforeach
                </select>
            </div>
            <div class="col-md-4">
                <label for="type">{{ __('Course type') }}</label>
                <select id="type" name="type" required>
                    <option value="free" @selected(old('type', $course->type) === 'free')>{{ __('Free') }}</option>
                    <option value="premium" @selected(old('type', $course->type) === 'premium')>{{ __('Premium') }}</option>
                </select>
            </div>
            <div class="col-md-4">
                <label for="price">{{ __('Original price') }}</label>
                <input id="price" name="price" type="number" step="0.01" min="0" value="{{ old('price', $course->price ?? 0) }}" required>
            </div>
            <div class="col-md-4">
                <label for="discount_price">{{ __('Discount price (optional)') }}</label>
                <input id="discount_price" name="discount_price" type="number" step="0.01" min="0.01" value="{{ old('discount_price', $course->discount_price) }}">
            </div>
            <div class="col-md-4">
                <label for="currency">{{ __('Currency') }}</label>
                <select id="currency" name="currency" required>
                    <option value="TZS" @selected(old('currency', $course->currency) === 'TZS')>TZS</option>
                    <option value="USD" @selected(old('currency', $course->currency) === 'USD')>USD</option>
                </select>
            </div>
            <div class="col-md-4">
                <label for="duration_minutes">{{ __('Duration in minutes (optional)') }}</label>
                <input id="duration_minutes" name="duration_minutes" type="number" min="1" value="{{ old('duration_minutes', $course->duration_minutes) }}">
            </div>
            <div class="col-md-8">
                <label for="thumbnail">{{ __('Course thumbnail (JPG, PNG, or WebP, max 2 MB)') }}</label>
                <input id="thumbnail" name="thumbnail" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp">
                @if ($course->thumbnail_path)
                    <img class="admin-image-preview" src="{{ asset('storage/'.$course->thumbnail_path) }}" alt="{{ __('Course thumbnail') }}">
                @endif
            </div>
            <div class="col-md-6">
                <label for="learning_objectives">{{ __('Learning objectives (one per line)') }}</label>
                <textarea id="learning_objectives" name="learning_objectives" rows="4" maxlength="5000">{{ old('learning_objectives', $course->learning_objectives) }}</textarea>
            </div>
            <div class="col-md-6">
                <label for="requirements">{{ __('Course requirements') }}</label>
                <textarea id="requirements" name="requirements" rows="4" maxlength="5000">{{ old('requirements', $course->requirements) }}</textarea>
            </div>
        </div>

        <label class="admin-check">
            <input type="checkbox" name="is_published" value="1" @checked(old('is_published', $course->is_published))>
            <span>{{ __('Publish course') }}</span>
        </label>

        <div class="admin-form-actions">
            <button type="submit" class="btn btn-gold">{{ $course->exists ? __('Save changes') : __('Create course') }}</button>
            <a class="admin-back-link" href="{{ route('admin.courses') }}">{{ __('Cancel') }}</a>
        </div>
    </form>
@endsection
