<?php

namespace App\Http\Middleware;

use App\Models\Tenant;
use App\Services\Tenancy\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenantFromHostname
{
    public function handle(Request $request, Closure $next): Response
    {
        $host = strtolower($request->getHost());
        $appHost = strtolower(config('yls.domains.app'));
        $marketingHost = strtolower(config('yls.domains.marketing'));
        $tenantRoot = strtolower(config('yls.domains.tenant_root'));

        if (in_array($host, [$appHost, $marketingHost, 'www.'.$marketingHost], true)) {
            app(TenantContext::class)->set(null);

            return $next($request);
        }

        $suffix = '.'.$tenantRoot;

        if (! str_ends_with($host, $suffix)) {
            abort(404);
        }

        $slug = substr($host, 0, -strlen($suffix));

        if ($slug === '' || in_array($slug, ['app', 'www'], true)) {
            app(TenantContext::class)->set(null);

            return $next($request);
        }

        $tenant = Tenant::query()->where('slug', $slug)->firstOrFail();

        if (! $tenant->isActive()) {
            return Inertia::render('tenant/maintenance', [
                'tenant' => [
                    'name' => $tenant->name,
                    'slug' => $tenant->slug,
                ],
            ])->toResponse($request)->setStatusCode(503);
        }

        app(TenantContext::class)->set($tenant);

        return $next($request);
    }
}
