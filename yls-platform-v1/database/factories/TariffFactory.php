<?php

namespace Database\Factories;

use App\Models\Tariff;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Tariff>
 */
class TariffFactory extends Factory
{
    protected $model = Tariff::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->randomElement([
            'Half-day coastal charter',
            'Golden hour cruise',
            'Full-day Marbella escape',
            'Private celebration package',
        ]);

        return [
            'tenant_id' => Tenant::factory(),
            'yacht_id' => null,
            'name' => [
                'en' => $name,
                'es' => $name,
                'ru' => $name,
                'ar' => $name,
            ],
            'description' => [
                'en' => fake()->sentence(14),
            ],
            'price' => fake()->randomFloat(2, 900, 6000),
            'currency' => 'EUR',
            'duration_hours' => fake()->randomElement([2, 4, 6, 8]),
            'included_services' => [
                'Professional skipper',
                'Soft drinks',
                'Towels',
            ],
            'status' => Tariff::STATUS_ACTIVE,
            'sort_order' => fake()->numberBetween(0, 50),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => [
            'status' => Tariff::STATUS_INACTIVE,
        ]);
    }
}
