<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMarketQuotesRequest extends FormRequest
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
            'quotes' => ['required', 'array'],
            'quotes.CRDB' => ['required', 'array'],
            'quotes.CRDB.current_price' => ['required_unless:quotes.CRDB.market_status,unavailable', 'nullable', 'numeric', 'min:0', 'decimal:0,4'],
            'quotes.CRDB.price_change' => ['required_unless:quotes.CRDB.market_status,unavailable', 'nullable', 'numeric', 'decimal:0,4'],
            'quotes.CRDB.percent_change' => ['required_unless:quotes.CRDB.market_status,unavailable', 'nullable', 'numeric', 'decimal:0,4'],
            'quotes.CRDB.market_status' => ['required', Rule::in(['open', 'closed', 'delayed', 'unavailable'])],
            'quotes.CRDB.source_name' => ['required_unless:quotes.CRDB.market_status,unavailable', 'nullable', 'string', 'max:120'],
            'quotes.CRDB.source_url' => ['required_unless:quotes.CRDB.market_status,unavailable', 'nullable', 'url', 'max:2048'],
            'quotes.CRDB.quoted_at' => ['required_unless:quotes.CRDB.market_status,unavailable', 'nullable', 'date', 'before_or_equal:now'],
            'quotes.VODA' => ['required', 'array'],
            'quotes.VODA.current_price' => ['required_unless:quotes.VODA.market_status,unavailable', 'nullable', 'numeric', 'min:0', 'decimal:0,4'],
            'quotes.VODA.price_change' => ['required_unless:quotes.VODA.market_status,unavailable', 'nullable', 'numeric', 'decimal:0,4'],
            'quotes.VODA.percent_change' => ['required_unless:quotes.VODA.market_status,unavailable', 'nullable', 'numeric', 'decimal:0,4'],
            'quotes.VODA.market_status' => ['required', Rule::in(['open', 'closed', 'delayed', 'unavailable'])],
            'quotes.VODA.source_name' => ['required_unless:quotes.VODA.market_status,unavailable', 'nullable', 'string', 'max:120'],
            'quotes.VODA.source_url' => ['required_unless:quotes.VODA.market_status,unavailable', 'nullable', 'url', 'max:2048'],
            'quotes.VODA.quoted_at' => ['required_unless:quotes.VODA.market_status,unavailable', 'nullable', 'date', 'before_or_equal:now'],
        ];
    }
}
