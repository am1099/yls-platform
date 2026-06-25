<?php

namespace App\Http\Requests\ClientAdmin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateMediaAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('update', $this->route('mediaAsset'));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $tenant = $this->route('tenant');

        return [
            'alt' => ['nullable', 'array'],
            'alt.en' => ['nullable', 'string', 'max:180'],
            'caption' => ['nullable', 'string', 'max:240'],
            'yacht_id' => [
                'nullable',
                'integer',
                Rule::exists('yachts', 'id')->where('tenant_id', $tenant?->id),
            ],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'featured' => ['nullable', 'boolean'],
        ];
    }
}
