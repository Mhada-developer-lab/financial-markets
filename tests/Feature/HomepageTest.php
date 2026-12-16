<?php

namespace Tests\Feature;

use App\Models\MarketQuote;
use App\Models\StudentTestimonial;
use App\Models\TradeScreenshot;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class HomepageTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_homepage_only_displays_published_verified_trades_and_consented_testimonials(): void
    {
        $admin = User::factory()->admin()->create();

        $publishedTrade = TradeScreenshot::factory()->create([
            'title' => 'Verified gold trade',
            'created_by' => $admin->id,
            'is_verified' => true,
            'is_published' => true,
        ]);
        TradeScreenshot::factory()->create([
            'title' => 'Unverified trade',
            'created_by' => $admin->id,
            'is_verified' => false,
            'is_published' => true,
        ]);

        $publishedTestimonial = StudentTestimonial::factory()->create([
            'student_name' => 'Approved student',
            'created_by' => $admin->id,
            'publication_consent' => true,
            'is_approved' => true,
            'is_published' => true,
        ]);
        StudentTestimonial::factory()->create([
            'student_name' => 'Private student',
            'created_by' => $admin->id,
            'publication_consent' => false,
            'is_approved' => true,
            'is_published' => true,
        ]);

        $response = $this->get(route('home'));

        $response->assertOk()
            ->assertSeeText('Learn Forex + the Stock Market in Swahili.')
            ->assertSeeText('LIVE MARKET PRICES')
            ->assertSeeText('Trading Signals')
            ->assertSeeText('Live Classes')
            ->assertSeeText('About Us')
            ->assertSeeText('Contact')
            ->assertSeeText('Register')
            ->assertSeeText($publishedTrade->title)
            ->assertDontSeeText('Unverified trade')
            ->assertSeeText($publishedTestimonial->student_name)
            ->assertDontSeeText('Private student');
    }

    public function test_authenticated_student_is_redirected_from_public_homepage_to_dashboard(): void
    {
        $student = User::factory()->create();

        $response = $this->actingAs($student)->get(route('home'));

        $response->assertRedirect(route('student.dashboard'));
    }

    public function test_authenticated_admin_is_redirected_to_admin_dashboard(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->get(route('home'));

        $response->assertRedirect(route('admin.dashboard'));
    }

    public function test_homepage_does_not_invent_dse_quotes_when_no_verified_prices_exist(): void
    {
        $response = $this->get(route('home'));

        $response->assertOk()
            ->assertSeeText('No verified price is available')
            ->assertSeeText('Timestamp not provided by the widget');

        $this->assertSame(0, MarketQuote::query()->count());
    }

    public function test_homepage_displays_admin_supplied_quote_source_and_timestamp(): void
    {
        $quote = MarketQuote::factory()->create([
            'symbol' => 'CRDB',
            'current_price' => '1240.5000',
            'price_change' => '12.5000',
            'percent_change' => '1.0170',
            'market_status' => 'delayed',
            'source_name' => 'DSE sample feed',
            'source_url' => 'https://dse.co.tz',
            'quoted_at' => '2026-12-15 09:00:00',
        ]);

        $response = $this->get(route('home'));

        $response->assertOk()
            ->assertSeeText(number_format((float) $quote->current_price, 2))
            ->assertSeeText('DSE sample feed')
            ->assertSeeText('Data is delayed')
            ->assertSee('https://dse.co.tz');
    }
}
