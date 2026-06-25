<?php

namespace App\Http\Middleware;

use App\Models\Tenant;
use App\Models\User;
use App\Services\Tenancy\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTenantUser
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        $tenant = $request->route('tenant');

        if (! $user || ! $tenant instanceof Tenant) {
            abort(403);
        }

        $allowedRoles = $roles === [] ? [User::ROLE_CLIENT_ADMIN, User::ROLE_CLIENT_STAFF] : $roles;

        if (! $user->hasTenantRole($tenant, $allowedRoles)) {
            abort(403);
        }

        app(TenantContext::class)->set($tenant);

        return $next($request);
    }
}
