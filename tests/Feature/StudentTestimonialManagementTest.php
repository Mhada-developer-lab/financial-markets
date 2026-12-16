<?php

namespace Tests\Feature;

use App\Models\StudentTestimonial;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StudentTestimonialManagementTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_admin_can_publish_a_consented_testimonial_and_remove_its_photo(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();
        $photo = UploadedFile::fake()->createWithContent(
            'student.png',
            base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL+nwAAAABJRU5ErkJggg==', true),
        );

        $createResponse = $this->actingAs($admin)->post(route('admin.testimonials.store'), [
            'student_name' => 'Amani M.',
            'course_name' => 'Forex Education',
            'feedback' => 'The lessons explained risk management clearly.',
            'rating' => '5',
            'publication_consent' => '1',
            'is_published' => '1',
            'photo' => $photo,
        ]);

        $createResponse->assertRedirect(route('admin.testimonials.index'));

        $testimonial = StudentTestimonial::query()->firstOrFail();
        $photoPath = $testimonial->photo_path;

        $this->assertDatabaseHas('student_testimonials', [
            'id' => $testimonial->id,
            'publication_consent' => true,
            'is_approved' => true,
            'is_published' => true,
            'rating' => 5,
        ]);
        Storage::disk('public')->assertExists($photoPath);

        $updateResponse = $this->put(route('admin.testimonials.update', $testimonial), [
            'student_name' => 'Amani M.',
            'course_name' => 'Forex Education',
            'feedback' => 'Updated feedback with the learner’s permission.',
            'rating' => '5',
            'publication_consent' => '1',
            'is_published' => '1',
            'remove_photo' => '1',
        ]);

        $updateResponse->assertRedirect(route('admin.testimonials.index'));

        $testimonial->refresh();
        $this->assertNull($testimonial->photo_path);
        Storage::disk('public')->assertMissing($photoPath);
    }

    public function test_testimonial_cannot_be_published_without_student_consent(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.testimonials.store'), [
            'student_name' => 'Private Student',
            'course_name' => 'Forex Education',
            'feedback' => 'This feedback is private.',
            'is_published' => '1',
        ]);

        $response->assertSessionHasErrors('publication_consent');
        $this->assertSame(0, StudentTestimonial::query()->count());
    }
}
