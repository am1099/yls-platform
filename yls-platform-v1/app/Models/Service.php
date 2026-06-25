<?php

namespace App\Models;

class Service extends TenantOwnedModel
{
    public const PRICING_FIXED = 'fixed';

    public const PRICING_PER_PERSON = 'per_person';

    public const PRICING_CUSTOM = 'custom';

    public const STATUS_ACTIVE = 'active';

    public const STATUS_INACTIVE = 'inactive';

    protected $fillable = [
        'tenant_id',
        'name',
        'description',
        'price',
        'currency',
        'pricing_type',
        'is_addon',
        'status',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'name' => 'array',
            'description' => 'array',
            'price' => 'decimal:2',
            'is_addon' => 'boolean',
        ];
    }
}
