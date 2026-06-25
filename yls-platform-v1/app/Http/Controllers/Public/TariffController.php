<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Services\Tenancy\TenantContext;
use Inertia\Inertia;
use Inertia\Response;

class TariffController extends Controller
{
    public function show(string $tenant_slug, Tariff $tariff): Response
    {
        $tenant = app(TenantContext::class)->tenant();

        abort_unless($tariff->status === Tariff::STATUS_ACTIVE, 404);

        $tariff->loadMissing(['yacht:id,name,slug,location_city,marina,capacity,specs', 'cardMediaAsset']);

        return Inertia::render('tenant/tariff-show', [
            'tenant' => [
                'name' => $tenant?->name,
                'slug' => $tenant?->slug,
                'branding' => $tenant ? $this->brandingProp($tenant) : null,
            ],
            'tariff' => [
                'id' => $tariff->id,
                'name' => $tariff->name,
                'description' => $tariff->description,
                'price' => $tariff->price,
                'currency' => $tariff->currency,
                'duration_hours' => $tariff->duration_hours,
                'included_services' => $tariff->included_services ?? [],
                'image_url' => $tariff->cardMediaAsset?->url(),
                'yacht' => $tariff->yacht ? [
                    'slug' => $tariff->yacht->slug,
                    'name' => $tariff->yacht->name,
                    'location_city' => $tariff->yacht->location_city,
                    'marina' => $tariff->yacht->marina,
                    'capacity' => $tariff->yacht->capacity,
                    'specs' => $tariff->yacht->specs ?? [],
                ] : null,
            ],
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
