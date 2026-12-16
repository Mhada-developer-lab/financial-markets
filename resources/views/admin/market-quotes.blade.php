@extends('layouts.admin')

@section('title', __('DSE Market Quotes'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('VERIFIED SOURCES ONLY') }}</span>
            <h1>{{ __('DSE Market Quotes') }}</h1>
            <p>{{ __('Enter the price, movement, market status, and timestamp shown by your source.') }}</p>
        </div>
    </div>

    <form method="POST" action="{{ route('admin.market-quotes.update') }}" class="admin-form">
        @csrf
        @method('PUT')

        <div class="row g-4">
            @foreach ($quotes as $symbol => $quote)
                <div class="col-lg-6">
                    <section class="admin-card quote-settings-card">
                        <div class="admin-card-heading">
                            <div>
                                <span class="eyebrow">{{ $symbol }} · DSE</span>
                                <h2>{{ $quote->instrument }}</h2>
                            </div>
                            <span class="quote-status-badge">{{ $marketStatusLabels[$quote->market_status] ?? __('Unavailable') }}</span>
                        </div>

                        <label for="{{ $symbol }}-status">{{ __('Market status') }}</label>
                        <select id="{{ $symbol }}-status" name="quotes[{{ $symbol }}][market_status]" required>
                            @foreach ($marketStatusLabels as $status => $label)
                                <option value="{{ $status }}" @selected(old('quotes.'.$symbol.'.market_status', $quote->market_status) === $status)>
                                    {{ $label }}
                                </option>
                            @endforeach
                        </select>

                        <div class="row g-3">
                            <div class="col-sm-6">
                                <label for="{{ $symbol }}-price">{{ __('Current price (TZS)') }}</label>
                                <input id="{{ $symbol }}-price" name="quotes[{{ $symbol }}][current_price]" type="number" step="0.0001" min="0" value="{{ old('quotes.'.$symbol.'.current_price', $quote->current_price) }}">
                            </div>
                            <div class="col-sm-6">
                                <label for="{{ $symbol }}-change">{{ __('Price change') }}</label>
                                <input id="{{ $symbol }}-change" name="quotes[{{ $symbol }}][price_change]" type="number" step="0.0001" value="{{ old('quotes.'.$symbol.'.price_change', $quote->price_change) }}">
                            </div>
                            <div class="col-sm-6">
                                <label for="{{ $symbol }}-percent">{{ __('Change (%)') }}</label>
                                <input id="{{ $symbol }}-percent" name="quotes[{{ $symbol }}][percent_change]" type="number" step="0.0001" value="{{ old('quotes.'.$symbol.'.percent_change', $quote->percent_change) }}">
                            </div>
                            <div class="col-sm-6">
                                <label for="{{ $symbol }}-quoted-at">{{ __('Source timestamp') }}</label>
                                <input id="{{ $symbol }}-quoted-at" name="quotes[{{ $symbol }}][quoted_at]" type="datetime-local" value="{{ old('quotes.'.$symbol.'.quoted_at', $quote->quoted_at?->format('Y-m-d\TH:i')) }}">
                            </div>
                        </div>

                        <label for="{{ $symbol }}-source">{{ __('Verified source name') }}</label>
                        <input id="{{ $symbol }}-source" name="quotes[{{ $symbol }}][source_name]" type="text" maxlength="120" value="{{ old('quotes.'.$symbol.'.source_name', $quote->source_name) }}">

                        <label for="{{ $symbol }}-url">{{ __('Source link') }}</label>
                        <input id="{{ $symbol }}-url" name="quotes[{{ $symbol }}][source_url]" type="url" maxlength="2048" value="{{ old('quotes.'.$symbol.'.source_url', $quote->source_url) }}">

                        <p class="admin-help">
                            {{ __('If the status is not “Unavailable”, price, changes, source, and quote time are required.') }}
                        </p>
                    </section>
                </div>
            @endforeach
        </div>

        <div class="admin-form-actions">
            <button type="submit" class="btn btn-gold">{{ __('Save quotes') }}</button>
        </div>
    </form>
@endsection
