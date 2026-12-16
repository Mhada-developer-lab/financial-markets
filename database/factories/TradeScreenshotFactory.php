<?php

namespace Database\Factories;

use App\Models\TradeScreenshot;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TradeScreenshot>
 */
class TradeScreenshotFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'instrument' => fake()->randomElement(['XAU/USD', 'EUR/USD', 'CRDB']),
            'trade_date' => fake()->date(),
            'result_summary' => fake()->sentence(),
            'analysis' => fake()->paragraph(),
            'image_path' => 'trade-screenshots/example.png',
            'verification_reference' => fake()->sentence(),
            'is_verified' => false,
            'is_published' => false,
            'created_by' => User::factory(),
        ];
    }
}
