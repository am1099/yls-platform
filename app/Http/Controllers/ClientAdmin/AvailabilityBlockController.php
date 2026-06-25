<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientAdmin\StoreAvailabilityBlockRequest;
use App\Http\Requests\ClientAdmin\UpdateAvailabilityBlockRequest;
use App\Models\AvailabilityBlock;
use App\Models\Tenant;
use App\Models\Yacht;
use App\Services\Booking\BookingAvailabilityService;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AvailabilityBlockController extends Controller
{
    public function index(Request $request, Tenant $tenant): Response
    {
        Gate::authorize('viewAny', AvailabilityBlock::class);

        $query = AvailabilityBlock::query()
            ->with('yacht:id,name,slug')
            ->when(
                $request->query('yacht_id') && $request->query('yacht_id') !== 'all',
                fn ($query) => $query->where('yacht_id', $request->query('yacht_id')),
            )
            ->when(
                $request->query('type') && $request->query('type') !== 'all',
                fn ($query) => $query->where('type', $request->query('type')),
            )
            ->where('ends_at', '>=', now()->subDay())
            ->orderBy('starts_at');

        $blocks = $query->paginate(15)->withQueryString();

        return Inertia::render('client-admin/availability/index', [
            'tenant' => $this->tenantProp($tenant),
            'blocks' => [
                'data' => $blocks->getCollection()
                    ->map(fn (AvailabilityBlock $block): array => $this->blockProp($block))
                    ->all(),
                'links' => $blocks->linkCollection()->toArray(),
                'meta' => [
                    'current_page' => $blocks->currentPage(),
                    'last_page' => $blocks->lastPage(),
                    'per_page' => $blocks->perPage(),
                    'total' => $blocks->total(),
                    'from' => $blocks->firstItem(),
                    'to' => $blocks->lastItem(),
                ],
            ],
            'filters' => [
                'yacht_id' => $request->query('yacht_id'),
                'type' => $request->query('type'),
            ],
            'yachts' => $this->yachtOptions(),
            'types' => [
                AvailabilityBlock::TYPE_AVAILABLE,
                AvailabilityBlock::TYPE_UNAVAILABLE,
                AvailabilityBlock::TYPE_MAINTENANCE,
                AvailabilityBlock::TYPE_PRIVATE_BOOKING,
            ],
        ]);
    }

    public function create(Tenant $tenant): Response
    {
        Gate::authorize('create', AvailabilityBlock::class);

        return Inertia::render('client-admin/availability/form', [
            'tenant' => $this->tenantProp($tenant),
            'block' => null,
            'yachts' => $this->yachtOptions(),
        ]);
    }

    public function store(
        StoreAvailabilityBlockRequest $request,
        Tenant $tenant,
        BookingAvailabilityService $availability,
    ): RedirectResponse {
        $validated = $request->validated();
        $yacht = Yacht::query()->findOrFail($validated['yacht_id']);
        $startsAt = CarbonImmutable::parse($validated['starts_at']);
        $endsAt = CarbonImmutable::parse($validated['ends_at']);

        if ($availability->hasOverlap($yacht, $startsAt, $endsAt)) {
            throw ValidationException::withMessages([
                'starts_at' => 'This availability block overlaps an existing block for the selected yacht.',
            ]);
        }

        AvailabilityBlock::query()->create($this->payload($validated));

        return redirect()
            ->route('client.availability.index', $tenant)
            ->with('success', 'Availability block created.');
    }

    public function edit(Tenant $tenant, AvailabilityBlock $availabilityBlock): Response
    {
        Gate::authorize('update', $availabilityBlock);

        return Inertia::render('client-admin/availability/form', [
            'tenant' => $this->tenantProp($tenant),
            'block' => $this->blockProp($availabilityBlock->loadMissing('yacht:id,name,slug')),
            'yachts' => $this->yachtOptions(),
        ]);
    }

    public function update(
        UpdateAvailabilityBlockRequest $request,
        Tenant $tenant,
        AvailabilityBlock $availabilityBlock,
        BookingAvailabilityService $availability,
    ): RedirectResponse {
        $validated = $request->validated();
        $yacht = Yacht::query()->findOrFail($validated['yacht_id']);
        $startsAt = CarbonImmutable::parse($validated['starts_at']);
        $endsAt = CarbonImmutable::parse($validated['ends_at']);

        if ($availability->hasOverlap($yacht, $startsAt, $endsAt, $availabilityBlock)) {
            throw ValidationException::withMessages([
                'starts_at' => 'This availability block overlaps an existing block for the selected yacht.',
            ]);
        }

        $availabilityBlock->update($this->payload($validated));

        return redirect()
            ->route('client.availability.index', $tenant)
            ->with('success', 'Availability block updated.');
    }

    public function destroy(Tenant $tenant, AvailabilityBlock $availabilityBlock): RedirectResponse
    {
        Gate::authorize('delete', $availabilityBlock);

        $availabilityBlock->delete();

        return redirect()
            ->route('client.availability.index', $tenant)
            ->with('success', 'Availability block deleted.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function payload(array $validated): array
    {
        return [
            'yacht_id' => $validated['yacht_id'],
            'starts_at' => CarbonImmutable::parse($validated['starts_at']),
            'ends_at' => CarbonImmutable::parse($validated['ends_at']),
            'type' => $validated['type'],
            'reason' => $validated['reason'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function yachtOptions(): array
    {
        return Yacht::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'name', 'slug'])
            ->map(fn (Yacht $yacht): array => [
                'id' => $yacht->id,
                'name' => $yacht->name['en'] ?? $yacht->slug,
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function blockProp(AvailabilityBlock $block): array
    {
        return [
            'id' => $block->id,
            'yacht_id' => $block->yacht_id,
            'yacht_name' => $block->yacht?->name['en'] ?? null,
            'starts_at' => $block->starts_at?->toISOString(),
            'ends_at' => $block->ends_at?->toISOString(),
            'type' => $block->type,
            'reason' => $block->reason,
            'notes' => $block->notes,
        ];
    }

    /**
     * @return array<string, string>
     */
    private function tenantProp(Tenant $tenant): array
    {
        return [
            'name' => $tenant->name,
            'slug' => $tenant->slug,
        ];
    }
}
