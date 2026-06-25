<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\MediaAsset;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Service;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\Yacht;
use App\Services\Tenancy\TenantContext;
use Inertia\Inertia;
use Inertia\Response;

class TenantHomeController extends Controller
{
    public function __invoke(): Response
    {
        $tenant = app(TenantContext::class)->tenant();
        $page = $tenant
            ? Page::query()
                ->where('slug', 'home')
                ->where('status', Page::STATUS_PUBLISHED)
                ->first()
            : null;

        return Inertia::render('tenant/home', [
            'tenant' => [
                'name' => $tenant?->name,
                'slug' => $tenant?->slug,
                'branding' => $tenant ? $this->brandingProp($tenant) : null,
            ],
            'services' => $tenant
                ? Service::query()
                    ->where('status', Service::STATUS_ACTIVE)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->limit(6)
                    ->get()
                    ->map(fn (Service $service): array => [
                        'id' => $service->id,
                        'name' => $service->name,
                        'description' => $service->description,
                        'price' => $service->price,
                        'currency' => $service->currency,
                        'pricing_type' => $service->pricing_type,
                    ])
                : [],
            'yachts' => $tenant
                ? Yacht::query()
                    ->where('status', 'published')
                    ->with('mediaAssets')
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->limit(6)
                    ->get()
                    ->map(fn (Yacht $yacht): array => [
                        'id' => $yacht->id,
                        'name' => $this->localized($yacht->name, $tenant) ?: $yacht->slug,
                        'slug' => $yacht->slug,
                        'location' => $yacht->marina ?: $yacht->location_city,
                        'capacity' => $yacht->capacity,
                        'length' => isset($yacht->specs['length_m'])
                            ? "{$yacht->specs['length_m']} m"
                            : null,
                        'imageUrl' => $yacht->mediaAssets
                            ->sortBy([
                                ['sort_order', 'asc'],
                                ['id', 'asc'],
                            ])
                            ->first()?->url(),
                    ])
                : [],
            'tariffs' => $tenant
                ? Tariff::query()
                    ->with('cardMediaAsset')
                    ->where('status', Tariff::STATUS_ACTIVE)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->limit(3)
                    ->get()
                    ->map(fn (Tariff $tariff): array => [
                        'id' => $tariff->id,
                        'name' => $tariff->name,
                        'description' => $tariff->description,
                        'price' => $tariff->price,
                        'currency' => $tariff->currency,
                        'duration_hours' => $tariff->duration_hours,
                        'included_services' => $tariff->included_services ?? [],
                        'image_url' => $tariff->cardMediaAsset?->url(),
                    ])
                : [],
            'sections' => $page
                ? $page->sections()
                    ->where('enabled', true)
                    ->where('status', PageSection::STATUS_PUBLISHED)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->get()
                    ->map(fn (PageSection $section): array => $this->sectionProp($section))
                : [],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function sectionProp(PageSection $section): array
    {
        return [
            'id' => $section->id,
            'type' => $section->type,
            'sort_order' => $section->sort_order,
            'enabled' => $section->enabled,
            'status' => $section->status,
            'content' => $section->content ?? [],
            'settings' => $section->settings ?? [],
            'media' => $this->sectionMediaProp($section),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function sectionMediaProp(PageSection $section): array
    {
        $settings = $section->settings ?? [];
        $fields = [
            'background' => $settings['background_media_id'] ?? null,
            'primary' => $settings['primary_media_id'] ?? null,
            'inset' => $settings['inset_media_id'] ?? null,
            'map' => $settings['map_media_id'] ?? null,
        ];

        return collect($fields)
            ->map(fn (mixed $id): ?MediaAsset => $id ? MediaAsset::query()->find($id) : null)
            ->filter()
            ->map(fn (MediaAsset $asset): array => [
                'id' => $asset->id,
                'type' => $asset->type,
                'url' => $asset->url(),
                'alt' => $asset->alt ?? [],
                'mime_type' => $asset->mime_type,
                'original_name' => $asset->original_name,
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function brandingProp(Tenant $tenant): array
    {
        $paletteKey = $this->normalizePaletteKey($tenant->branding['palette'] ?? null);

        return [
            ...($tenant->branding ?? []),
            'palette' => $paletteKey,
            'palette_values' => config("yls.palettes.{$paletteKey}", config('yls.palettes.deep_mediterranean')),
        ];
    }

    private function normalizePaletteKey(?string $palette): string
    {
        return match ($palette) {
            'marbella_gold' => 'deep_mediterranean',
            'deep_sea_teal' => 'emerald_marina',
            'porto_nero' => 'monaco_night',
            'champagne_sand' => 'marbella_sand',
            'azure_riviera' => 'aegean_blue',
            'pearl_olive' => 'pearl_minimal',
            default => array_key_exists((string) $palette, config('yls.palettes', []))
                ? (string) $palette
                : 'deep_mediterranean',
        };
    }

    /**
     * @param  array<string, string>|null  $value
     */
    private function localized(?array $value, Tenant $tenant): string
    {
        $locale = app()->getLocale();

        return $value[$locale]
            ?? $value[$tenant->default_locale]
            ?? $value['en']
            ?? '';
    }
}
