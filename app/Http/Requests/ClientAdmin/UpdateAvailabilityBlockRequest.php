<?php

namespace App\Http\Requests\ClientAdmin;

use App\Models\AvailabilityBlock;
use App\Models\Yacht;
use App\Services\Tenancy\TenantContext;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateAvailabilityBlockRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('update', $this->route('availability_block'));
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
                'required',
                Rule::exists(Yacht::class, 'id')->where('tenant_id', $tenantId),
            ],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'type' => [
                'required',
                Rule::in([
                    AvailabilityBlock::TYPE_AVAILABLE,
                    AvailabilityBlock::TYPE_UNAVAILABLE,
                    AvailabilityBlock::TYPE_MAINTENANCE,
                    AvailabilityBlock::TYPE_PRIVATE_BOOKING,
                ]),
            ],
            'reason' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
