<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class CeoUserController extends Controller
{
    public function index(): View
    {
        return view('admin.ceo-users.index', [
            'ceoUsers' => User::query()
                ->where('role', 'ceo')
                ->latest('id')
                ->get(),
        ]);
    }

    public function create(): View
    {
        return view('admin.ceo-users.create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:100', 'alpha_dash', 'unique:users,username'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        User::create([
            ...$validated,
            'password' => Hash::make($validated['password']),
            'email_verified_at' => now(),
            'role' => 'ceo',
            'membership_type' => 'free',
            'account_status' => 'active',
            'is_admin' => true,
        ]);

        return redirect()
            ->route('admin.ceo-users.index')
            ->with('status', __('CEO account added.'));
    }
}
