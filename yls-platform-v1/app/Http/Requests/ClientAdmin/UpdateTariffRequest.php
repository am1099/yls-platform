<?php

namespace App\Http\Requests\ClientAdmin;

use App\Models\Service;
use App\Models\Tariff;
use App\Models\Yacht;
use App\Services\Tenancy\TenantContext;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateTariffRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('update', $this->route('tariff'));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $tenantId = app(TenantContext::class)->id();

        return [
            'tenant_id' => ['prohibited'],
            'yacht_id' => [
                'nullable',
                Rule::exists(Yacht::class, 'id')->where('tenant_id', $tenantId),
            ],
            'name' => ['required', 'array'],
            'name.en' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'array'],
            'description.en' => ['nullable', 'string', 'max:1000'],
            'price' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'currency' => ['required', Rule::in($this->currencies())],
            'duration_hours' => ['nullable', 'integer', 'min:1', 'max:720'],
            'included_service_ids' => ['nullable', 'array'],
            'included_service_ids.*' => [
                'integer',
                Rule::exists(Service::class, 'id')
                    ->where('tenant_id', $tenantId)
                    ->where('status', Service::STATUS_ACTIVE),
            ],
            'status' => ['required', Rule::in([Tariff::STATUS_ACTIVE, Tariff::STATUS_INACTIVE])],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'card_image' => [
                'nullable',
                'file',
                'max:51200',
                'mimetypes:image/jpeg,image/png,image/webp',
            ],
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
