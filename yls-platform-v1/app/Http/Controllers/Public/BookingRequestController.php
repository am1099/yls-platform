<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreBookingRequest;
use App\Models\Service;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\Yacht;
use App\Services\BookingService;
use App\Services\Tenancy\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingRequestController extends Controller
{
    public function create(Request $request): Response
    {
        $tenant = $this->tenant();
        $yachtModel = $this->resolveYacht($tenant, (string) $request->route('yacht'));

        return Inertia::render('tenant/booking-request', [
            'tenant' => $this->tenantProp($tenant),
            'yacht' => $this->yachtProp($yachtModel),
            'tariffs' => Tariff::query()
                ->where('tenant_id', $tenant->id)
                ->where('status', Tariff::STATUS_ACTIVE)
                ->where(fn ($query) => $query
                    ->whereNull('yacht_id')
                    ->orWhere('yacht_id', $yachtModel->id))
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Tariff $tariff): array => $this->tariffProp($tariff)),
            'addons' => Service::query()
                ->where('tenant_id', $tenant->id)
                ->where('status', Service::STATUS_ACTIVE)
                ->where('is_addon', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Service $service): array => $this->addonProp($service)),
        ]);
    }

    public function store(StoreBookingRequest $request, BookingService $bookings): RedirectResponse
    {
        $tenant = $this->tenant();
        $yachtModel = $this->resolveYacht($tenant, (string) $request->route('yacht'));

        $booking = $bookings->createRequest($tenant, $yachtModel, [
            ...$request->validated(),
            'locale' => app()->getLocale(),
        ]);

        return redirect($this->statusPath($booking->reference))
            ->with('success', 'Booking request received. We will review it shortly.');
    }

    private function tenant(): Tenant
    {
        return app(TenantContext::class)->tenant() ?? abort(404);
    }

    private function resolveYacht(Tenant $tenant, string $slug): Yacht
    {
        return Yacht::withoutGlobalScopes()
            ->where('tenant_id', $tenant->id)
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();
    }

    /**
     * @return array<string, mixed>
     */
    private function tenantProp(Tenant $tenant): array
    {
        $paletteKey = $this->normalizePaletteKey($tenant->branding['palette'] ?? null);

        return [
            'name' => $tenant->name,
            'slug' => $tenant->slug,
            'branding' => [
                ...($tenant->branding ?? []),
                'palette' => $paletteKey,
                'palette_values' => config("yls.palettes.{$paletteKey}", config('yls.palettes.deep_mediterranean')),
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function yachtProp(Yacht $yacht): array
    {
        return [
            'id' => $yacht->id,
            'slug' => $yacht->slug,
            'name' => $yacht->name,
            'description' => $yacht->description,
            'location_city' => $yacht->location_city,
            'marina' => $yacht->marina,
            'capacity' => $yacht->capacity,
            'specs' => $yacht->specs,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function tariffProp(Tariff $tariff): array
    {
        return [
            'id' => $tariff->id,
            'name' => $tariff->name,
            'description' => $tariff->description,
            'price' => $tariff->price,
            'currency' => $tariff->currency,
            'duration_hours' => $tariff->duration_hours,
            'included_services' => $tariff->included_services ?? [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function addonProp(Service $service): array
    {
        return [
            'id' => $service->id,
            'name' => $service->name,
            'description' => $service->description,
            'price' => $service->price,
            'currency' => $service->currency,
            'pricing_type' => $service->pricing_type,
        ];
    }

    private function statusPath(string $reference): string
    {
        $locale = app()->getLocale();

        return $locale === 'en'
            ? "/booking/{$reference}"
            : "/{$locale}/booking/{$reference}";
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
