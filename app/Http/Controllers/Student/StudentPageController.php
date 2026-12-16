<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Contracts\View\View;
use Illuminate\Http\Request;

class StudentPageController extends Controller
{
    private const PAGES = [
        'my-courses' => [
            'title' => 'My Courses',
            'description' => 'Kozi ulizojiunga nazo na hatua ulipofikia.',
            'category' => 'LEARNING',
            'metric_label' => 'ENROLLED COURSES',
            'metric_value' => '0',
            'metric_hint' => 'Kozi zako zote',
            'panel_title' => 'Kozi ulizojiunga nazo',
            'empty_title' => 'Bado hujajiunga na kozi',
            'empty_message' => 'Kozi utakazojiunga nazo zitaonekana hapa pamoja na maendeleo ya kila kozi.',
        ],
        'free-courses' => [
            'title' => 'Free Courses',
            'description' => 'Gundua mafunzo ya bure yanayopatikana kwenye platform.',
            'category' => 'LEARNING',
            'metric_label' => 'FREE COURSES',
            'metric_value' => '0',
            'metric_hint' => 'Kozi za bure zinazopatikana',
            'panel_title' => 'Kozi za bure',
            'empty_title' => 'Hakuna kozi za bure zilizowekwa',
            'empty_message' => 'Kozi za bure zitaonekana hapa baada ya kuwekwa kwenye mfumo.',
        ],
        'premium-courses' => [
            'title' => 'Premium Courses',
            'description' => 'Kozi za premium, maelezo yake na hali ya upatikanaji.',
            'category' => 'LEARNING',
            'metric_label' => 'PREMIUM COURSES',
            'metric_value' => '0',
            'metric_hint' => 'Kozi za premium zinazopatikana',
            'panel_title' => 'Kozi za premium',
            'empty_title' => 'Hakuna kozi za premium zilizowekwa',
            'empty_message' => 'Kozi za premium zitaonekana hapa baada ya kuwekwa kwenye mfumo.',
        ],
        'my-progress' => [
            'title' => 'My Progress',
            'description' => 'Fuatilia masomo yaliyokamilika na vyeti vyako.',
            'category' => 'LEARNING',
            'metric_label' => 'OVERALL PROGRESS',
            'metric_value' => '0%',
            'metric_hint' => 'Maendeleo ya kujifunza',
            'panel_title' => 'Muhtasari wa maendeleo',
            'empty_title' => 'Maendeleo yako yataonekana hapa',
            'empty_message' => 'Jiunge na kozi ili masomo yaliyokamilika na maendeleo yako yaanze kuhesabiwa.',
        ],
        'forex-signals' => [
            'title' => 'Forex Signals',
            'description' => 'Signals za Forex zilizochapishwa kwa ajili ya akaunti yako.',
            'category' => 'MARKETS',
            'metric_label' => 'AVAILABLE FOREX SIGNALS',
            'metric_value' => '0',
            'metric_hint' => 'Signals zilizochapishwa',
            'panel_title' => 'Forex signals',
            'empty_title' => 'Hakuna Forex signal inayopatikana',
            'empty_message' => 'Signal ikichapishwa, entry, stop loss na take profit vitaonekana hapa.',
        ],
        'stock-signals' => [
            'title' => 'Stock Signals',
            'description' => 'Signals na uchambuzi wa soko la hisa.',
            'category' => 'MARKETS',
            'metric_label' => 'AVAILABLE STOCK SIGNALS',
            'metric_value' => '0',
            'metric_hint' => 'Signals zilizochapishwa',
            'panel_title' => 'Stock market signals',
            'empty_title' => 'Hakuna Stock signal inayopatikana',
            'empty_message' => 'Signals na uchambuzi wa hisa vitaonekana hapa baada ya kuchapishwa.',
        ],
        'books-library' => [
            'title' => 'Books Library',
            'description' => 'Vitabu, PDFs na nyenzo za kujifunzia ulizoweza kupata.',
            'category' => 'MARKETS',
            'metric_label' => 'LIBRARY RESOURCES',
            'metric_value' => '0',
            'metric_hint' => 'Vitabu na nyenzo',
            'panel_title' => 'Maktaba yangu',
            'empty_title' => 'Maktaba yako bado haina vitabu',
            'empty_message' => 'Vitabu na nyenzo za kupakua zitaonekana hapa zitakapowekwa.',
        ],
        'live-classes' => [
            'title' => 'Live Classes',
            'description' => 'Ratiba ya vipindi vya moja kwa moja na rekodi zake.',
            'category' => 'MARKETS',
            'metric_label' => 'UPCOMING LIVE CLASSES',
            'metric_value' => '0',
            'metric_hint' => 'Vipindi vilivyopangwa',
            'panel_title' => 'Vipindi vijavyo na recordings',
            'empty_title' => 'Hakuna live class iliyopangwa',
            'empty_message' => 'Ratiba na recordings zitaonekana hapa baada ya kuwekwa.',
        ],
        'payments' => [
            'title' => 'Payments',
            'description' => 'Historia ya miamala, malipo na invoices za akaunti yako.',
            'category' => 'ACCOUNT',
            'metric_label' => 'PAYMENT RECORDS',
            'metric_value' => '0',
            'metric_hint' => 'Miamala iliyorekodiwa',
            'panel_title' => 'Historia ya malipo',
            'empty_title' => 'Hakuna malipo yaliyorekodiwa',
            'empty_message' => 'Miamala na invoices zitaonekana hapa zitakapopatikana.',
        ],
        'membership' => [
            'title' => 'Membership',
            'description' => 'Mpango wa uanachama na muda wake wa matumizi.',
            'category' => 'ACCOUNT',
            'metric_label' => 'CURRENT PLAN',
            'metric_value' => 'free',
            'metric_hint' => 'Mpango wa akaunti yako',
            'panel_title' => 'Taarifa za uanachama',
            'empty_title' => 'Maelezo ya membership',
            'empty_message' => 'Taarifa zinazoonekana hapa zinatokana na mpango uliowekwa kwenye akaunti yako.',
        ],
    ];

    public function myCourses(Request $request): View
    {
        return $this->renderPage($request, 'my-courses');
    }

    public function freeCourses(Request $request): View
    {
        return $this->renderPage($request, 'free-courses');
    }

    public function premiumCourses(Request $request): View
    {
        return $this->renderPage($request, 'premium-courses');
    }

    public function myProgress(Request $request): View
    {
        return $this->renderPage($request, 'my-progress');
    }

    public function forexSignals(Request $request): View
    {
        return $this->renderPage($request, 'forex-signals');
    }

    public function stockSignals(Request $request): View
    {
        return $this->renderPage($request, 'stock-signals');
    }

    public function booksLibrary(Request $request): View
    {
        return $this->renderPage($request, 'books-library');
    }

    public function liveClasses(Request $request): View
    {
        return $this->renderPage($request, 'live-classes');
    }

    public function payments(Request $request): View
    {
        return $this->renderPage($request, 'payments');
    }

    public function membership(Request $request): View
    {
        return $this->renderPage($request, 'membership');
    }

    private function renderPage(Request $request, string $pageSlug): View
    {
        $user = $request->user();
        abort_unless($user !== null && $user->role === 'student', 403);

        $page = self::PAGES[$pageSlug];

        if ($pageSlug === 'membership') {
            $page['metric_value'] = ucfirst($user->membership_type);
            $page['metric_hint'] = $user->membership_expires_at
                ? __('Expires :date', ['date' => $user->membership_expires_at->format('d M Y')])
                : __('No expiry date is set');
        }

        $page = array_map(fn (string $value): string => __($value), $page);
        $page['metric_value'] = $pageSlug === 'membership'
            ? __(ucfirst($user->membership_type))
            : $page['metric_value'];

        return view('student.pages.show', [
            'page' => $page,
            'pageSlug' => $pageSlug,
            'user' => $user,
        ]);
    }
}
