<?php

namespace Database\Factories;

use App\Models\MarketingLead;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MarketingLead>
 */
class MarketingLeadFactory extends Factory
{
    protected $model = MarketingLead::class;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'company' => fake()->company(),
            'fleet_size' => fake()->randomElement(['1 yacht', '3 yachts', '5+ yachts']),
            'message' => fake()->optional()->sentence(),
            'source' => fake()->randomElement([
                MarketingLead::SOURCE_DEMO,
                MarketingLead::SOURCE_CONTACT,
            ]),
        ];
    }

    public function demo(): static
    {
        return $this->state(fn (array $attributes) => [
            'source' => MarketingLead::SOURCE_DEMO,
        ]);
    }

    public function contact(): static
    {
        return $this->state(fn (array $attributes) => [
            'source' => MarketingLead::SOURCE_CONTACT,
        ]);
    }
}
