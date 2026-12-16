<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class AdminLoginTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_guest_is_redirected_to_admin_login(): void
    {
        $response = $this->get(route('admin.dashboard'));

        $response->assertRedirect(route('admin.login'));
    }

    public function test_student_login_page_links_to_the_admin_login_page(): void
    {
        $response = $this->get(route('login'));

        $response->assertOk()
            ->assertSee(route('admin.login'));
    }

    public function test_non_admin_user_cannot_access_admin_dashboard(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('admin.dashboard'));

        $response->assertForbidden();
    }

    public function test_admin_can_log_in_and_reaches_dashboard(): void
    {
        $admin = User::factory()->admin()->create([
            'username' => 'admin-main',
            'password' => 'A-strong-admin-password-2026',
        ]);

        $response = $this->post(route('admin.login.store'), [
            'username' => 'admin-main',
            'password' => 'A-strong-admin-password-2026',
        ]);

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($admin);
    }

    public function test_admin_can_log_in_with_email_address(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@example.com',
            'password' => 'A-strong-admin-password-2026',
        ]);

        $response = $this->post(route('admin.login.store'), [
            'username' => 'ADMIN@EXAMPLE.COM',
            'password' => 'A-strong-admin-password-2026',
        ]);

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($admin);
    }

    public function test_regular_user_cannot_log_in_through_admin_login(): void
    {
        $user = User::factory()->create([
            'password' => 'A-strong-admin-password-2026',
        ]);

        $response = $this->post(route('admin.login.store'), [
            'username' => $user->username ?? 'regular-user',
            'password' => 'A-strong-admin-password-2026',
        ]);

        $response->assertSessionHasErrors('username');
        $this->assertGuest();
    }
}
