<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Contracts\View\View;

class AdminModuleController extends Controller
{
    /**
     * @var array<string, array{title: string, group: string, description: string, capabilities: list<string>}>
     */
    private const MODULES = [
        'forex-signals' => [
            'title' => 'Forex Signals',
            'group' => 'MARKETS',
            'description' => 'Andaa na simamia Forex signals kabla ya kuzichapisha.',
            'capabilities' => [
                'Instrument na mwelekeo wa signal.',
                'Entry, stop loss na take profit.',
                'Kuchapisha, kufunga au kuweka signal kwenye rasimu.',
            ],
        ],
        'stock-signals' => [
            'title' => 'Stock Signals',
            'group' => 'MARKETS',
            'description' => 'Simamia stock signals na uchambuzi wa soko la hisa.',
            'capabilities' => [
                'Kuweka kampuni au instrument husika.',
                'Kurekodi entry, target na stop loss.',
                'Kuchapisha uchambuzi na hali ya signal.',
            ],
        ],
        'books' => [
            'title' => 'Books Library',
            'group' => 'LEARNING',
            'description' => 'Panga vitabu, PDFs na nyenzo za kujifunzia.',
            'capabilities' => [
                'Kuweka jina na maelezo ya kitabu.',
                'Kupakia na kusimamia nyaraka za kusoma.',
                'Kudhibiti ni rasilimali zipi wanafunzi wanaweza kuona.',
            ],
        ],
        'live-classes' => [
            'title' => 'Live Classes',
            'group' => 'LEARNING',
            'description' => 'Panga vipindi vya moja kwa moja na rekodi zake.',
            'capabilities' => [
                'Kuweka mada, tarehe na muda wa kipindi.',
                'Kusimamia kiungo cha darasa na recordings.',
                'Kuchapisha au kusitisha ratiba ya kipindi.',
            ],
        ],
        'payments' => [
            'title' => 'Payments Management',
            'group' => 'ACCOUNT',
            'description' => 'Kagua na uamue hali ya malipo ya users.',
            'capabilities' => [
                'Kuona malipo yanayosubiri kukaguliwa.',
                'Kuidhinisha au kukataa malipo manually.',
                'Kuhifadhi rejea na historia ya uamuzi.',
            ],
        ],
        'membership' => [
            'title' => 'Membership Management',
            'group' => 'ACCOUNT',
            'description' => 'Simamia membership plans na subscriptions za users.',
            'capabilities' => [
                'Kutengeneza na kuhariri membership plans.',
                'Kuweka subscription ya user na tarehe ya mwisho.',
                'Kusimamisha au kuhuisha subscription.',
            ],
        ],
        'notifications' => [
            'title' => 'Notifications',
            'group' => 'COMMUNICATION',
            'description' => 'Tayarisha matangazo ya barua pepe kwa watumiaji wa platform.',
            'capabilities' => [
                'Kuandika kichwa na ujumbe wa tangazo.',
                'Kutuma tangazo kwa users kupitia email.',
                'Kuona historia na matokeo ya matangazo yaliyotumwa.',
            ],
        ],
    ];

    public function forexSignals(): View
    {
        return $this->show('forex-signals');
    }

    public function stockSignals(): View
    {
        return $this->show('stock-signals');
    }

    public function books(): View
    {
        return $this->show('books');
    }

    public function liveClasses(): View
    {
        return $this->show('live-classes');
    }

    public function payments(): View
    {
        return $this->show('payments');
    }

    public function membership(): View
    {
        return $this->show('membership');
    }

    public function notifications(): View
    {
        return $this->show('notifications');
    }

    /**
     * @param  array{studentCount?: int}  $data
     */
    private function show(string $module, array $data = []): View
    {
        $moduleData = self::MODULES[$module];
        $moduleData['title'] = __($moduleData['title']);
        $moduleData['group'] = __($moduleData['group']);
        $moduleData['description'] = __($moduleData['description']);
        $moduleData['capabilities'] = array_map(
            fn (string $capability): string => __($capability),
            $moduleData['capabilities'],
        );

        return view('admin.modules.show', [
            ...$data,
            'module' => $moduleData,
            'moduleSlug' => $module,
        ]);
    }
}
