<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Contracts\View\View;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class UserManagementController extends Controller
{
    public function index(Request $request): View
    {
        $filters = $this->validatedFilters($request);

        return view('admin.users.index', [
            'users' => $this->filteredStudents($filters)
                ->latest('id')
                ->paginate(15)
                ->withQueryString(),
            'studentCount' => $this->students()->count(),
            'filters' => $filters,
        ]);
    }

    public function create(): View
    {
        return view('admin.users.form', [
            'student' => new User([
                'membership_type' => 'free',
                'account_status' => 'active',
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['nullable', 'string', 'max:100', 'alpha_dash', 'unique:users,username'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:20', 'unique:users,phone'],
            'password' => ['required', 'confirmed', PasswordRule::min(12)],
            'membership_type' => ['required', Rule::in(['free', 'premium'])],
            'membership_expires_at' => ['nullable', 'date'],
            'account_status' => ['required', Rule::in(['active', 'blocked'])],
        ]);

        User::create([
            ...$validated,
            'role' => 'student',
            'is_admin' => false,
        ]);

        return redirect()
            ->route('admin.users')
            ->with('status', __('Student account created.'));
    }

    public function show(User $user): View
    {
        $this->ensureStudent($user);

        return view('admin.users.show', ['student' => $user]);
    }

    public function edit(User $user): View
    {
        $this->ensureStudent($user);

        return view('admin.users.form', ['student' => $user]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $this->ensureStudent($user);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => [
                'nullable',
                'string',
                'max:100',
                'alpha_dash',
                Rule::unique('users', 'username')->ignore($user->id),
            ],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'phone' => [
                'nullable',
                'string',
                'max:20',
                Rule::unique('users', 'phone')->ignore($user->id),
            ],
            'membership_type' => ['required', Rule::in(['free', 'premium'])],
            'membership_expires_at' => ['nullable', 'date'],
            'account_status' => ['required', Rule::in(['active', 'blocked'])],
        ]);

        $user->update($validated);

        return redirect()
            ->route('admin.users.show', $user)
            ->with('status', __('Student information updated.'));
    }

    public function destroy(User $user): RedirectResponse
    {
        $this->ensureStudent($user);
        abort_if($user->is(auth()->user()), 403);

        $user->delete();

        return redirect()
            ->route('admin.users')
            ->with('status', __('Student account safely removed from the list.'));
    }

    public function suspend(User $user): RedirectResponse
    {
        $this->ensureStudent($user);
        $user->update(['account_status' => 'blocked']);

        return back()->with('status', __('Student account suspended.'));
    }

    public function activate(User $user): RedirectResponse
    {
        $this->ensureStudent($user);
        $user->update(['account_status' => 'active']);

        return back()->with('status', __('Student account activated.'));
    }

    public function sendPasswordResetLink(User $user): RedirectResponse
    {
        $this->ensureStudent($user);

        $status = Password::sendResetLink(['email' => $user->email]);

        if ($status !== Password::RESET_LINK_SENT) {
            return back()->withErrors([
                'email' => 'Reset link haikutumwa. Jaribu tena baada ya muda mfupi.',
            ]);
        }

        return back()->with('status', __('Password reset link sent to the student’s email address.'));
    }

    public function export(Request $request): StreamedResponse
    {
        $filters = $this->validatedFilters($request);
        $users = $this->filteredStudents($filters)->orderBy('id')->cursor();

        return response()->streamDownload(function () use ($users): void {
            $output = fopen('php://output', 'w');

            if ($output === false) {
                throw new \RuntimeException('The user export stream could not be opened.');
            }

            fwrite($output, "\xEF\xBB\xBF");
            fputcsv($output, [
                'User ID',
                'Full Name',
                'Username',
                'Email',
                'Phone',
                'Registration Date',
                'Membership',
                'Status',
            ]);

            foreach ($users as $user) {
                fputcsv($output, [
                    $user->id,
                    $this->spreadsheetSafe($user->name),
                    $this->spreadsheetSafe($user->username),
                    $this->spreadsheetSafe($user->email),
                    $this->spreadsheetSafe($user->phone),
                    $user->created_at?->toDateTimeString(),
                    $user->membership_type,
                    $user->account_status === 'active' ? 'Active' : 'Suspended',
                ]);
            }

            fclose($output);
        }, 'users-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return array{search?: string, membership?: string, status?: string, registered_from?: string, registered_to?: string}
     */
    private function validatedFilters(Request $request): array
    {
        return $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'membership' => ['nullable', Rule::in(['free', 'premium'])],
            'status' => ['nullable', Rule::in(['active', 'blocked'])],
            'registered_from' => ['nullable', 'date'],
            'registered_to' => ['nullable', 'date', 'after_or_equal:registered_from'],
        ]);
    }

    /**
     * @param  array{search?: string, membership?: string, status?: string, registered_from?: string, registered_to?: string}  $filters
     * @return Builder<User>
     */
    private function filteredStudents(array $filters): Builder
    {
        return $this->students()
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('name', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%');
                });
            })
            ->when($filters['membership'] ?? null, fn (Builder $query, string $membership): Builder => $query->where('membership_type', $membership))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status): Builder => $query->where('account_status', $status))
            ->when($filters['registered_from'] ?? null, fn (Builder $query, string $date): Builder => $query->whereDate('created_at', '>=', $date))
            ->when($filters['registered_to'] ?? null, fn (Builder $query, string $date): Builder => $query->whereDate('created_at', '<=', $date));
    }

    /**
     * @return Builder<User>
     */
    private function students(): Builder
    {
        return User::query()
            ->where('role', 'student')
            ->where('is_admin', false);
    }

    private function ensureStudent(User $user): void
    {
        abort_unless($user->role === 'student' && ! $user->is_admin, 404);
    }

    private function spreadsheetSafe(?string $value): string
    {
        if ($value === null) {
            return '';
        }

        return preg_match('/^[\s]*[=+\-@]/', $value) === 1 ? "'".$value : $value;
    }
}
