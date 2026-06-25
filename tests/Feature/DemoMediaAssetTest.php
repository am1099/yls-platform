<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoMediaAssetTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_image_assets_exist(): void
    {
        $required = [
            'hero.jpg',
            'hero-tenant.jpg',
            'yacht-1.jpg',
            'yacht-2.jpg',
            'yacht-3.jpg',
            'yacht-4.jpg',
            'deck.jpg',
            'interior.jpg',
            'dinner.jpg',
            'champagne.jpg',
            'marina.jpg',
            'cove.jpg',
            'sunset.jpg',
            'swim.jpg',
        ];

        $seen = [];

        foreach ($required as $filename) {
            $path = public_path("images/demo/{$filename}");

            $this->assertFileExists($path, "Missing demo image: {$filename}");
            $this->assertGreaterThan(10_000, filesize($path), "Demo image too small: {$filename}");

            // Guard against the regression where many slots shared one file.
            $hash = md5_file($path);
            $this->assertNotContains($hash, $seen, "Duplicate demo image detected: {$filename}");
            $seen[] = $hash;
        }
    }
}
