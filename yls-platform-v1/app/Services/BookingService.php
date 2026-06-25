<?php

namespace App\Services;

use App\Models\AvailabilityBlock;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Service;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\Yacht;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BookingService
{
    /**
     * @param  array{
     *     tariff_id:int,
     *     addon_ids?:array<int>,
     *     booking_date:string,
     *     start_time:string,
     *     party_size:int,
     *     customer_name:string,
     *     customer_email:string,
     *     customer_phone?:string|null,
     *     customer_message?:string|null,
     *     locale?:string|null
     * }  $data
     */
    public function createRequest(Tenant $tenant, Yacht $yacht, array $data): Booking
    {
        $tariff = $this->resolveTariff($tenant, $yacht, (int) $data['tariff_id']);
        $addons = $this->resolveAddons($tenant, $data['addon_ids'] ?? []);
        $startsAt = $this->startsAt($tenant, $data['booking_date'], $data['start_time']);
        $endsAt = $startsAt->addHours(max(1, (int) ($tariff->duration_hours ?? 4)));

        if ($this->hasConflict($tenant, $yacht, $startsAt, $endsAt)) {
            throw ValidationException::withMessages([
                'booking_date' => 'This yacht is not available for the selected time.',
            ]);
        }

        return DB::transaction(function () use ($tenant, $yacht, $tariff, $addons, $startsAt, $endsAt, $data): Booking {
            $customer = Customer::withoutGlobalScopes()->updateOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'email' => mb_strtolower((string) $data['customer_email']),
                ],
                [
                    'name' => $data['customer_name'],
                    'phone' => $data['customer_phone'] ?? null,
                    'locale' => $data['locale'] ?? $tenant->default_locale,
                ],
            );

            $addonSnapshots = $this->addonSnapshots($addons, (int) $data['party_size']);
            $estimatedTotal = $this->estimatedTotal($tariff, $addonSnapshots);

            $booking = Booking::query()->create([
                'tenant_id' => $tenant->id,
                'yacht_id' => $yacht->id,
                'customer_id' => $customer->id,
                'tariff_id' => $tariff->id,
                'reference' => $this->generateReference($tenant),
                'status' => Booking::STATUS_PENDING_REVIEW,
                'booking_date' => $startsAt->toDateString(),
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'customer_name' => $data['customer_name'],
                'customer_email' => mb_strtolower((string) $data['customer_email']),
                'customer_phone' => $data['customer_phone'] ?? null,
                'party_size' => $data['party_size'],
                'selected_addons' => $addonSnapshots,
                'estimated_total' => $estimatedTotal,
                'currency' => $tariff->currency,
                'customer_message' => $data['customer_message'] ?? null,
                'locale' => $data['locale'] ?? $tenant->default_locale,
                'status_changed_at' => now(),
            ]);

            foreach ($addonSnapshots as $addon) {
                $booking->addons()->create([
                    'tenant_id' => $tenant->id,
                    'service_id' => $addon['service_id'],
                    'name' => $addon['name'],
                    'unit_price' => $addon['unit_price'],
                    'quantity' => $addon['quantity'],
                    'total' => $addon['total'],
                    'currency' => $addon['currency'],
                    'metadata' => $addon,
                ]);
            }

            return $booking->load(['yacht', 'tariff', 'addons']);
        });
    }

    public function approve(Booking $booking, ?float $depositAmount = null, ?string $adminNote = null): Booking
    {
        $this->ensureStatus($booking, [Booking::STATUS_PENDING_REVIEW], 'Only pending booking requests can be approved.');

        $booking->forceFill([
            'status' => Booking::STATUS_APPROVED_PENDING_DEPOSIT,
            'deposit_amount' => $depositAmount,
            'admin_note' => $adminNote,
            'approved_at' => now(),
            'status_changed_at' => now(),
        ])->save();

        return $booking->refresh();
    }

    public function reject(Booking $booking, string $adminNote): Booking
    {
        $this->ensureStatus($booking, [Booking::STATUS_PENDING_REVIEW], 'Only pending booking requests can be rejected.');

        $booking->forceFill([
            'status' => Booking::STATUS_REJECTED,
            'admin_note' => $adminNote,
            'rejected_at' => now(),
            'status_changed_at' => now(),
        ])->save();

        return $booking->refresh();
    }

    public function hasConflict(Tenant $tenant, Yacht $yacht, CarbonImmutable $startsAt, CarbonImmutable $endsAt): bool
    {
        $blockingTypes = [
            AvailabilityBlock::TYPE_UNAVAILABLE,
            AvailabilityBlock::TYPE_MAINTENANCE,
            AvailabilityBlock::TYPE_PRIVATE_BOOKING,
        ];

        $availabilityConflict = AvailabilityBlock::withoutGlobalScopes()
            ->where('tenant_id', $tenant->id)
            ->where('yacht_id', $yacht->id)
            ->whereIn('type', $blockingTypes)
            ->where('starts_at', '<', $endsAt)
            ->where('ends_at', '>', $startsAt)
            ->exists();

        if ($availabilityConflict) {
            return true;
        }

        return Booking::withoutGlobalScopes()
            ->where('tenant_id', $tenant->id)
            ->where('yacht_id', $yacht->id)
            ->whereNotIn('status', [Booking::STATUS_REJECTED, Booking::STATUS_CANCELLED])
            ->where('starts_at', '<', $endsAt)
            ->where('ends_at', '>', $startsAt)
            ->exists();
    }

    private function resolveTariff(Tenant $tenant, Yacht $yacht, int $tariffId): Tariff
    {
        return Tariff::withoutGlobalScopes()
            ->where('tenant_id', $tenant->id)
            ->where('id', $tariffId)
            ->where('status', Tariff::STATUS_ACTIVE)
            ->where(fn ($query) => $query
                ->whereNull('yacht_id')
                ->orWhere('yacht_id', $yacht->id))
            ->firstOrFail();
    }

    /**
     * @param  array<int>  $addonIds
     * @return Collection<int, Service>
     */
    private function resolveAddons(Tenant $tenant, array $addonIds): Collection
    {
        $ids = collect($addonIds)->map(fn ($id): int => (int) $id)->unique()->values();

        if ($ids->isEmpty()) {
            return collect();
        }

        $addons = Service::withoutGlobalScopes()
            ->where('tenant_id', $tenant->id)
            ->whereIn('id', $ids)
            ->where('status', Service::STATUS_ACTIVE)
            ->where('is_addon', true)
            ->orderBy('sort_order')
            ->get();

        if ($addons->count() !== $ids->count()) {
            throw ValidationException::withMessages([
                'addon_ids' => 'One or more add-ons are unavailable.',
            ]);
        }

        return $addons;
    }

    private function startsAt(Tenant $tenant, string $bookingDate, string $startTime): CarbonImmutable
    {
        return CarbonImmutable::parse("{$bookingDate} {$startTime}", $tenant->timezone);
    }

    /**
     * @param  Collection<int, Service>  $addons
     * @return array<int, array{service_id:int,name:string,unit_price:float,quantity:int,total:float,currency:string,pricing_type:string}>
     */
    private function addonSnapshots(Collection $addons, int $partySize): array
    {
        return $addons
            ->map(function (Service $addon) use ($partySize): array {
                $quantity = $addon->pricing_type === Service::PRICING_PER_PERSON ? $partySize : 1;
                $unitPrice = (float) $addon->price;

                return [
                    'service_id' => $addon->id,
                    'name' => $addon->name['en'] ?? (string) $addon->id,
                    'unit_price' => $unitPrice,
                    'quantity' => $quantity,
                    'total' => round($unitPrice * $quantity, 2),
                    'currency' => $addon->currency,
                    'pricing_type' => $addon->pricing_type,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @param  array<int, array{total:float}>  $addonSnapshots
     */
    private function estimatedTotal(Tariff $tariff, array $addonSnapshots): float
    {
        return round(
            (float) $tariff->price + collect($addonSnapshots)->sum('total'),
            2,
        );
    }

    private function generateReference(Tenant $tenant): string
    {
        do {
            $reference = 'YLS-'.now()->format('ymd').'-'.Str::upper(Str::random(5));
        } while (Booking::withoutGlobalScopes()
            ->where('tenant_id', $tenant->id)
            ->where('reference', $reference)
            ->exists());

        return $reference;
    }

    /**
     * @param  array<int, string>  $allowedStatuses
     */
    private function ensureStatus(Booking $booking, array $allowedStatuses, string $message): void
    {
        if (! in_array($booking->status, $allowedStatuses, true)) {
            throw ValidationException::withMessages([
                'status' => $message,
            ]);
        }
    }
}
