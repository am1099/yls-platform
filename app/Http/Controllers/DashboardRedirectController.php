<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class DashboardRedirectController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        /** @var User|null $user */
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        if ($user->isPlatformSuperAdmin()) {
            return redirect()->route('super-admin.dashboard');
        }

        $tenant = $user->tenants()
            ->where('status', Tenant::STATUS_ACTIVE)
            ->orderBy('tenant_user.created_at')
            ->first();

        if ($tenant instanceof Tenant) {
            return redirect()->route('client.dashboard', $tenant);
        }

        return redirect()->route('app.home');
    }
}
