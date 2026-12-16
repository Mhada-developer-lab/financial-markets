<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\MarketQuote;
use App\Models\StudentTestimonial;
use App\Models\TradeScreenshot;
use App\Models\User;
use Illuminate\Contracts\View\View;

class AdminDashboardController extends Controller
{
    public function __invoke(): View
    {
        $studentUsers = User::query()
            ->where('role', 'student')
            ->where('is_admin', false);
        $registrationStart = now()->startOfMonth()->subMonths(5);
        $registrationChart = collect(range(0, 5))
            ->map(function (int $offset) use ($registrationStart): array {
                $month = $registrationStart->copy()->addMonths($offset);

                return [
                    'label' => $month->format('M'),
                    'count' => User::query()
                        ->where('role', 'student')
                        ->where('is_admin', false)
                        ->whereBetween('created_at', [
                            $month->copy()->startOfMonth(),
                            $month->copy()->endOfMonth(),
                        ])
                        ->count(),
                ];
            });

        return view('admin.dashboard', [
            'studentCount' => (clone $studentUsers)->count(),
            'activeStudentCount' => (clone $studentUsers)->where('account_status', 'active')->count(),
            'suspendedStudentCount' => (clone $studentUsers)->where('account_status', 'blocked')->count(),
            'activeMembershipCount' => (clone $studentUsers)
                ->where('account_status', 'active')
                ->where('membership_type', 'premium')
                ->where(function ($query): void {
                    $query->whereNull('membership_expires_at')
                        ->orWhere('membership_expires_at', '>=', now());
                })
                ->count(),
            'courseCount' => Course::query()->count(),
            'freeCourseCount' => Course::query()->where('type', 'free')->count(),
            'premiumCourseCount' => Course::query()->where('type', 'premium')->count(),
            'publishedCourseCount' => Course::query()->published()->count(),
            'registrationChart' => $registrationChart,
            'maxRegistrationCount' => max(1, (int) $registrationChart->max('count')),
            'recentUsers' => (clone $studentUsers)
                ->latest('id')
                ->limit(5)
                ->get(['id', 'name', 'email', 'created_at', 'membership_type', 'account_status']),
            'recentCourses' => Course::query()
                ->latest('updated_at')
                ->limit(5)
                ->get(['id', 'title', 'type', 'updated_at', 'is_published']),
            'tradeScreenshotCount' => TradeScreenshot::query()->count(),
            'publishedTradeScreenshotCount' => TradeScreenshot::query()
                ->where('is_verified', true)
                ->where('is_published', true)
                ->count(),
            'testimonialCount' => StudentTestimonial::query()->count(),
            'publishedTestimonialCount' => StudentTestimonial::query()
                ->where('publication_consent', true)
                ->where('is_approved', true)
                ->where('is_published', true)
                ->count(),
            'marketQuoteCount' => MarketQuote::query()->count(),
            'recentTradeScreenshots' => TradeScreenshot::query()
                ->latest('updated_at')
                ->limit(4)
                ->get(['id', 'title', 'updated_at', 'is_published']),
            'recentTestimonials' => StudentTestimonial::query()
                ->latest('updated_at')
                ->limit(4)
                ->get(['id', 'student_name', 'updated_at', 'is_published']),
        ]);
    }
}
