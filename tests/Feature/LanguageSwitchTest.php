<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class LanguageSwitchTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_visitor_can_switch_locale_and_keep_it_across_pages(): void
    {
        $this->post(route('language.update'), [
            'locale' => 'sw',
            'return_to' => '/login',
        ])->assertRedirect('/login')
            ->assertSessionHas('locale', 'sw');

        $this->get('/login')
            ->assertOk()
            ->assertSee('<html lang="sw">', false)
            ->assertSee('Chagua lugha')
            ->assertSee('Ingia kwenye dashibodi yako');

        $this->get(route('home'))
            ->assertOk()
            ->assertSee('<html lang="sw">', false)
            ->assertSeeText('Jifunze Forex na soko la hisa kwa Kiswahili.')
            ->assertSee('aria-label="Nenda kwenye bei za masoko"', false)
            ->assertSeeText('Jifunze kwa mpangilio');

        $this->post(route('language.update'), [
            'locale' => 'en',
            'return_to' => '/',
        ])->assertRedirect('/')
            ->assertSessionHas('locale', 'en');

        $this->get(route('home'))
            ->assertOk()
            ->assertSee('<html lang="en">', false)
            ->assertSeeText('Learn Forex + the Stock Market in Swahili.');
    }

    public function test_language_switch_rejects_unsupported_locales(): void
    {
        $this->from('/')->post(route('language.update'), [
            'locale' => 'fr',
            'return_to' => '/',
        ])->assertRedirect('/')
            ->assertSessionHasErrors('locale')
            ->assertSessionMissing('locale');
    }

    public function test_language_switch_rejects_external_redirect_destinations(): void
    {
        $this->post(route('language.update'), [
            'locale' => 'sw',
            'return_to' => '//example.com',
        ])->assertUnprocessable();
    }

    public function test_language_switch_is_available_in_student_and_admin_dashboards(): void
    {
        $student = User::factory()->create();

        $this->actingAs($student)
            ->get(route('student.dashboard'))
            ->assertOk()
            ->assertSee('aria-label="Choose language"', false);

        auth()->logout();
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk()
            ->assertSee('aria-label="Choose language"', false);

        $this->post(route('language.update'), [
            'locale' => 'sw',
            'return_to' => '/admin',
        ])->assertRedirect('/admin')
            ->assertSessionHas('locale', 'sw');

        $this->get(route('admin.dashboard'))
            ->assertOk()
            ->assertSee('<html lang="sw">', false)
            ->assertSee('aria-label="Chagua lugha"', false);
    }

    public function test_student_page_content_is_translated_when_swahili_is_selected(): void
    {
        $student = User::factory()->create();

        $this->actingAs($student)
            ->withSession(['locale' => 'sw'])
            ->get(route('student.my-courses'))
            ->assertOk()
            ->assertSee('<html lang="sw">', false)
            ->assertSeeText('Bado hujajiunga na kozi')
            ->assertSeeText('Kozi ulizojiunga nazo na hatua ulipofikia.');

        $this->withSession(['locale' => 'sw'])
            ->get(route('student.membership'))
            ->assertOk()
            ->assertSeeText('Bure');
    }
}
