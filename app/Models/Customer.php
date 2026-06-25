<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends TenantOwnedModel
{
    protected $fillable = [
        'tenant_id',
        'name',
        'email',
        'phone',
        'locale',
    ];

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }
}
