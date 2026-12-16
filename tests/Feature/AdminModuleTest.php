<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminModuleTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_admin_dashboard_shows_real_platform_activity(): void
    {
        $student = User::factory()->create();
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->get(route('admin.dashboard'));

        $response->assertOk()
            ->assertSeeText('TOTAL USERS')
            ->assertSeeText('Winning Trades')
            ->assertSeeText('Testimonials')
            ->assertSeeText('TOTAL ENROLLMENTS')
            ->assertSeeText('Not tracked')
            ->assertViewHas('studentCount', 1);
        $this->assertModelExists($student);
    }

    #[DataProvider('adminModules')]
    public function test_admin_can_open_each_management_page(string $routeName, string $pageTitle): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->get(route($routeName));

        $response->assertOk()
            ->assertSee('<h1>'.$pageTitle.'</h1>', false)
            ->assertSee('aria-current="page"', false)
            ->assertSeeText('Forms and data-saving actions will be added in a later phase.');
    }

    public static function adminModules(): array
    {
        return [
            'forex signals' => ['admin.forex-signals', 'Forex Signals'],
            'stock signals' => ['admin.stock-signals', 'Stock Signals'],
            'books' => ['admin.books', 'Books Library'],
            'live classes' => ['admin.live-classes', 'Live Classes'],
            'payments' => ['admin.payments', 'Payments Management'],
            'membership' => ['admin.membership', 'Membership Management'],
            'notifications' => ['admin.notifications', 'Notifications'],
        ];
    }

    public function test_guest_is_redirected_to_admin_login_from_a_management_page(): void
    {
        $response = $this->get(route('admin.courses'));

        $response->assertRedirect(route('admin.login'));
    }
}
