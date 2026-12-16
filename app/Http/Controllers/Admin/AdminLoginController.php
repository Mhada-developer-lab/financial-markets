<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminLoginController extends Controller
{
    public function create(): View|RedirectResponse
    {
        if (Auth::check() && Auth::user()->is_admin) {
            return redirect()->route('admin.dashboard');
        }

        return view('admin.auth.login');
    }

    public function store(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $login = trim($credentials['username']);
        $admin = User::query()
            ->where('is_admin', true)
            ->where(function ($query) use ($login): void {
                $query->where('username', $login)
                    ->orWhere('email', mb_strtolower($login));
            })
            ->first();

        if ($admin === null || ! Auth::attempt([
            'email' => $admin->email,
            'password' => $credentials['password'],
            'is_admin' => true,
        ], $request->boolean('remember'))) {
            return back()
                ->withErrors(['username' => 'Username au password si sahihi.'])
                ->onlyInput('username');
        }

        $request->session()->regenerate();

        return redirect()->intended(route('admin.dashboard'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }
}
