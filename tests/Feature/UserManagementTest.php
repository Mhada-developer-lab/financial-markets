<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_admin_can_filter_students_and_export_formula_safe_csv(): void
    {
        $admin = User::factory()->admin()->create();
        $this->travelTo('2026-03-20 12:00:00');
        $matchingStudent = User::factory()->create([
            'name' => '=1+1',
            'email' => 'matching.student@example.com',
            'membership_type' => 'premium',
            'account_status' => 'blocked',
            'created_at' => '2026-03-15 08:00:00',
        ]);
        User::factory()->create([
            'email' => 'other.student@example.com',
            'membership_type' => 'premium',
            'account_status' => 'blocked',
            'created_at' => '2026-03-01 08:00:00',
        ]);

        $this->actingAs($admin)
            ->get(route('admin.users', [
                'search' => 'example.com',
                'membership' => 'premium',
                'status' => 'blocked',
                'registered_from' => '2026-03-10',
                'registered_to' => '2026-03-20',
            ]))
            ->assertOk()
            ->assertSeeText($matchingStudent->email)
            ->assertDontSeeText('other.student@example.com');

        $export = $this->get(route('admin.users.export'));

        $export->assertOk()
            ->assertDownload();

        $this->assertStringContainsString("'=1+1", $export->streamedContent());
    }

    public function test_admin_can_create_students_without_granting_admin_privileges(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.users.store'), [
            'name' => 'New Student',
            'username' => 'new-student',
            'email' => 'new.student@example.com',
            'phone' => '+255712345678',
            'password' => 'student-password-123',
            'password_confirmation' => 'student-password-123',
            'membership_type' => 'premium',
            'membership_expires_at' => '2027-12-31',
            'account_status' => 'active',
            'is_admin' => '1',
            'role' => 'admin',
        ]);

        $response->assertRedirect(route('admin.users'));

        $student = User::query()->where('email', 'new.student@example.com')->firstOrFail();
        $this->assertSame('student', $student->role);
        $this->assertFalse($student->is_admin);
        $this->assertSame('premium', $student->membership_type);
        $this->assertTrue(Hash::check('student-password-123', $student->password));
    }

    public function test_admin_can_suspend_activate_and_soft_delete_a_student(): void
    {
        $admin = User::factory()->admin()->create();
        $student = User::factory()->create();

        $this->actingAs($admin)
            ->patch(route('admin.users.suspend', $student))
            ->assertRedirect();
        $this->assertDatabaseHas('users', ['id' => $student->id, 'account_status' => 'blocked']);

        $this->patch(route('admin.users.activate', $student))
            ->assertRedirect();
        $this->assertDatabaseHas('users', ['id' => $student->id, 'account_status' => 'active']);

        $this->delete(route('admin.users.destroy', $student))
            ->assertRedirect(route('admin.users'));
        $this->assertSoftDeleted($student);
    }

    public function test_admin_can_send_a_student_password_reset_notification(): void
    {
        $admin = User::factory()->admin()->create();
        $student = User::factory()->create();
        Notification::fake([ResetPassword::class]);

        $response = $this->actingAs($admin)
            ->post(route('admin.users.password-reset', $student));

        $response->assertRedirect()
            ->assertSessionHas('status');
        Notification::assertSentTo($student, ResetPassword::class);
    }

    public function test_admin_cannot_manage_another_admin_as_a_student(): void
    {
        $admin = User::factory()->admin()->create();
        $otherAdmin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('admin.users.show', $otherAdmin))
            ->assertNotFound();
    }

    public function test_user_listing_escapes_student_supplied_names(): void
    {
        $admin = User::factory()->admin()->create();
        User::factory()->create(['name' => '<script>alert(1)</script>']);

        $response = $this->actingAs($admin)->get(route('admin.users'));

        $response->assertOk()
            ->assertSee('&lt;script&gt;alert(1)&lt;/script&gt;', false)
            ->assertDontSee('<script>alert(1)</script>', false);
    }
}
