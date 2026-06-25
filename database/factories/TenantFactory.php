<?php

namespace Database\Factories;

use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Tenant>
 */
class TenantFactory extends Factory
{
    protected $model = Tenant::class;

    public function definition(): array
    {
        $name = fake()->company();

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 999),
            'plan' => 'starter',
            'status' => Tenant::STATUS_ACTIVE,
            'default_locale' => 'en',
            'supported_locales' => ['en', 'es', 'ru', 'ar', 'fr'],
            'timezone' => 'Europe/Madrid',
            'branding' => [
                'primary' => '#0f766e',
                'accent' => '#d4af37',
                'palette' => 'deep_mediterranean',
            ],
            'payment_settings' => [
                'stripe_bookings_enabled' => true,
                'manual_fallback_enabled' => true,
            ],
        ];
    }
}
