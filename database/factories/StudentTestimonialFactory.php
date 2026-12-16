<?php

namespace Database\Factories;

use App\Models\StudentTestimonial;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StudentTestimonial>
 */
class StudentTestimonialFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'student_name' => fake()->name(),
            'course_name' => fake()->randomElement(['Forex Education', 'Stock Market Education']),
            'feedback' => fake()->paragraph(),
            'photo_path' => null,
            'rating' => null,
            'publication_consent' => false,
            'is_approved' => false,
            'is_published' => false,
            'created_by' => User::factory(),
        ];
    }
}
