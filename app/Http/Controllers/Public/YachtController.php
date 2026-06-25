<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\MediaAsset;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\Yacht;
use App\Services\Tenancy\TenantContext;
use Inertia\Inertia;
use Inertia\Response;

class YachtController extends Controller
{
    public function show(string $tenant_slug, string $slug): Response
    {
        $tenant = app(TenantContext::class)->tenant();

        $yacht = Yacht::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        return Inertia::render('tenant/yacht-show', [
            'tenant' => [
                'name' => $tenant?->name,
                'slug' => $tenant?->slug,
                'branding' => $tenant ? $this->brandingProp($tenant) : null,
            ],
            'yacht' => [
                'id' => $yacht->id,
                'slug' => $yacht->slug,
                'name' => $yacht->name,
                'description' => $yacht->description,
                'location_city' => $yacht->location_city,
                'marina' => $yacht->marina,
                'capacity' => $yacht->capacity,
                'specs' => $yacht->specs ?? [],
                'media' => $yacht->mediaAssets()
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->get()
                    ->map(fn (MediaAsset $asset): array => [
                        'id' => $asset->id,
                        'type' => $asset->type,
                        'url' => $asset->url(),
                        'alt' => $asset->alt ?? [],
                    ])
                    ->all(),
            ],
            'tariffs' => Tariff::query()
                ->where(function ($query) use ($yacht): void {
                    $query
                        ->whereNull('yacht_id')
                        ->orWhere('yacht_id', $yacht->id);
                })
                ->where('status', Tariff::STATUS_ACTIVE)
                ->with('cardMediaAsset')
                ->orderBy('sort_order')
                ->orderBy('id')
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
                ->all(),
        ]);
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
}
