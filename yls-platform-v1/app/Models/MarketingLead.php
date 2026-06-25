<?php

namespace App\Models;

use Database\Factories\MarketingLeadFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MarketingLead extends Model
{
    /** @use HasFactory<MarketingLeadFactory> */
    use HasFactory;

    public const SOURCE_DEMO = 'demo';

    public const SOURCE_CONTACT = 'contact';

    public const SOURCE_TENANT_CONTACT = 'tenant_contact';

    protected $fillable = [
        'tenant_id',
        'name',
        'email',
        'company',
        'fleet_size',
        'message',
        'source',
    ];
}
