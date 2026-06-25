<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientAdmin\StoreMediaAssetRequest;
use App\Http\Requests\ClientAdmin\UpdateMediaAssetRequest;
use App\Models\MediaAsset;
use App\Models\Tenant;
use App\Models\Yacht;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class MediaAssetController extends Controller
{
    public function index(Request $request, Tenant $tenant): JsonResponse|Response
    {
        Gate::authorize('viewAny', MediaAsset::class);

        $query = MediaAsset::query()
            ->with('yacht:id,name,slug')
            ->when(
                $request->query('type') && $request->query('type') !== 'all',
                fn ($query) => $query->where('type', $request->query('type')),
            )
            ->when(
                $request->query('yacht_id') && $request->query('yacht_id') !== 'all',
                fn ($query) => $query->where('yacht_id', $request->query('yacht_id')),
            )
            ->when($request->query('search'), function ($query, string $search): void {
                $query->where(function ($query) use ($search): void {
                    $query
                        ->where('original_name', 'like', "%{$search}%")
                        ->orWhere('mime_type', 'like', "%{$search}%")
                        ->orWhere('metadata->caption', 'like', "%{$search}%")
                        ->orWhere('alt->en', 'like', "%{$search}%");
                });
            })
            ->orderBy('sort_order')
            ->latest();

        if ($request->expectsJson()) {
            return response()->json([
                'media' => $query
                    ->get()
                    ->map(fn (MediaAsset $asset): array => $this->mediaProp($asset)),
            ]);
        }

        $assets = $query->paginate(24)->withQueryString();

        return Inertia::render('client-admin/media-assets/index', [
            'tenant' => $this->tenantProp($tenant),
            'assets' => [
                'data' => $assets->getCollection()
                    ->map(fn (MediaAsset $asset): array => $this->mediaProp($asset))
                    ->all(),
                'links' => $assets->linkCollection()->toArray(),
                'meta' => [
                    'current_page' => $assets->currentPage(),
                    'last_page' => $assets->lastPage(),
                    'per_page' => $assets->perPage(),
                    'total' => $assets->total(),
                    'from' => $assets->firstItem(),
                    'to' => $assets->lastItem(),
                ],
            ],
            'filters' => [
                'type' => $request->query('type'),
                'yacht_id' => $request->query('yacht_id'),
                'search' => $request->query('search'),
            ],
            'yachts' => $this->yachtOptions(),
        ]);
    }

    public function store(StoreMediaAssetRequest $request, Tenant $tenant): RedirectResponse
    {
        /** @var UploadedFile $file */
        $file = $request->file('file');
        $type = str_starts_with((string) $file->getMimeType(), 'video/')
            ? MediaAsset::TYPE_VIDEO
            : MediaAsset::TYPE_IMAGE;

        MediaAsset::query()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $request->validated('yacht_id'),
            'path' => $file->store("tenants/{$tenant->id}/media", 'public'),
            'disk' => 'public',
            'alt' => $request->validated('alt') ?? [],
            'type' => $type,
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'original_name' => $file->getClientOriginalName(),
            'metadata' => [
                'caption' => $request->validated('caption'),
                'featured' => false,
            ],
        ]);

        return redirect()
            ->to($this->safeRedirectPath($request, $tenant))
            ->with('success', 'Media uploaded.');
    }

    public function update(UpdateMediaAssetRequest $request, Tenant $tenant, MediaAsset $mediaAsset): RedirectResponse
    {
        Gate::authorize('update', $mediaAsset);

        $metadata = $mediaAsset->metadata ?? [];
        $featured = (bool) $request->validated('featured', false);
        $yachtId = $request->validated('yacht_id');

        if ($featured && $yachtId) {
            MediaAsset::query()
                ->where('yacht_id', $yachtId)
                ->whereKeyNot($mediaAsset->id)
                ->get()
                ->each(function (MediaAsset $asset): void {
                    $asset->update([
                        'metadata' => [
                            ...($asset->metadata ?? []),
                            'featured' => false,
                        ],
                    ]);
                });
        }

        $mediaAsset->update([
            'yacht_id' => $yachtId,
            'alt' => $request->validated('alt') ?? [],
            'sort_order' => $request->validated('sort_order') ?? 0,
            'metadata' => [
                ...$metadata,
                'caption' => $request->validated('caption'),
                'featured' => $featured,
            ],
        ]);

        return redirect()
            ->back()
            ->with('success', 'Media updated.');
    }

    public function destroy(Tenant $tenant, MediaAsset $mediaAsset): RedirectResponse
    {
        Gate::authorize('delete', $mediaAsset);

        Storage::disk($mediaAsset->disk ?? 'public')->delete($mediaAsset->path);
        $mediaAsset->delete();

        return redirect()
            ->back()
            ->with('success', 'Media deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function mediaProp(MediaAsset $asset): array
    {
        return [
            'id' => $asset->id,
            'type' => $asset->type,
            'url' => $asset->url(),
            'alt' => $asset->alt ?? [],
            'caption' => $asset->metadata['caption'] ?? null,
            'featured' => (bool) ($asset->metadata['featured'] ?? false),
            'yacht_id' => $asset->yacht_id,
            'yacht_name' => $asset->yacht?->name['en'] ?? null,
            'mime_type' => $asset->mime_type,
            'size' => $asset->size,
            'original_name' => $asset->original_name,
            'sort_order' => $asset->sort_order,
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
     * @return array<string, string>
     */
    private function tenantProp(Tenant $tenant): array
    {
        return [
            'name' => $tenant->name,
            'slug' => $tenant->slug,
        ];
    }

    private function safeRedirectPath(StoreMediaAssetRequest $request, Tenant $tenant): string
    {
        $fallback = route('client.landing.edit', $tenant, absolute: false);
        $redirectTo = $request->validated('redirect_to');

        if (! is_string($redirectTo)) {
            return $fallback;
        }

        $clientPrefix = "/client/{$tenant->slug}/";

        if (! str_starts_with($redirectTo, $clientPrefix)) {
            return $fallback;
        }

        return $redirectTo;
    }
}
