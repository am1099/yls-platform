<?php

namespace Database\Factories;

use App\Models\Service;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    protected $model = Service::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->randomElement([
            'Champagne service',
            'SeaBob rental',
            'Private chef',
            'Photography package',
            'Premium catering',
        ]);

        return [
            'tenant_id' => Tenant::factory(),
            'name' => [
                'en' => $name,
                'es' => $name,
                'ru' => $name,
                'ar' => $name,
            ],
            'description' => [
                'en' => fake()->sentence(12),
            ],
            'price' => fake()->randomFloat(2, 75, 1200),
            'currency' => 'EUR',
            'pricing_type' => fake()->randomElement([
                Service::PRICING_FIXED,
                Service::PRICING_PER_PERSON,
            ]),
            'is_addon' => true,
            'status' => Service::STATUS_ACTIVE,
            'sort_order' => fake()->numberBetween(0, 50),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => [
            'status' => Service::STATUS_INACTIVE,
        ]);
    }
}
