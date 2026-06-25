<?php

use App\Models\Tenant;
use App\Models\User;
use Tests\TestCase;

pest()->extend(TestCase::class)->in('Feature');

function attachTenantRole(User $user, Tenant $tenant, string $role): void
{
    $tenant->users()->attach($user, ['role' => $role]);
}
