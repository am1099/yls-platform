<?php

namespace App\Services\Tenancy;

use App\Models\Tenant;

class TenantContext
{
    public function __construct(
        private ?Tenant $tenant = null,
    ) {}

    public function set(?Tenant $tenant): void
    {
        $this->tenant = $tenant;
    }

    public function tenant(): ?Tenant
    {
        return $this->tenant;
    }

    public function id(): ?int
    {
        return $this->tenant?->getKey();
    }

    public function hasTenant(): bool
    {
        return $this->tenant !== null;
    }
}
