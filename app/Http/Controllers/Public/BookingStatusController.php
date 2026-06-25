<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Tenant;
use App\Services\Tenancy\TenantContext;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingStatusController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $tenant = app(TenantContext::class)->tenant() ?? abort(404);
        $booking = Booking::query()
            ->with(['yacht', 'tariff', 'addons'])
            ->where('tenant_id', $tenant->id)
            ->where('reference', (string) $request->route('reference'))
            ->firstOrFail();

        return Inertia::render('tenant/booking-status', [
            'tenant' => $this->tenantProp($tenant),
            'booking' => $this->bookingProp($booking),
        ]);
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
    private function bookingProp(Booking $booking): array
    {
        return [
            'reference' => $booking->reference,
            'status' => $booking->status,
            'booking_date' => $booking->booking_date?->toDateString(),
            'starts_at' => $booking->starts_at?->toISOString(),
            'ends_at' => $booking->ends_at?->toISOString(),
            'customer_name' => $booking->customer_name,
            'party_size' => $booking->party_size,
            'estimated_total' => $booking->estimated_total,
            'deposit_amount' => $booking->deposit_amount,
            'currency' => $booking->currency,
            'customer_message' => $booking->customer_message,
            'admin_note' => $booking->admin_note,
            'yacht' => [
                'name' => $booking->yacht?->name,
                'slug' => $booking->yacht?->slug,
            ],
            'tariff' => $booking->tariff ? [
                'name' => $booking->tariff->name,
                'duration_hours' => $booking->tariff->duration_hours,
            ] : null,
            'addons' => $booking->addons
                ->map(fn ($addon): array => [
                    'name' => $addon->name,
                    'quantity' => $addon->quantity,
                    'total' => $addon->total,
                    'currency' => $addon->currency,
                ])
                ->all(),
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
