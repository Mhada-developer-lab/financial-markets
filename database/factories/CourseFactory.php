<?php

namespace Database\Factories;

use App\Models\Course;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Course>
 */
class CourseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(3),
            'slug' => fake()->unique()->slug(),
            'category' => 'Forex',
            'description' => fake()->paragraph(),
            'instructor_name' => fake()->name(),
            'level' => 'beginner',
            'type' => 'free',
            'price' => 0,
            'discount_price' => null,
            'currency' => 'TZS',
            'duration_minutes' => 120,
            'learning_objectives' => fake()->sentence(),
            'requirements' => null,
            'thumbnail_path' => null,
            'is_published' => false,
            'created_by' => null,
        ];
    }

    public function premium(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'premium',
            'price' => 50000,
        ]);
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_published' => true,
        ]);
    }
}
