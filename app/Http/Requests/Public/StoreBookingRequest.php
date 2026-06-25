<?php

namespace App\Http\Requests\Public;

use App\Models\Tariff;
use App\Services\Tenancy\TenantContext;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $tenant = app(TenantContext::class)->tenant();

        return [
            'tariff_id' => [
                'required',
                'integer',
                Rule::exists('tariffs', 'id')
                    ->where('tenant_id', $tenant?->id)
                    ->where('status', Tariff::STATUS_ACTIVE),
            ],
            'addon_ids' => ['nullable', 'array'],
            'addon_ids.*' => ['integer'],
            'booking_date' => ['required', 'date', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'party_size' => ['required', 'integer', 'min:1', 'max:100'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_email' => ['required', 'email:rfc', 'max:255'],
            'customer_phone' => ['nullable', 'string', 'max:40'],
            'customer_message' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
