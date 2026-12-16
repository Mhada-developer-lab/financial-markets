<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class StudentAuthTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_student_can_register_and_reach_dashboard(): void
    {
        $response = $this->post(route('register.store'), [
            'name' => 'Asha Mohamed',
            'phone' => '+255712345678',
            'email' => 'asha@example.com',
            'password' => 'StrongPass123',
            'password_confirmation' => 'StrongPass123',
        ]);

        $response->assertRedirect(route('student.dashboard'));
        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'asha@example.com',
            'phone' => '+255712345678',
            'role' => 'student',
            'membership_type' => 'free',
            'account_status' => 'active',
        ]);
    }

    public function test_student_can_login_and_update_profile(): void
    {
        $student = User::factory()->create([
            'phone' => '+255700000001',
            'role' => 'student',
            'account_status' => 'active',
        ]);

        $loginResponse = $this->post(route('login.store'), [
            'email' => $student->email,
            'password' => 'password',
        ]);

        $loginResponse->assertRedirect(route('student.dashboard'));
        $this->assertAuthenticatedAs($student);

        $profileResponse = $this->put(route('student.profile.update'), [
            'name' => 'Asha M.',
            'phone' => '+255700000002',
        ]);

        $profileResponse->assertRedirect();
        $student->refresh();
        $this->assertSame('Asha M.', $student->name);
        $this->assertSame('+255700000002', $student->phone);
    }

    public function test_blocked_student_cannot_login(): void
    {
        $student = User::factory()->create([
            'role' => 'student',
            'account_status' => 'blocked',
        ]);

        $response = $this->post(route('login.store'), [
            'email' => $student->email,
            'password' => 'password',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }
}
