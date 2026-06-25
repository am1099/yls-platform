<?php

namespace App\Http\Requests\ClientAdmin;

use App\Models\MediaAsset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class StoreMediaAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('create', MediaAsset::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $tenant = $this->route('tenant');

        return [
            'tenant_id' => ['prohibited'],
            'yacht_id' => [
                'nullable',
                'integer',
                Rule::exists('yachts', 'id')->where('tenant_id', $tenant?->id),
            ],
            'file' => [
                'required',
                'file',
                'max:51200',
                'mimetypes:image/jpeg,image/png,image/webp,video/mp4,video/webm',
            ],
            'type' => ['nullable', Rule::in([MediaAsset::TYPE_IMAGE, MediaAsset::TYPE_VIDEO])],
            'alt' => ['nullable', 'array'],
            'alt.en' => ['nullable', 'string', 'max:180'],
            'caption' => ['nullable', 'string', 'max:240'],
            'redirect_to' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.uploaded' => 'The media file could not be uploaded because PHP rejected the request before validation. Restart the Laravel server with composer run dev so the 64 MB upload limit is active, then upload a JPEG, PNG, WebP, MP4, or WebM under 50 MB.',
            'file.max' => 'Media files must be 50 MB or smaller.',
            'file.mimetypes' => 'Upload a JPEG, PNG, WebP, MP4, or WebM file.',
        ];
    }
}
