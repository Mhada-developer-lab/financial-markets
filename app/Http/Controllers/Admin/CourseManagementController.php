<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Contracts\View\View;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use RuntimeException;
use Throwable;

class CourseManagementController extends Controller
{
    public function index(Request $request): View
    {
        return $this->listing($request);
    }

    public function freeCourses(Request $request): View
    {
        return $this->listing($request, 'free');
    }

    public function premiumCourses(Request $request): View
    {
        return $this->listing($request, 'premium');
    }

    public function create(Request $request): View
    {
        $type = $request->query('type', 'free');
        abort_unless(in_array($type, ['free', 'premium'], true), 404);

        return view('admin.courses.form', [
            'course' => new Course([
                'type' => $type,
                'currency' => 'TZS',
                'level' => 'beginner',
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatedCourseData($request);
        $thumbnailPath = null;

        try {
            $course = DB::transaction(function () use ($request, $validated, &$thumbnailPath): Course {
                $course = Course::create([
                    ...$validated,
                    'slug' => $this->uniqueSlug($validated['title']),
                    'thumbnail_path' => null,
                    'is_published' => $request->boolean('is_published'),
                    'created_by' => $request->user()->id,
                ]);

                if ($request->hasFile('thumbnail')) {
                    $thumbnailPath = $request->file('thumbnail')->storePublicly('courses/thumbnails', 'public');

                    if ($thumbnailPath === false) {
                        throw new RuntimeException('The course thumbnail could not be stored.');
                    }

                    $course->update(['thumbnail_path' => $thumbnailPath]);
                }

                return $course;
            });
        } catch (Throwable $exception) {
            if ($thumbnailPath !== null && $thumbnailPath !== false) {
                Storage::disk('public')->delete($thumbnailPath);
            }

            throw $exception;
        }

        return redirect()
            ->route('admin.courses.edit', $course)
            ->with('status', __('Course created.'));
    }

    public function edit(Course $course): View
    {
        return view('admin.courses.form', compact('course'));
    }

    public function update(Request $request, Course $course): RedirectResponse
    {
        $validated = $this->validatedCourseData($request);
        $previousThumbnailPath = $course->thumbnail_path;
        $thumbnailPath = null;

        try {
            DB::transaction(function () use ($request, $course, $validated, &$thumbnailPath): void {
                if ($request->hasFile('thumbnail')) {
                    $thumbnailPath = $request->file('thumbnail')->storePublicly('courses/thumbnails', 'public');

                    if ($thumbnailPath === false) {
                        throw new RuntimeException('The replacement course thumbnail could not be stored.');
                    }
                }

                $course->update([
                    ...$validated,
                    'thumbnail_path' => $thumbnailPath ?? $course->thumbnail_path,
                    'is_published' => $request->boolean('is_published'),
                ]);
            });
        } catch (Throwable $exception) {
            if ($thumbnailPath !== null && $thumbnailPath !== false) {
                Storage::disk('public')->delete($thumbnailPath);
            }

            throw $exception;
        }

        if ($thumbnailPath !== null && $previousThumbnailPath !== null) {
            $this->deleteStoredThumbnail($previousThumbnailPath);
        }

        return redirect()
            ->route('admin.courses.edit', $course)
            ->with('status', __('Course details updated.'));
    }

    public function destroy(Course $course): RedirectResponse
    {
        $course->delete();

        return redirect()
            ->route('admin.courses')
            ->with('status', __('Course safely removed from the list.'));
    }

    private function listing(Request $request, ?string $courseType = null): View
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['published', 'draft'])],
            'type' => $courseType === null
                ? ['nullable', Rule::in(['free', 'premium'])]
                : ['prohibited'],
        ]);

        $type = $courseType ?? ($filters['type'] ?? null);
        $query = Course::query()
            ->when($type, fn (Builder $query, string $type): Builder => $query->where('type', $type))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status): Builder => $query->where('is_published', $status === 'published'))
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('title', 'like', '%'.$search.'%')
                        ->orWhere('category', 'like', '%'.$search.'%')
                        ->orWhere('instructor_name', 'like', '%'.$search.'%');
                });
            });

        return view('admin.courses.index', [
            'courses' => (clone $query)
                ->with('creator:id,name')
                ->latest('id')
                ->paginate(12)
                ->withQueryString(),
            'courseCount' => Course::query()->count(),
            'freeCourseCount' => Course::query()->where('type', 'free')->count(),
            'premiumCourseCount' => Course::query()->where('type', 'premium')->count(),
            'publishedCourseCount' => Course::query()->published()->count(),
            'filters' => $filters,
            'courseType' => $courseType,
        ]);
    }

    /**
     * @return array{
     *     title: string,
     *     category: string,
     *     description: string,
     *     instructor_name: string,
     *     level: string,
     *     type: string,
     *     price: float|int|string,
     *     discount_price?: float|int|string|null,
     *     currency: string,
     *     duration_minutes?: int|null,
     *     learning_objectives?: string|null,
     *     requirements?: string|null
     * }
     */
    private function validatedCourseData(Request $request): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string', 'max:10000'],
            'instructor_name' => ['required', 'string', 'max:150'],
            'level' => ['required', Rule::in(['beginner', 'intermediate', 'advanced'])],
            'type' => ['required', Rule::in(['free', 'premium'])],
            'price' => [
                'required',
                'numeric',
                'min:'.($request->input('type') === 'premium' ? '0.01' : '0'),
                'max:999999999',
            ],
            'discount_price' => ['nullable', 'numeric', 'gt:0', 'lte:price'],
            'currency' => ['required', Rule::in(['TZS', 'USD'])],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'learning_objectives' => ['nullable', 'string', 'max:5000'],
            'requirements' => ['nullable', 'string', 'max:5000'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:2048'],
        ]);

        if ($validated['type'] === 'free') {
            $validated['price'] = 0;
            $validated['discount_price'] = null;
        }

        unset($validated['thumbnail']);

        return $validated;
    }

    private function uniqueSlug(string $title): string
    {
        $baseSlug = Str::slug($title) ?: 'course';
        $slug = $baseSlug;
        $suffix = 1;

        while (Course::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }

    private function deleteStoredThumbnail(string $thumbnailPath): void
    {
        $disk = Storage::disk('public');

        if ($disk->exists($thumbnailPath) && ! $disk->delete($thumbnailPath)) {
            throw new RuntimeException('The previous course thumbnail could not be deleted.');
        }
    }
}
