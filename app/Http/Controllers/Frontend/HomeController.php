<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\MarketQuote;
use App\Models\StudentTestimonial;
use App\Models\TradeScreenshot;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function __invoke(Request $request): View|RedirectResponse
    {
        $user = $request->user();

        if ($user !== null) {
            return redirect()->route($user->is_admin ? 'admin.dashboard' : 'student.dashboard');
        }

        return view('frontend.home', [
            'marketQuotes' => MarketQuote::query()
                ->whereIn('symbol', ['CRDB', 'VODA'])
                ->get()
                ->keyBy('symbol'),
            'marketStatusLabels' => [
                'open' => __('Market is open'),
                'closed' => __('Market is closed'),
                'delayed' => __('Data is delayed'),
                'unavailable' => __('Unavailable'),
            ],
            'tradeScreenshots' => TradeScreenshot::query()
                ->where('is_verified', true)
                ->where('is_published', true)
                ->orderByDesc('trade_date')
                ->orderByDesc('id')
                ->limit(4)
                ->get(),
            'testimonials' => StudentTestimonial::query()
                ->where('publication_consent', true)
                ->where('is_approved', true)
                ->where('is_published', true)
                ->latest('approved_at')
                ->limit(6)
                ->get(),
        ]);
    }
}
