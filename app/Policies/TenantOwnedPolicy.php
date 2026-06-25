<?php

namespace App\Policies;

use App\Models\TenantOwnedModel;
use App\Models\User;
use App\Services\Tenancy\TenantContext;

class TenantOwnedPolicy
{
    public function before(User $user): ?bool
    {
        return $user->isPlatformSuperAdmin() ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return app(TenantContext::class)->hasTenant()
            && $user->belongsToTenant(app(TenantContext::class)->id());
    }

    public function view(User $user, TenantOwnedModel $model): bool
    {
        return $this->belongsToCurrentTenant($user, $model);
    }

    public function create(User $user): bool
    {
        $tenant = app(TenantContext::class)->tenant();

        return $tenant !== null
            && $user->hasTenantRole($tenant, [User::ROLE_CLIENT_ADMIN, User::ROLE_CLIENT_STAFF]);
    }

    public function update(User $user, TenantOwnedModel $model): bool
    {
        return $this->belongsToCurrentTenant($user, $model)
            && $user->hasTenantRole($model->tenant_id, [User::ROLE_CLIENT_ADMIN, User::ROLE_CLIENT_STAFF]);
    }

    public function delete(User $user, TenantOwnedModel $model): bool
    {
        return $this->belongsToCurrentTenant($user, $model)
            && $user->hasTenantRole($model->tenant_id, User::ROLE_CLIENT_ADMIN);
    }

    private function belongsToCurrentTenant(User $user, TenantOwnedModel $model): bool
    {
        $tenantId = app(TenantContext::class)->id();

        return $tenantId !== null
            && $model->tenant_id === $tenantId
            && $user->belongsToTenant($tenantId);
    }
}
