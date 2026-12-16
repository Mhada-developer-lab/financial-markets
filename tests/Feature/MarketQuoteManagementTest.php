<?php

namespace Tests\Feature;

use App\Models\MarketQuote;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class MarketQuoteManagementTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_admin_can_open_market_quotes_page_with_status_labels(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('admin.market-quotes.edit'))
            ->assertOk()
            ->assertSeeText('Market is open')
            ->assertSeeText('Market is closed')
            ->assertSeeText('Data is delayed')
            ->assertSeeText('Unavailable');
    }

    public function test_admin_can_update_quotes_from_a_verified_source_and_mark_unavailable_prices(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->put(route('admin.market-quotes.update'), [
            'quotes' => [
                'CRDB' => [
                    'current_price' => '1240.5000',
                    'price_change' => '12.5000',
                    'percent_change' => '1.0170',
                    'market_status' => 'delayed',
                    'source_name' => 'Approved DSE feed',
                    'source_url' => 'https://dse.co.tz/prices',
                    'quoted_at' => now()->subMinutes(5)->format('Y-m-d\TH:i'),
                ],
                'VODA' => [
                    'current_price' => '',
                    'price_change' => '',
                    'percent_change' => '',
                    'market_status' => 'unavailable',
                    'source_name' => '',
                    'source_url' => '',
                    'quoted_at' => '',
                ],
            ],
        ]);

        $response->assertRedirect(route('admin.market-quotes.edit'));

        $crdbQuote = MarketQuote::query()->where('symbol', 'CRDB')->firstOrFail();
        $vodacomQuote = MarketQuote::query()->where('symbol', 'VODA')->firstOrFail();

        $this->assertSame('1240.5000', $crdbQuote->current_price);
        $this->assertSame('Approved DSE feed', $crdbQuote->source_name);
        $this->assertSame('delayed', $crdbQuote->market_status);
        $this->assertNotNull($crdbQuote->quoted_at);
        $this->assertNull($vodacomQuote->current_price);
        $this->assertNull($vodacomQuote->quoted_at);
    }

    public function test_admin_must_supply_a_source_and_timestamp_for_available_quotes(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->put(route('admin.market-quotes.update'), [
            'quotes' => [
                'CRDB' => [
                    'current_price' => '1240',
                    'price_change' => '10',
                    'percent_change' => '1',
                    'market_status' => 'open',
                    'source_name' => '',
                    'source_url' => '',
                    'quoted_at' => '',
                ],
                'VODA' => [
                    'market_status' => 'unavailable',
                ],
            ],
        ]);

        $response->assertSessionHasErrors([
            'quotes.CRDB.source_name',
            'quotes.CRDB.source_url',
            'quotes.CRDB.quoted_at',
        ]);
        $this->assertSame(0, MarketQuote::query()->count());
    }
}
