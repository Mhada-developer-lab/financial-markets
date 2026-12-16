<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CeoManagementTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_mhada_developer_can_login_with_username(): void
    {
        $ceo = User::factory()->create([
            'name' => 'Mhada-developer',
            'username' => 'mhada-developer',
            'email' => 'mhada-developer@fmwealthgain.local',
            'password' => Hash::make('Mhadaofficial@1'),
            'role' => 'ceo',
            'is_admin' => true,
        ]);

        $response = $this->post(route('admin.login.store'), [
            'username' => 'mhada-developer',
            'password' => 'Mhadaofficial@1',
        ]);

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($ceo);
    }

    public function test_regular_admin_cannot_register_a_ceo(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'is_admin' => true,
        ]);

        $response = $this->actingAs($admin)
            ->get(route('admin.ceo-users.index'));

        $response->assertForbidden();
    }

    public function test_ceo_can_register_another_ceo(): void
    {
        $ceo = User::factory()->create([
            'role' => 'ceo',
            'is_admin' => true,
        ]);

        $response = $this->actingAs($ceo)
            ->post(route('admin.ceo-users.store'), [
                'name' => 'New CEO',
                'username' => 'new-ceo',
                'email' => 'new-ceo@example.com',
                'password' => 'StrongPass123',
                'password_confirmation' => 'StrongPass123',
            ]);

        $response->assertRedirect(route('admin.ceo-users.index'));
        $this->assertDatabaseHas('users', [
            'username' => 'new-ceo',
            'role' => 'ceo',
            'is_admin' => true,
        ]);
    }
}
