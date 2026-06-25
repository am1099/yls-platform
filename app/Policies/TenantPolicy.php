<?php

namespace App\Policies;

use App\Models\Tenant;
use App\Models\User;

class TenantPolicy
{
    public function before(User $user): ?bool
    {
        return $user->isPlatformSuperAdmin() ? true : null;
    }

    public function view(User $user, Tenant $tenant): bool
    {
        return $user->belongsToTenant($tenant);
    }

    public function update(User $user, Tenant $tenant): bool
    {
        return $user->hasTenantRole($tenant, User::ROLE_CLIENT_ADMIN);
    }
}
