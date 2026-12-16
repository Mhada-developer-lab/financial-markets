<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class StudentDashboardTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_student_dashboard_shows_account_overview_and_private_navigation(): void
    {
        $student = User::factory()->create([
            'name' => 'Asha Mohamed',
            'account_status' => 'active',
        ]);

        $response = $this->actingAs($student)->get(route('student.dashboard'));

        $response->assertOk()
            ->assertSeeText('Makombe Platform')
            ->assertSeeText('User Dashboard')
            ->assertSeeText('Welcome back, Asha Mohamed!')
            ->assertSeeText('Account Active')
            ->assertSeeText('ENROLLED COURSES')
            ->assertSeeText('AVAILABLE SIGNALS')
            ->assertSeeText('UPCOMING CLASSES')
            ->assertSeeText('LEARNING PROGRESS')
            ->assertSeeText('Recent Activities')
            ->assertSeeText('Forex Signals')
            ->assertSeeText('Stock Signals')
            ->assertSeeText('My Courses')
            ->assertSeeText('Free Courses')
            ->assertSeeText('Premium Courses')
            ->assertSeeText('My Progress')
            ->assertSeeText('Books Library')
            ->assertSeeText('Live Classes')
            ->assertSeeText('Payments')
            ->assertSeeText('Membership')
            ->assertDontSee('<nav class="navbar', false);
    }

    #[DataProvider('studentMenuPages')]
    public function test_each_student_menu_route_renders_its_own_page(
        string $routeName,
        string $heading,
        string $expectedContent
    ): void {
        $student = User::factory()->create();

        $response = $this->actingAs($student)->get(route($routeName));

        $response->assertOk()
            ->assertSee('<h1>'.$heading.'</h1>', false)
            ->assertSeeText($expectedContent)
            ->assertSee('aria-current="page"', false);
    }

    public static function studentMenuPages(): array
    {
        return [
            'my courses' => ['student.my-courses', 'My Courses', 'You have not enrolled in a course yet'],
            'free courses' => ['student.free-courses', 'Free Courses', 'No free courses have been added'],
            'premium courses' => ['student.premium-courses', 'Premium Courses', 'No premium courses have been added'],
            'learning progress' => ['student.progress', 'My Progress', 'Your progress will appear here'],
            'forex signals' => ['student.forex-signals', 'Forex Signals', 'No Forex signals are available'],
            'stock signals' => ['student.stock-signals', 'Stock Signals', 'No stock signals are available'],
            'books library' => ['student.books-library', 'Books Library', 'Your library has no books yet'],
            'live classes' => ['student.live-classes', 'Live Classes', 'No live classes are scheduled'],
            'payments' => ['student.payments', 'Payments', 'No payments have been recorded'],
            'membership' => ['student.membership', 'Membership', 'The information shown here is based on the plan assigned to your account.'],
        ];
    }

    public function test_guest_is_redirected_to_login_from_a_student_menu_page(): void
    {
        $response = $this->get(route('student.forex-signals'));

        $response->assertRedirect(route('login'));
    }

    public function test_inactive_account_status_is_shown_on_student_dashboard(): void
    {
        $student = User::factory()->create([
            'account_status' => 'blocked',
        ]);

        $response = $this->actingAs($student)->get(route('student.dashboard'));

        $response->assertOk()
            ->assertSeeText('Account Inactive');
    }
}
