<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Booking extends TenantOwnedModel
{
    public const STATUS_PENDING_REVIEW = 'pending_review';

    public const STATUS_APPROVED_PENDING_DEPOSIT = 'approved_pending_deposit';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_DEPOSIT_PAID = 'deposit_paid';

    public const STATUS_CONFIRMED = 'confirmed';

    public const STATUS_CANCELLED = 'cancelled';

    protected $fillable = [
        'tenant_id',
        'yacht_id',
        'customer_id',
        'reference',
        'status',
        'booking_date',
        'starts_at',
        'ends_at',
        'tariff_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'party_size',
        'selected_addons',
        'estimated_total',
        'deposit_amount',
        'currency',
        'customer_message',
        'admin_note',
        'locale',
        'internal_notes',
        'approved_at',
        'rejected_at',
        'deposit_paid_at',
        'confirmed_at',
        'cancelled_at',
        'status_changed_at',
    ];

    protected function casts(): array
    {
        return [
            'booking_date' => 'date',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'selected_addons' => 'array',
            'estimated_total' => 'decimal:2',
            'deposit_amount' => 'decimal:2',
            'approved_at' => 'datetime',
            'rejected_at' => 'datetime',
            'deposit_paid_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'status_changed_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function yacht(): BelongsTo
    {
        return $this->belongsTo(Yacht::class);
    }

    public function tariff(): BelongsTo
    {
        return $this->belongsTo(Tariff::class);
    }

    public function addons(): HasMany
    {
        return $this->hasMany(BookingAddon::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
