<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class MediaAsset extends TenantOwnedModel
{
    public const TYPE_IMAGE = 'image';

    public const TYPE_VIDEO = 'video';

    protected $fillable = [
        'tenant_id',
        'yacht_id',
        'path',
        'disk',
        'alt',
        'type',
        'mime_type',
        'size',
        'original_name',
        'metadata',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'alt' => 'array',
            'metadata' => 'array',
            'size' => 'integer',
        ];
    }

    public function url(): string
    {
        return Storage::disk($this->disk ?? 'public')->url($this->path);
    }

    public function yacht(): BelongsTo
    {
        return $this->belongsTo(Yacht::class);
    }
}
