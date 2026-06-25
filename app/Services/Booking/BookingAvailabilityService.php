<?php

namespace App\Services\Booking;

use App\Models\AvailabilityBlock;
use App\Models\Yacht;
use App\Services\Tenancy\TenantContext;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use InvalidArgumentException;

class BookingAvailabilityService
{
    public function __construct(
        private readonly TenantContext $tenantContext,
    ) {}

    /**
     * @return Collection<int, AvailabilityBlock>
     */
    public function conflictingBlocks(
        Yacht $yacht,
        CarbonInterface $startsAt,
        CarbonInterface $endsAt,
        ?AvailabilityBlock $ignoreBlock = null,
    ): Collection {
        $this->ensureValidRange($startsAt, $endsAt);

        /** @var Collection<int, AvailabilityBlock> $blocks */
        $blocks = AvailabilityBlock::query()
            ->where('tenant_id', $this->tenantId())
            ->where('yacht_id', $yacht->getKey())
            ->where('starts_at', '<', $endsAt)
            ->where('ends_at', '>', $startsAt)
            ->when($ignoreBlock, fn (Builder $query): Builder => $query->whereKeyNot($ignoreBlock->getKey()))
            ->orderBy('starts_at')
            ->get();

        return $blocks;
    }

    public function hasOverlap(
        Yacht $yacht,
        CarbonInterface $startsAt,
        CarbonInterface $endsAt,
        ?AvailabilityBlock $ignoreBlock = null,
    ): bool {
        return $this->conflictingBlocks($yacht, $startsAt, $endsAt, $ignoreBlock)->isNotEmpty();
    }

    public function isAvailable(
        Yacht $yacht,
        CarbonInterface $startsAt,
        CarbonInterface $endsAt,
    ): bool {
        return $this->conflictingBlocks($yacht, $startsAt, $endsAt)
            ->whereIn('type', [
                AvailabilityBlock::TYPE_UNAVAILABLE,
                AvailabilityBlock::TYPE_MAINTENANCE,
                AvailabilityBlock::TYPE_PRIVATE_BOOKING,
            ])
            ->isEmpty();
    }

    private function tenantId(): int
    {
        $tenantId = $this->tenantContext->id();

        if ($tenantId === null) {
            throw new InvalidArgumentException('Availability checks require an active tenant context.');
        }

        return $tenantId;
    }

    private function ensureValidRange(CarbonInterface $startsAt, CarbonInterface $endsAt): void
    {
        if ($startsAt->greaterThanOrEqualTo($endsAt)) {
            throw new InvalidArgumentException('Availability range must end after it starts.');
        }
    }
}
