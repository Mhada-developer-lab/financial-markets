<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreStudentTestimonialRequest;
use App\Http\Requests\Admin\UpdateStudentTestimonialRequest;
use App\Models\StudentTestimonial;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class StudentTestimonialController extends Controller
{
    public function index(): View
    {
        return view('admin.testimonials.index', [
            'testimonials' => StudentTestimonial::query()
                ->latest('approved_at')
                ->latest('id')
                ->paginate(12),
        ]);
    }

    public function create(): View
    {
        return view('admin.testimonials.form', [
            'testimonial' => new StudentTestimonial,
        ]);
    }

    public function store(StoreStudentTestimonialRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $photoPath = $request->file('photo')?->storePublicly('student-testimonials', 'public');

        if ($request->hasFile('photo') && $photoPath === false) {
            throw new RuntimeException('The student photo could not be stored.');
        }

        unset($data['photo'], $data['publication_consent'], $data['is_published']);

        StudentTestimonial::create([
            ...$data,
            'photo_path' => $photoPath,
            'publication_consent' => true,
            'is_approved' => true,
            'is_published' => $request->boolean('is_published'),
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
            'created_by' => $request->user()->id,
        ]);

        return redirect()
            ->route('admin.testimonials.index')
            ->with('status', __('Testimonial saved.'));
    }

    public function edit(StudentTestimonial $testimonial): View
    {
        return view('admin.testimonials.form', compact('testimonial'));
    }

    public function update(UpdateStudentTestimonialRequest $request, StudentTestimonial $testimonial): RedirectResponse
    {
        $data = $request->validated();
        $previousPhotoPath = $testimonial->photo_path;

        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->storePublicly('student-testimonials', 'public');

            if ($photoPath === false) {
                throw new RuntimeException('The replacement student photo could not be stored.');
            }

            $data['photo_path'] = $photoPath;
        } elseif ($request->boolean('remove_photo')) {
            $data['photo_path'] = null;
        }

        unset($data['photo'], $data['remove_photo'], $data['publication_consent']);

        $data['publication_consent'] = true;
        $data['is_approved'] = true;
        $data['is_published'] = $request->boolean('is_published');
        $data['approved_at'] = now();
        $data['approved_by'] = $request->user()->id;
        $testimonial->update($data);

        if (
            $previousPhotoPath !== null
            && array_key_exists('photo_path', $data)
            && $previousPhotoPath !== $data['photo_path']
        ) {
            $this->deleteStoredPhoto($previousPhotoPath);
        }

        return redirect()
            ->route('admin.testimonials.index')
            ->with('status', __('Testimonial updated.'));
    }

    public function destroy(StudentTestimonial $testimonial): RedirectResponse
    {
        $photoPath = $testimonial->photo_path;
        $testimonial->delete();

        if ($photoPath !== null) {
            $this->deleteStoredPhoto($photoPath);
        }

        return redirect()
            ->route('admin.testimonials.index')
            ->with('status', __('Testimonial deleted.'));
    }

    private function deleteStoredPhoto(string $photoPath): void
    {
        $disk = Storage::disk('public');

        if ($disk->exists($photoPath) && ! $disk->delete($photoPath)) {
            throw new RuntimeException('The stored student photo could not be deleted.');
        }
    }
}
