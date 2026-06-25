<?php

namespace Database\Factories;

use App\Models\Tenant;
use App\Models\Yacht;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Yacht>
 */
class YachtFactory extends Factory
{
    protected $model = Yacht::class;

    public function definition(): array
    {
        $name = fake()->words(3, true);

        return [
            'tenant_id' => Tenant::factory(),
            'name' => [
                'en' => Str::title($name),
                'es' => Str::title($name),
                'ru' => Str::title($name),
                'ar' => Str::title($name),
            ],
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 999),
            'description' => [
                'en' => fake()->paragraph(),
            ],
            'location_city' => 'Marbella',
            'marina' => 'Puerto Banus',
            'capacity' => fake()->numberBetween(6, 12),
            'specs' => [
                'length_m' => fake()->numberBetween(12, 28),
                'cabins' => fake()->numberBetween(2, 5),
            ],
            'status' => 'published',
        ];
    }
}
