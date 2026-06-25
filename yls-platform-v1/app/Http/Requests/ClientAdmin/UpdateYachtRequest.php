<?php

namespace App\Http\Requests\ClientAdmin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateYachtRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('update', $this->route('yacht'));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $tenant = $this->route('tenant');
        $yacht = $this->route('yacht');

        return [
            'tenant_id' => ['prohibited'],
            'name' => ['required', 'array'],
            'name.en' => ['required', 'string', 'max:140'],
            'description' => ['nullable', 'array'],
            'description.en' => ['nullable', 'string', 'max:3000'],
            'slug' => [
                'required',
                'string',
                'max:160',
                'alpha_dash',
                Rule::unique('yachts', 'slug')
                    ->where('tenant_id', $tenant?->id)
                    ->ignore($yacht?->id),
            ],
            'location_city' => ['required', 'string', 'max:120'],
            'marina' => ['nullable', 'string', 'max:160'],
            'capacity' => ['required', 'integer', 'min:1', 'max:200'],
            'specs' => ['nullable', 'array'],
            'specs.length_m' => ['nullable', 'numeric', 'min:1', 'max:300'],
            'specs.cabins' => ['nullable', 'integer', 'min:0', 'max:50'],
            'specs.crew' => ['nullable', 'integer', 'min:0', 'max:50'],
            'status' => ['required', Rule::in(['draft', 'published', 'archived'])],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'media_file' => [
                'nullable',
                'file',
                'max:51200',
                'mimetypes:image/jpeg,image/png,image/webp',
            ],
        ];
    }
}
