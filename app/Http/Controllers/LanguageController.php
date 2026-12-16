<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LanguageController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', Rule::in(['en', 'sw'])],
            'return_to' => ['required', 'string', 'max:2048'],
        ]);

        abort_unless(
            str_starts_with($validated['return_to'], '/')
                && ! str_starts_with($validated['return_to'], '//')
                && ! str_contains($validated['return_to'], '\\')
                && ! str_contains($validated['return_to'], "\r")
                && ! str_contains($validated['return_to'], "\n"),
            422,
        );

        $request->session()->put('locale', $validated['locale']);

        return redirect()->to($validated['return_to']);
    }
}
