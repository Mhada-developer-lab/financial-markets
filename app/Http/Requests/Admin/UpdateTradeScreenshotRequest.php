<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateTradeScreenshotRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->is_admin ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:160'],
            'instrument' => ['required', 'string', 'max:80'],
            'trade_date' => ['required', 'date', 'before_or_equal:today'],
            'result_summary' => ['required', 'string', 'max:1000'],
            'analysis' => ['required', 'string', 'max:3000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'verification_reference' => ['required', 'string', 'max:2000'],
            'verification_confirmed' => ['accepted'],
            'is_published' => ['sometimes', 'boolean'],
        ];
    }
}
