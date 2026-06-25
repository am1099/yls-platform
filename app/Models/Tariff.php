<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Tariff extends TenantOwnedModel
{
    public const STATUS_ACTIVE = 'active';

    public const STATUS_INACTIVE = 'inactive';

    protected $fillable = [
        'tenant_id',
        'yacht_id',
        'card_media_asset_id',
        'name',
        'description',
        'price',
        'currency',
        'duration_hours',
        'included_services',
        'status',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'name' => 'array',
            'description' => 'array',
            'price' => 'decimal:2',
            'included_services' => 'array',
        ];
    }

    public function yacht(): BelongsTo
    {
        return $this->belongsTo(Yacht::class);
    }

    public function cardMediaAsset(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'card_media_asset_id');
    }
}
