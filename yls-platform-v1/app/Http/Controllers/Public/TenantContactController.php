<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreTenantContactRequest;
use App\Models\MarketingLead;
use App\Models\Tenant;
use App\Services\Tenancy\TenantContext;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TenantContactController extends Controller
{
    public function create(): Response
    {
        $tenant = $this->tenant();

        return Inertia::render('tenant/contact', [
            'tenant' => $this->tenantProp($tenant),
        ]);
    }

    public function store(StoreTenantContactRequest $request): RedirectResponse
    {
        $tenant = $this->tenant();
        $validated = $request->validated();

        MarketingLead::query()->create([
            'tenant_id' => $tenant->id,
            'name' => $validated['name'],
            'email' => mb_strtolower((string) $validated['email']),
            'company' => $tenant->name,
            'fleet_size' => $validated['phone'] ?? null,
            'message' => $this->message($validated),
            'source' => MarketingLead::SOURCE_TENANT_CONTACT,
        ]);

        return back()->with('success', 'Your enquiry has been sent.');
    }

    private function tenant(): Tenant
    {
        return app(TenantContext::class)->tenant() ?? abort(404);
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function message(array $validated): string
    {
        $lines = [
            (string) $validated['message'],
        ];

        if (! empty($validated['preferred_date'])) {
            $lines[] = '';
            $lines[] = 'Preferred date: '.$validated['preferred_date'];
        }

        return implode(PHP_EOL, $lines);
    }

    /**
     * @return array<string, mixed>
     */
    private function tenantProp(Tenant $tenant): array
    {
        $branding = $tenant->branding ?? [];
        $paletteKey = $this->normalizePaletteKey($branding['palette'] ?? null);

        return [
            'name' => $tenant->name,
            'slug' => $tenant->slug,
            'branding' => [
                ...$branding,
                'palette' => $paletteKey,
                'palette_values' => config("yls.palettes.{$paletteKey}", config('yls.palettes.deep_mediterranean')),
            ],
        ];
    }

    private function normalizePaletteKey(?string $palette): string
    {
        return array_key_exists((string) $palette, config('yls.palettes', []))
            ? (string) $palette
            : 'deep_mediterranean';
    }
}
