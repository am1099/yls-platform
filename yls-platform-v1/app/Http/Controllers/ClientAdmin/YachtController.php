<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientAdmin\StoreYachtRequest;
use App\Http\Requests\ClientAdmin\UpdateYachtRequest;
use App\Models\Booking;
use App\Models\MediaAsset;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\Yacht;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class YachtController extends Controller
{
    public function index(Request $request, Tenant $tenant): Response
    {
        Gate::authorize('viewAny', Yacht::class);

        $query = Yacht::query()
            ->withCount(['mediaAssets', 'bookings'])
            ->when($request->query('search'), function ($query, string $search): void {
                $query->where(function ($query) use ($search): void {
                    $query
                        ->where('slug', 'like', "%{$search}%")
                        ->orWhere('location_city', 'like', "%{$search}%")
                        ->orWhere('marina', 'like', "%{$search}%")
                        ->orWhere('name->en', 'like', "%{$search}%");
                });
            })
            ->when(
                $request->query('status') && $request->query('status') !== 'all',
                fn ($query) => $query->where('status', $request->query('status')),
            )
            ->orderBy('sort_order')
            ->orderByDesc('updated_at');

        $yachts = $query->paginate(12)->withQueryString();

        return Inertia::render('client-admin/yachts/index', [
            'tenant' => $this->tenantProp($tenant),
            'filters' => [
                'search' => $request->query('search'),
                'status' => $request->query('status'),
            ],
            'statuses' => ['draft', 'published', 'archived'],
            'yachts' => [
                'data' => $yachts->getCollection()
                    ->map(fn (Yacht $yacht): array => $this->yachtListProp($yacht))
                    ->all(),
                'links' => $yachts->linkCollection()->toArray(),
                'meta' => [
                    'current_page' => $yachts->currentPage(),
                    'last_page' => $yachts->lastPage(),
                    'per_page' => $yachts->perPage(),
                    'total' => $yachts->total(),
                    'from' => $yachts->firstItem(),
                    'to' => $yachts->lastItem(),
                ],
            ],
        ]);
    }

    public function create(Tenant $tenant): Response
    {
        Gate::authorize('create', Yacht::class);

        return Inertia::render('client-admin/yachts/form', [
            'tenant' => $this->tenantProp($tenant),
            'yacht' => null,
        ]);
    }

    public function show(Tenant $tenant, Yacht $yacht): Response
    {
        Gate::authorize('view', $yacht);

        return Inertia::render('client-admin/yacht-show', [
            'tenant' => $this->tenantProp($tenant),
            'yacht' => $this->yachtDetailProp($yacht->loadMissing('mediaAssets')),
            'tariffs' => Tariff::query()
                ->where('yacht_id', $yacht->id)
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (Tariff $tariff): array => [
                    'id' => $tariff->id,
                    'name' => $tariff->name,
                    'price' => $tariff->price,
                    'currency' => $tariff->currency,
                    'status' => $tariff->status,
                ]),
            'bookings_count' => Booking::query()
                ->where('yacht_id', $yacht->id)
                ->count(),
        ]);
    }

    public function store(StoreYachtRequest $request, Tenant $tenant): RedirectResponse
    {
        $yacht = Yacht::query()->create($this->payload($request->validated(), $tenant));
        $this->storeYachtMedia($request->file('media_file'), $tenant, $yacht);

        return redirect()
            ->route('client.yachts.show', [$tenant, $yacht])
            ->with('success', 'Yacht created.');
    }

    public function edit(Tenant $tenant, Yacht $yacht): Response
    {
        Gate::authorize('update', $yacht);

        return Inertia::render('client-admin/yachts/form', [
            'tenant' => $this->tenantProp($tenant),
            'yacht' => $this->yachtDetailProp($yacht),
        ]);
    }

    public function update(UpdateYachtRequest $request, Tenant $tenant, Yacht $yacht): RedirectResponse
    {
        $yacht->update($this->payload($request->validated(), $tenant));
        $this->storeYachtMedia($request->file('media_file'), $tenant, $yacht);

        return redirect()
            ->route('client.yachts.show', [$tenant, $yacht])
            ->with('success', 'Yacht updated.');
    }

    public function destroy(Tenant $tenant, Yacht $yacht): RedirectResponse
    {
        Gate::authorize('delete', $yacht);

        if ($yacht->bookings()->exists()) {
            $yacht->update(['status' => 'archived']);

            return redirect()
                ->route('client.yachts.index', $tenant)
                ->with('success', 'Yacht has bookings, so it was archived instead of deleted.');
        }

        $yacht->delete();

        return redirect()
            ->route('client.yachts.index', $tenant)
            ->with('success', 'Yacht deleted.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function payload(array $validated, Tenant $tenant): array
    {
        return [
            'tenant_id' => $tenant->id,
            'name' => $validated['name'],
            'slug' => $validated['slug'],
            'description' => $validated['description'] ?? null,
            'location_city' => $validated['location_city'],
            'marina' => $validated['marina'] ?? null,
            'capacity' => $validated['capacity'],
            'specs' => array_filter($validated['specs'] ?? [], fn ($value): bool => $value !== null && $value !== ''),
            'status' => $validated['status'],
            'sort_order' => $validated['sort_order'] ?? 0,
        ];
    }

    private function storeYachtMedia(?UploadedFile $file, Tenant $tenant, Yacht $yacht): void
    {
        if (! $file instanceof UploadedFile) {
            return;
        }

        MediaAsset::query()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'path' => $file->store("tenants/{$tenant->id}/media", 'public'),
            'disk' => 'public',
            'alt' => ['en' => $yacht->name['en'] ?? $yacht->slug],
            'type' => MediaAsset::TYPE_IMAGE,
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'original_name' => $file->getClientOriginalName(),
            'metadata' => [
                'caption' => null,
                'featured' => ! $yacht->mediaAssets()->exists(),
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function yachtListProp(Yacht $yacht): array
    {
        return [
            'id' => $yacht->id,
            'slug' => $yacht->slug,
            'name' => $yacht->name['en'] ?? $yacht->slug,
            'location_city' => $yacht->location_city,
            'marina' => $yacht->marina,
            'capacity' => $yacht->capacity,
            'status' => $yacht->status,
            'media_count' => $yacht->media_assets_count,
            'bookings_count' => $yacht->bookings_count,
            'updated_at' => $yacht->updated_at?->toISOString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function yachtDetailProp(Yacht $yacht): array
    {
        return [
            'id' => $yacht->id,
            'slug' => $yacht->slug,
            'name' => $yacht->name,
            'description' => $yacht->description,
            'location_city' => $yacht->location_city,
            'marina' => $yacht->marina,
            'capacity' => $yacht->capacity,
            'specs' => $yacht->specs ?? [],
            'status' => $yacht->status,
            'sort_order' => $yacht->sort_order,
            'updated_at' => $yacht->updated_at?->toISOString(),
            'media' => $yacht->mediaAssets()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (MediaAsset $asset): array => [
                    'id' => $asset->id,
                    'type' => $asset->type,
                    'url' => $asset->url(),
                    'alt' => $asset->alt ?? [],
                    'caption' => $asset->metadata['caption'] ?? null,
                    'featured' => (bool) ($asset->metadata['featured'] ?? false),
                    'sort_order' => $asset->sort_order,
                    'original_name' => $asset->original_name,
                    'mime_type' => $asset->mime_type,
                    'size' => $asset->size,
                ]),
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
            'public_url' => $this->publicUrl($tenant),
        ];
    }

    private function publicUrl(Tenant $tenant): string
    {
        if ($tenant->primary_domain) {
            return sprintf('%s://%s', parse_url(config('app.url'), PHP_URL_SCHEME) ?: 'https', $tenant->primary_domain);
        }

        $appUrl = config('app.url');
        $scheme = parse_url($appUrl, PHP_URL_SCHEME) ?: 'https';
        $port = parse_url($appUrl, PHP_URL_PORT);
        $host = $tenant->slug.'.'.config('yls.domains.tenant_root');

        return $scheme.'://'.$host.($port ? ':'.$port : '');
    }
}
