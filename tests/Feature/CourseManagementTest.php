<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CourseManagementTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_admin_can_create_published_premium_course_with_thumbnail(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.courses.store'), [
            ...$this->validCourseData(),
            'title' => 'Advanced Risk Management',
            'type' => 'premium',
            'price' => '75000',
            'discount_price' => '65000',
            'is_published' => '1',
            'thumbnail' => $this->validPng('course.png'),
        ]);

        $course = Course::query()->where('title', 'Advanced Risk Management')->firstOrFail();
        $response->assertRedirect(route('admin.courses.edit', $course));
        $this->assertDatabaseHas('courses', [
            'id' => $course->id,
            'slug' => 'advanced-risk-management',
            'type' => 'premium',
            'price' => 75000,
            'discount_price' => 65000,
            'is_published' => true,
            'created_by' => $admin->id,
        ]);
        Storage::disk('public')->assertExists($course->thumbnail_path);
    }

    public function test_free_course_price_is_zero_even_if_a_price_is_submitted(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.courses.store'), [
            ...$this->validCourseData(),
            'type' => 'free',
            'price' => '10000',
            'discount_price' => '5000',
        ]);

        $response->assertRedirect();
        $course = Course::query()->firstOrFail();
        $this->assertSame('0.00', $course->price);
        $this->assertNull($course->discount_price);
    }

    public function test_premium_course_requires_a_positive_price(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.courses.store'), [
            ...$this->validCourseData(),
            'type' => 'premium',
            'price' => '0',
        ]);

        $response->assertSessionHasErrors('price');
        $this->assertSame(0, Course::query()->count());
    }

    public function test_admin_can_filter_courses_and_update_then_soft_delete_one(): void
    {
        $admin = User::factory()->admin()->create();
        $course = Course::factory()->for($admin, 'creator')->premium()->published()->create([
            'title' => 'Forex Strategy',
        ]);
        Course::factory()->create(['title' => 'Stock Fundamentals']);

        $this->actingAs($admin)
            ->get(route('admin.premium-courses', ['search' => 'Forex', 'status' => 'published']))
            ->assertOk()
            ->assertSeeText('Forex Strategy')
            ->assertDontSeeText('Stock Fundamentals');

        $this->put(route('admin.courses.update', $course), [
            ...$this->validCourseData(),
            'title' => 'Updated Forex Strategy',
            'type' => 'premium',
            'price' => '90000',
        ])->assertRedirect(route('admin.courses.edit', $course));

        $course->refresh();
        $this->assertSame('Updated Forex Strategy', $course->title);
        $this->assertSame('90000.00', $course->price);
        $this->assertFalse($course->is_published);

        $this->delete(route('admin.courses.destroy', $course))
            ->assertRedirect(route('admin.courses'));
        $this->assertSoftDeleted($course);
    }

    public function test_course_thumbnail_rejects_non_image_uploads(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.courses.store'), [
            ...$this->validCourseData(),
            'thumbnail' => UploadedFile::fake()->createWithContent('course.txt', 'not an image'),
        ]);

        $response->assertSessionHasErrors('thumbnail');
        $this->assertSame(0, Course::query()->count());
        Storage::disk('public')->assertEmpty();
    }

    public function test_non_admin_cannot_create_courses(): void
    {
        $student = User::factory()->create();

        $this->actingAs($student)
            ->post(route('admin.courses.store'), $this->validCourseData())
            ->assertForbidden();

        $this->assertSame(0, Course::query()->count());
    }

    private function validCourseData(): array
    {
        return [
            'title' => 'Forex Foundations',
            'category' => 'Forex',
            'description' => 'Learn the fundamentals of the foreign exchange market.',
            'instructor_name' => 'Amani M.',
            'level' => 'beginner',
            'type' => 'free',
            'price' => '0',
            'currency' => 'TZS',
        ];
    }

    private function validPng(string $name): UploadedFile
    {
        $content = base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL+nwAAAABJRU5ErkJggg==',
            true,
        );

        $this->assertNotFalse($content);

        return UploadedFile::fake()->createWithContent($name, $content);
    }
}
