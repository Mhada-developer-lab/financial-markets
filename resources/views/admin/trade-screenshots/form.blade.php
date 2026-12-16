@extends('layouts.admin')

@section('title', $tradeScreenshot->exists ? __('Edit Trade') : __('Upload Trade'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('TRADE EVIDENCE') }}</span>
            <h1>{{ $tradeScreenshot->exists ? __('Edit trade screenshot') : __('Upload trade screenshot') }}</h1>
            <p>{{ __('The source must be verified before a screenshot can be published.') }}</p>
        </div>
    </div>

    <form
        method="POST"
        action="{{ $tradeScreenshot->exists ? route('admin.trade-screenshots.update', $tradeScreenshot) : route('admin.trade-screenshots.store') }}"
        enctype="multipart/form-data"
        class="admin-card admin-form admin-content-form"
    >
        @csrf
        @if ($tradeScreenshot->exists)
            @method('PUT')
        @endif

        <div class="row g-3">
            <div class="col-md-8">
                <label for="title">{{ __('Trade title') }}</label>
                <input id="title" name="title" type="text" maxlength="160" value="{{ old('title', $tradeScreenshot->title) }}" required>
            </div>
            <div class="col-md-4">
                <label for="instrument">{{ __('Instrument') }}</label>
                <input id="instrument" name="instrument" type="text" maxlength="80" placeholder="{{ __('Example: EUR/USD') }}" value="{{ old('instrument', $tradeScreenshot->instrument) }}" required>
            </div>
            <div class="col-md-4">
                <label for="trade_date">{{ __('Trade date') }}</label>
                <input id="trade_date" name="trade_date" type="date" max="{{ now()->toDateString() }}" value="{{ old('trade_date', $tradeScreenshot->trade_date?->toDateString()) }}" required>
            </div>
            <div class="col-12">
                <label for="result_summary">{{ __('Historical result') }}</label>
                <textarea id="result_summary" name="result_summary" rows="2" maxlength="1000" required>{{ old('result_summary', $tradeScreenshot->result_summary) }}</textarea>
            </div>
            <div class="col-12">
                <label for="analysis">{{ __('Analysis details') }}</label>
                <textarea id="analysis" name="analysis" rows="4" maxlength="3000" required>{{ old('analysis', $tradeScreenshot->analysis) }}</textarea>
            </div>
            <div class="col-12">
                <label for="verification_reference">{{ __('Internal verification reference') }}</label>
                <textarea id="verification_reference" name="verification_reference" rows="2" maxlength="2000" required>{{ old('verification_reference', $tradeScreenshot->verification_reference) }}</textarea>
                <small class="admin-help">{{ __('This will not be published. Enter a reviewable statement reference or original source.') }}</small>
            </div>
            <div class="col-12">
                <label for="image">{{ __('Screenshot (JPG, PNG, or WebP, up to 5 MB)') }}{{ $tradeScreenshot->exists ? '' : ' — '.__('required') }}</label>
                <input id="image" name="image" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" {{ $tradeScreenshot->exists ? '' : 'required' }}>
                @if ($tradeScreenshot->image_path)
                    <img class="admin-image-preview" src="{{ asset('storage/'.$tradeScreenshot->image_path) }}" alt="{{ __('Current screenshot') }}">
                @endif
            </div>
        </div>

        <label class="admin-check">
            <input type="checkbox" name="verification_confirmed" value="1" required>
            <span>{{ __('I confirm that the screenshot and results are genuine and the source can be reviewed.') }}</span>
        </label>

        <label class="admin-check">
            <input type="checkbox" name="is_published" value="1" @checked(old('is_published', $tradeScreenshot->is_published))>
            <span>{{ __('Publish on the homepage after verification.') }}</span>
        </label>

        <div class="admin-form-actions">
            <button type="submit" class="btn btn-gold">{{ __('Save screenshot') }}</button>
            <a class="admin-back-link" href="{{ route('admin.trade-screenshots.index') }}">{{ __('Cancel') }}</a>
        </div>
    </form>
@endsection
