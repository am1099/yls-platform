<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PageSection extends TenantOwnedModel
{
    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    public const TYPE_HERO = 'hero';

    public const TYPE_YACHT_CAROUSEL = 'yacht_carousel';

    public const TYPE_DESTINATION = 'destination';

    public const TYPE_SAILING_MAP_INTRO = 'sailing_map_intro';

    public const TYPE_AMENITIES = 'amenities';

    public const TYPE_ADDONS = 'addons';

    public const TYPE_TARIFFS = 'tariffs';

    public const TYPE_TESTIMONIALS = 'testimonials';

    public const TYPE_FAQ = 'faq';

    public const TYPE_CONTACT_CTA = 'contact_cta';

    protected $fillable = [
        'tenant_id',
        'page_id',
        'page_key',
        'type',
        'content',
        'settings',
        'sort_order',
        'enabled',
        'status',
        'ai_generated',
        'ai_prompt',
        'ai_raw_response',
    ];

    /**
     * @return BelongsTo<Page, $this>
     */
    public function page(): BelongsTo
    {
        return $this->belongsTo(Page::class);
    }

    /**
     * @return array<int, string>
     */
    public static function guidedTypes(): array
    {
        return [
            self::TYPE_HERO,
            self::TYPE_YACHT_CAROUSEL,
            self::TYPE_DESTINATION,
            self::TYPE_SAILING_MAP_INTRO,
            self::TYPE_AMENITIES,
            self::TYPE_ADDONS,
            self::TYPE_TARIFFS,
            self::TYPE_TESTIMONIALS,
            self::TYPE_FAQ,
            self::TYPE_CONTACT_CTA,
        ];
    }

    protected function casts(): array
    {
        return [
            'content' => 'array',
            'settings' => 'array',
            'enabled' => 'boolean',
            'ai_generated' => 'boolean',
            'ai_raw_response' => 'array',
        ];
    }
}
