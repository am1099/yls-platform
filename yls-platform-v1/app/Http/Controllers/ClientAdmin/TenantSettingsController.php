<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientAdmin\UpdateTenantSettingsRequest;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TenantSettingsController extends Controller
{
    public function index(Tenant $tenant): Response
    {
        Gate::authorize('view', $tenant);

        return Inertia::render('client-admin/settings/index', [
            'tenant' => [
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'plan' => $tenant->plan,
                'default_locale' => $tenant->default_locale,
                'supported_locales' => $tenant->supported_locales ?? [],
                'timezone' => $tenant->timezone,
                'branding' => $tenant->branding ?? [],
                'payment_settings' => $tenant->payment_settings ?? [],
            ],
            'palettes' => collect(config('yls.palettes'))
                ->map(fn (array $palette, string $key): array => [
                    'id' => $key,
                    'name' => $palette['name'] ?? $key,
                ])
                ->values()
                ->all(),
        ]);
    }

    public function update(UpdateTenantSettingsRequest $request, Tenant $tenant): RedirectResponse
    {
        $tenant->update($request->settingsPayload($tenant));

        return redirect()
            ->route('client.settings.index', $tenant)
            ->with('success', 'Tenant settings updated.');
    }
}
