<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientAdmin\StoreTariffRequest;
use App\Http\Requests\ClientAdmin\UpdateTariffRequest;
use App\Models\MediaAsset;
use App\Models\Service;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\Yacht;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TariffController extends Controller
{
    public function index(Request $request, Tenant $tenant): Response
    {
        Gate::authorize('viewAny', Tariff::class);

        $query = Tariff::query()
            ->with(['yacht:id,name,slug', 'cardMediaAsset'])
            ->when($request->query('search'), function ($query, string $search): void {
                $query->where(function ($query) use ($search): void {
                    $query
                        ->where('name->en', 'like', "%{$search}%")
                        ->orWhere('description->en', 'like', "%{$search}%");
                });
            })
            ->when(
                $request->query('status') && $request->query('status') !== 'all',
                fn ($query) => $query->where('status', $request->query('status')),
            )
            ->when(
                $request->query('yacht_id') && $request->query('yacht_id') !== 'all',
                fn ($query) => $query->where('yacht_id', $request->query('yacht_id')),
            )
            ->orderBy('sort_order')
            ->orderByDesc('updated_at');

        $tariffs = $query->paginate(15)->withQueryString();

        return Inertia::render('client-admin/tariffs/index', [
            'tenant' => $this->tenantProp($tenant),
            'tariffs' => [
                'data' => $tariffs->getCollection()
                    ->map(fn (Tariff $tariff): array => $this->tariffProp($tariff))
                    ->all(),
                'links' => $tariffs->linkCollection()->toArray(),
                'meta' => [
                    'current_page' => $tariffs->currentPage(),
                    'last_page' => $tariffs->lastPage(),
                    'per_page' => $tariffs->perPage(),
                    'total' => $tariffs->total(),
                    'from' => $tariffs->firstItem(),
                    'to' => $tariffs->lastItem(),
                ],
            ],
            'filters' => [
                'search' => $request->query('search'),
                'status' => $request->query('status'),
                'yacht_id' => $request->query('yacht_id'),
            ],
            'yachts' => $this->yachtOptions(),
        ]);
    }

    public function create(Tenant $tenant): Response
    {
        Gate::authorize('create', Tariff::class);

        return Inertia::render('client-admin/tariffs/form', [
            'tenant' => $this->tenantProp($tenant),
            'tariff' => null,
            'yachts' => $this->yachtOptions(),
            'services' => $this->serviceOptions(),
        ]);
    }

    public function store(StoreTariffRequest $request, Tenant $tenant): RedirectResponse
    {
        $tariff = Tariff::query()->create($this->payload($request->validated()));
        $this->attachCardImage($request->file('card_image'), $tenant, $tariff);

        return redirect()
            ->route('client.tariffs.index', $tenant)
            ->with('success', 'Tariff created.');
    }

    public function edit(Tenant $tenant, Tariff $tariff): Response
    {
        Gate::authorize('update', $tariff);

        return Inertia::render('client-admin/tariffs/form', [
            'tenant' => $this->tenantProp($tenant),
            'tariff' => $this->tariffProp(
                $tariff->loadMissing(['yacht:id,name,slug', 'cardMediaAsset']),
            ),
            'yachts' => $this->yachtOptions(),
            'services' => $this->serviceOptions(),
        ]);
    }

    public function update(UpdateTariffRequest $request, Tenant $tenant, Tariff $tariff): RedirectResponse
    {
        $tariff->update($this->payload($request->validated()));
        $this->attachCardImage($request->file('card_image'), $tenant, $tariff);

        return redirect()
            ->route('client.tariffs.index', $tenant)
            ->with('success', 'Tariff updated.');
    }

    public function destroy(Tenant $tenant, Tariff $tariff): RedirectResponse
    {
        Gate::authorize('delete', $tariff);

        $tariff->delete();

        return redirect()
            ->route('client.tariffs.index', $tenant)
            ->with('success', 'Tariff deleted.');
    }

    public function toggleStatus(Tenant $tenant, Tariff $tariff): RedirectResponse
    {
        Gate::authorize('update', $tariff);

        $tariff->update([
            'status' => $tariff->status === Tariff::STATUS_ACTIVE
                ? Tariff::STATUS_INACTIVE
                : Tariff::STATUS_ACTIVE,
        ]);

        return redirect()
            ->back()
            ->with('success', 'Tariff status updated.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function payload(array $validated): array
    {
        return [
            'yacht_id' => $validated['yacht_id'] ?? null,
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'price' => $validated['price'],
            'currency' => strtoupper((string) $validated['currency']),
            'duration_hours' => $validated['duration_hours'] ?? null,
            'included_services' => $this->includedServiceLabels($validated['included_service_ids'] ?? []),
            'status' => $validated['status'],
            'sort_order' => $validated['sort_order'] ?? 0,
        ];
    }

    private function attachCardImage(?UploadedFile $file, Tenant $tenant, Tariff $tariff): void
    {
        if (! $file instanceof UploadedFile) {
            return;
        }

        $asset = MediaAsset::query()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $tariff->yacht_id,
            'path' => $file->store("tenants/{$tenant->id}/media", 'public'),
            'disk' => 'public',
            'alt' => ['en' => $tariff->name['en'] ?? 'Charter package'],
            'type' => MediaAsset::TYPE_IMAGE,
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'original_name' => $file->getClientOriginalName(),
            'metadata' => [
                'caption' => null,
                'featured' => false,
                'usage' => 'tariff_card',
            ],
        ]);

        $tariff->forceFill(['card_media_asset_id' => $asset->id])->save();
    }

    /**
     * @param  array<int, int|string>  $ids
     * @return array<int, string>
     */
    private function includedServiceLabels(array $ids): array
    {
        if ($ids === []) {
            return [];
        }

        return Service::query()
            ->whereIn('id', $ids)
            ->where('status', Service::STATUS_ACTIVE)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Service $service): string => $service->name['en'] ?? (string) $service->id)
            ->all();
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
     * @return array<int, array<string, mixed>>
     */
    private function serviceOptions(): array
    {
        return Service::query()
            ->where('status', Service::STATUS_ACTIVE)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'name', 'price', 'currency', 'pricing_type'])
            ->map(fn (Service $service): array => [
                'id' => $service->id,
                'name' => $service->name['en'] ?? (string) $service->id,
                'price' => $service->price,
                'currency' => $service->currency,
                'pricing_type' => $service->pricing_type,
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function tariffProp(Tariff $tariff): array
    {
        return [
            'id' => $tariff->id,
            'yacht_id' => $tariff->yacht_id,
            'yacht_name' => $tariff->yacht?->name['en'] ?? null,
            'image_url' => $tariff->cardMediaAsset?->url(),
            'name' => $tariff->name,
            'description' => $tariff->description,
            'price' => $tariff->price,
            'currency' => $tariff->currency,
            'duration_hours' => $tariff->duration_hours,
            'included_services' => $tariff->included_services ?? [],
            'included_service_ids' => $this->includedServiceIds($tariff->included_services ?? []),
            'status' => $tariff->status,
            'sort_order' => $tariff->sort_order,
            'updated_at' => $tariff->updated_at?->toISOString(),
        ];
    }

    /**
     * @param  array<int, string>  $labels
     * @return array<int, int>
     */
    private function includedServiceIds(array $labels): array
    {
        if ($labels === []) {
            return [];
        }

        return Service::query()
            ->where('status', Service::STATUS_ACTIVE)
            ->get(['id', 'name'])
            ->filter(fn (Service $service): bool => in_array($service->name['en'] ?? '', $labels, true))
            ->pluck('id')
            ->all();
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
