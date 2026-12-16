<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateMarketQuotesRequest;
use App\Models\MarketQuote;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;

class MarketQuoteController extends Controller
{
    public function edit(): View
    {
        $savedQuotes = MarketQuote::query()
            ->whereIn('symbol', ['CRDB', 'VODA'])
            ->get()
            ->keyBy('symbol');

        return view('admin.market-quotes', [
            'quotes' => collect([
                'CRDB' => 'CRDB Bank Shares',
                'VODA' => 'Vodacom Tanzania Shares',
            ])->map(fn (string $instrument, string $symbol): MarketQuote => $savedQuotes->get($symbol)
                ?? new MarketQuote([
                    'symbol' => $symbol,
                    'instrument' => $instrument,
                    'market_status' => 'unavailable',
                ])),
            'marketStatusLabels' => [
                'open' => __('Market is open'),
                'closed' => __('Market is closed'),
                'delayed' => __('Data is delayed'),
                'unavailable' => __('Unavailable'),
            ],
        ]);
    }

    public function update(UpdateMarketQuotesRequest $request): RedirectResponse
    {
        $submittedQuotes = $request->validated()['quotes'];
        $instruments = [
            'CRDB' => 'CRDB Bank Shares',
            'VODA' => 'Vodacom Tanzania Shares',
        ];

        foreach ($instruments as $symbol => $instrument) {
            $quote = $submittedQuotes[$symbol];
            $isUnavailable = $quote['market_status'] === 'unavailable';

            MarketQuote::updateOrCreate(
                ['symbol' => $symbol],
                [
                    'instrument' => $instrument,
                    'current_price' => $isUnavailable ? null : $quote['current_price'],
                    'price_change' => $isUnavailable ? null : $quote['price_change'],
                    'percent_change' => $isUnavailable ? null : $quote['percent_change'],
                    'market_status' => $quote['market_status'],
                    'source_name' => $isUnavailable ? null : $quote['source_name'],
                    'source_url' => $isUnavailable ? null : $quote['source_url'],
                    'quoted_at' => $isUnavailable ? null : $quote['quoted_at'],
                    'updated_by' => $request->user()->id,
                ],
            );
        }

        return redirect()
            ->route('admin.market-quotes.edit')
            ->with('status', __('DSE quotes saved.'));
    }
}
