<?php

namespace App\Http\Requests\ClientAdmin;

use App\Models\Tenant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateTenantSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('update', $this->route('tenant'));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'default_locale' => ['required', 'string', Rule::in(config('yls.locales'))],
            'timezone' => ['required', 'string', 'max:80'],
            'branding' => ['required', 'array'],
            'branding.contact_email' => ['nullable', 'email:rfc', 'max:255'],
            'branding.contact_phone' => ['nullable', 'string', 'max:40'],
            'branding.marina_address' => ['nullable', 'string', 'max:255'],
            'branding.palette' => ['nullable', 'string', Rule::in(array_keys(config('yls.palettes')))],
            'tenant_id' => ['prohibited'],
            'plan' => ['prohibited'],
            'status' => ['prohibited'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function settingsPayload(Tenant $tenant): array
    {
        $validated = $this->validated();
        $branding = array_filter(
            [
                ...($tenant->branding ?? []),
                ...($validated['branding'] ?? []),
            ],
            fn (mixed $value): bool => $value !== null && $value !== '',
        );

        return [
            'default_locale' => $validated['default_locale'],
            'timezone' => $validated['timezone'],
            'branding' => $branding,
        ];
    }
}
