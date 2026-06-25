<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientAdmin\StoreServiceRequest;
use App\Http\Requests\ClientAdmin\UpdateServiceRequest;
use App\Models\Service;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(Request $request, Tenant $tenant): Response
    {
        Gate::authorize('viewAny', Service::class);

        $query = Service::query()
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
                $request->query('pricing_type') && $request->query('pricing_type') !== 'all',
                fn ($query) => $query->where('pricing_type', $request->query('pricing_type')),
            )
            ->orderBy('sort_order')
            ->orderByDesc('updated_at');

        $services = $query->paginate(15)->withQueryString();

        return Inertia::render('client-admin/services/index', [
            'tenant' => $this->tenantProp($tenant),
            'services' => [
                'data' => $services->getCollection()
                    ->map(fn (Service $service): array => $this->serviceProp($service))
                    ->all(),
                'links' => $services->linkCollection()->toArray(),
                'meta' => [
                    'current_page' => $services->currentPage(),
                    'last_page' => $services->lastPage(),
                    'per_page' => $services->perPage(),
                    'total' => $services->total(),
                    'from' => $services->firstItem(),
                    'to' => $services->lastItem(),
                ],
            ],
            'filters' => [
                'search' => $request->query('search'),
                'status' => $request->query('status'),
                'pricing_type' => $request->query('pricing_type'),
            ],
        ]);
    }

    public function create(Tenant $tenant): Response
    {
        Gate::authorize('create', Service::class);

        return Inertia::render('client-admin/services/form', [
            'tenant' => $this->tenantProp($tenant),
            'service' => null,
        ]);
    }

    public function store(StoreServiceRequest $request, Tenant $tenant): RedirectResponse
    {
        Service::query()->create($this->payload($request->validated()));

        return redirect()
            ->route('client.services.index', $tenant)
            ->with('success', 'Service created.');
    }

    public function edit(Tenant $tenant, Service $service): Response
    {
        Gate::authorize('update', $service);

        return Inertia::render('client-admin/services/form', [
            'tenant' => $this->tenantProp($tenant),
            'service' => $this->serviceProp($service),
        ]);
    }

    public function update(UpdateServiceRequest $request, Tenant $tenant, Service $service): RedirectResponse
    {
        $service->update($this->payload($request->validated()));

        return redirect()
            ->route('client.services.index', $tenant)
            ->with('success', 'Service updated.');
    }

    public function destroy(Tenant $tenant, Service $service): RedirectResponse
    {
        Gate::authorize('delete', $service);

        $service->delete();

        return redirect()
            ->route('client.services.index', $tenant)
            ->with('success', 'Service deleted.');
    }

    public function toggleStatus(Tenant $tenant, Service $service): RedirectResponse
    {
        Gate::authorize('update', $service);

        $service->update([
            'status' => $service->status === Service::STATUS_ACTIVE
                ? Service::STATUS_INACTIVE
                : Service::STATUS_ACTIVE,
        ]);

        return redirect()
            ->back()
            ->with('success', 'Service status updated.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function payload(array $validated): array
    {
        return [
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'price' => $validated['price'] ?? 0,
            'currency' => strtoupper((string) $validated['currency']),
            'pricing_type' => $validated['pricing_type'],
            'is_addon' => $validated['is_addon'],
            'status' => $validated['status'],
            'sort_order' => $validated['sort_order'] ?? 0,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serviceProp(Service $service): array
    {
        return [
            'id' => $service->id,
            'name' => $service->name,
            'description' => $service->description,
            'price' => $service->price,
            'currency' => $service->currency,
            'pricing_type' => $service->pricing_type,
            'is_addon' => $service->is_addon,
            'status' => $service->status,
            'sort_order' => $service->sort_order,
            'updated_at' => $service->updated_at?->toISOString(),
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
