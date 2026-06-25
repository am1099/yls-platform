<?php

namespace App\Http\Requests\ClientAdmin;

use App\Models\Service;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('update', $this->route('service'));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'tenant_id' => ['prohibited'],
            'name' => ['required', 'array'],
            'name.en' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'array'],
            'description.en' => ['nullable', 'string', 'max:1000'],
            'price' => [
                Rule::requiredIf(fn (): bool => $this->input('pricing_type') !== Service::PRICING_CUSTOM),
                'nullable',
                'numeric',
                'min:0',
                'max:999999.99',
            ],
            'currency' => ['required', Rule::in($this->currencies())],
            'pricing_type' => [
                'required',
                Rule::in([
                    Service::PRICING_FIXED,
                    Service::PRICING_PER_PERSON,
                    Service::PRICING_CUSTOM,
                ]),
            ],
            'is_addon' => ['required', 'boolean'],
            'status' => ['required', Rule::in([Service::STATUS_ACTIVE, Service::STATUS_INACTIVE])],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<int, string>
     */
    private function currencies(): array
    {
        return ['EUR', 'GBP', 'USD', 'AED', 'SAR', 'QAR', 'KWD', 'CHF'];
    }
}
