<?php

namespace Database\Factories;

use App\Models\MarketQuote;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MarketQuote>
 */
class MarketQuoteFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'symbol' => 'CRDB',
            'instrument' => 'CRDB Bank Shares',
            'current_price' => null,
            'price_change' => null,
            'percent_change' => null,
            'market_status' => 'unavailable',
            'source_name' => null,
            'source_url' => null,
            'quoted_at' => null,
        ];
    }
}
