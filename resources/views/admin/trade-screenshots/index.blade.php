@extends('layouts.admin')

@section('title', __('Winning Trades'))

@section('content')
    <div class="admin-page-heading">
        <div>
            <span class="eyebrow">{{ __('WINNING TRADES') }}</span>
            <h1>{{ __('Trade screenshots') }}</h1>
            <p>{{ __('Only verified and published records are shown to the public.') }}</p>
        </div>
        <a class="btn btn-gold" href="{{ route('admin.trade-screenshots.create') }}">{{ __('Upload screenshot') }} <span aria-hidden="true">↗</span></a>
    </div>

    <section class="admin-card admin-table-wrap">
        @if ($tradeScreenshots->isNotEmpty())
            <div class="table-responsive">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>{{ __('Instrument') }}</th>
                            <th>{{ __('Trade') }}</th>
                            <th>{{ __('Date') }}</th>
                            <th>{{ __('Verification') }}</th>
                            <th>{{ __('Status') }}</th>
                            <th><span class="visually-hidden">{{ __('Actions') }}</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($tradeScreenshots as $tradeScreenshot)
                            <tr>
                                <td><strong>{{ $tradeScreenshot->instrument }}</strong><small>{{ $tradeScreenshot->title }}</small></td>
                                <td>{{ $tradeScreenshot->result_summary }}</td>
                                <td>{{ $tradeScreenshot->trade_date->format('d M Y') }}</td>
                                <td>{{ $tradeScreenshot->is_verified ? __('Verified') : __('Not verified') }}</td>
                                <td>{{ $tradeScreenshot->is_published ? __('Published') : __('Draft') }}</td>
                                <td class="admin-table-actions">
                                    <a href="{{ route('admin.trade-screenshots.edit', $tradeScreenshot) }}">{{ __('Edit') }}</a>
                                    <form method="POST" action="{{ route('admin.trade-screenshots.destroy', $tradeScreenshot) }}">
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
            {{ $tradeScreenshots->links() }}
        @else
            <div class="admin-empty-state">
                <h2>{{ __('No screenshots have been uploaded yet.') }}</h2>
                <p>{{ __('Upload genuine records and verify the source before publishing.') }}</p>
            </div>
        @endif
    </section>
@endsection
