<?php

namespace Database\Factories;

use App\Models\MediaAsset;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MediaAsset>
 */
class MediaAssetFactory extends Factory
{
    protected $model = MediaAsset::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'yacht_id' => null,
            'path' => 'tenants/demo/media/'.fake()->uuid().'.jpg',
            'disk' => 'public',
            'alt' => [
                'en' => fake()->sentence(3),
            ],
            'type' => MediaAsset::TYPE_IMAGE,
            'mime_type' => 'image/jpeg',
            'size' => 100_000,
            'original_name' => 'demo.jpg',
            'metadata' => [],
            'sort_order' => 0,
        ];
    }

    public function video(): static
    {
        return $this->state(fn (): array => [
            'path' => 'tenants/demo/media/'.fake()->uuid().'.mp4',
            'type' => MediaAsset::TYPE_VIDEO,
            'mime_type' => 'video/mp4',
            'original_name' => 'hero.mp4',
        ]);
    }
}
