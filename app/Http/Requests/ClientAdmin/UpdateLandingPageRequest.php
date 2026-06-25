<?php

namespace App\Http\Requests\ClientAdmin;

use App\Models\MediaAsset;
use App\Models\PageSection;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateLandingPageRequest extends FormRequest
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
            'tenant_id' => ['prohibited'],
            'page' => ['required', 'array'],
            'page.title' => ['required', 'array'],
            'page.title.en' => ['required', 'string', 'max:120'],
            'page.status' => ['required', Rule::in(['draft', 'published'])],
            'branding' => ['required', 'array'],
            'branding.palette' => ['required', Rule::in(array_keys(config('yls.palettes', [])))],
            'sections' => ['required', 'array', 'min:1'],
            'sections.*.id' => ['nullable', 'integer'],
            'sections.*.type' => ['required', Rule::in(PageSection::guidedTypes())],
            'sections.*.sort_order' => ['required', 'integer', 'min:1'],
            'sections.*.enabled' => ['required', 'boolean'],
            'sections.*.status' => ['required', Rule::in([PageSection::STATUS_DRAFT, PageSection::STATUS_PUBLISHED])],
            'sections.*.content' => ['required', 'array'],
            'sections.*.settings' => ['nullable', 'array'],
            'sections.*.settings.media_type' => ['nullable', Rule::in([MediaAsset::TYPE_IMAGE, MediaAsset::TYPE_VIDEO])],
            'sections.*.settings.background_media_id' => ['nullable', 'integer'],
            'sections.*.settings.primary_media_id' => ['nullable', 'integer'],
            'sections.*.settings.inset_media_id' => ['nullable', 'integer'],
            'sections.*.settings.map_media_id' => ['nullable', 'integer'],
            'sections.*.settings.cta_label' => ['nullable', 'array'],
            'sections.*.settings.cta_label.en' => ['nullable', 'string', 'max:80'],
            'sections.*.settings.cta_href' => ['nullable', 'string', 'max:255'],
            'sections.*.settings.secondary_cta_label' => ['nullable', 'array'],
            'sections.*.settings.secondary_cta_label.en' => ['nullable', 'string', 'max:80'],
            'sections.*.settings.secondary_cta_href' => ['nullable', 'string', 'max:255'],
            'sections.*.settings.media_side' => ['nullable', Rule::in(['start', 'end'])],
            'sections.*.settings.overlay_strength' => ['nullable', 'numeric', 'min:0', 'max:1'],
            'sections.*.settings.selected_service_ids' => ['nullable', 'array'],
            'sections.*.settings.selected_service_ids.*' => ['integer'],
            'sections.*.settings.selected_tariff_ids' => ['nullable', 'array'],
            'sections.*.settings.selected_tariff_ids.*' => ['integer'],
            'sections.*.settings.testimonials' => ['nullable', 'array', 'max:8'],
            'sections.*.settings.testimonials.*.quote' => ['required_with:sections.*.settings.testimonials', 'array'],
            'sections.*.settings.testimonials.*.quote.en' => ['required_with:sections.*.settings.testimonials', 'string', 'max:500'],
            'sections.*.settings.testimonials.*.author' => ['required_with:sections.*.settings.testimonials', 'string', 'max:120'],
            'sections.*.settings.testimonials.*.detail' => ['nullable', 'string', 'max:120'],
            'sections.*.settings.faqs' => ['nullable', 'array', 'max:12'],
            'sections.*.settings.faqs.*.question' => ['required_with:sections.*.settings.faqs', 'array'],
            'sections.*.settings.faqs.*.question.en' => ['required_with:sections.*.settings.faqs', 'string', 'max:180'],
            'sections.*.settings.faqs.*.answer' => ['required_with:sections.*.settings.faqs', 'array'],
            'sections.*.settings.faqs.*.answer.en' => ['required_with:sections.*.settings.faqs', 'string', 'max:1000'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $mediaIds = collect($this->input('sections', []))
                    ->pluck('settings')
                    ->flatMap(fn (mixed $settings): array => is_array($settings) ? [
                        $settings['background_media_id'] ?? null,
                        $settings['primary_media_id'] ?? null,
                        $settings['inset_media_id'] ?? null,
                        $settings['map_media_id'] ?? null,
                    ] : [])
                    ->filter()
                    ->unique()
                    ->values();

                if ($mediaIds->isNotEmpty()) {
                    $existingCount = MediaAsset::query()
                        ->whereIn('id', $mediaIds)
                        ->count();

                    if ($existingCount !== $mediaIds->count()) {
                        $validator->errors()->add('sections', 'One or more selected media assets are not available for this tenant.');
                    }
                }

                foreach ($this->input('sections', []) as $index => $section) {
                    $settings = $section['settings'] ?? [];

                    if (($settings['media_type'] ?? null) === MediaAsset::TYPE_VIDEO && ($section['type'] ?? null) !== PageSection::TYPE_HERO) {
                        $validator->errors()->add("sections.{$index}.settings.media_type", 'Video backgrounds are only supported for the hero section.');
                    }
                }
            },
        ];
    }
}
