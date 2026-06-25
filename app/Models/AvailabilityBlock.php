<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AvailabilityBlock extends TenantOwnedModel
{
    public const TYPE_AVAILABLE = 'available';

    public const TYPE_UNAVAILABLE = 'unavailable';

    public const TYPE_MAINTENANCE = 'maintenance';

    public const TYPE_PRIVATE_BOOKING = 'private_booking';

    protected $fillable = [
        'tenant_id',
        'yacht_id',
        'starts_at',
        'ends_at',
        'type',
        'reason',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
        ];
    }

    public function yacht(): BelongsTo
    {
        return $this->belongsTo(Yacht::class);
    }
}
