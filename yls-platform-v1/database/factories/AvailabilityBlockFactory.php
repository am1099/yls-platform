<?php

namespace Database\Factories;

use App\Models\AvailabilityBlock;
use App\Models\Tenant;
use App\Models\Yacht;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AvailabilityBlock>
 */
class AvailabilityBlockFactory extends Factory
{
    protected $model = AvailabilityBlock::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $tenant = Tenant::factory();
        $startsAt = CarbonImmutable::instance(fake()->dateTimeBetween('+1 day', '+30 days'))
            ->setTime(fake()->numberBetween(8, 16), 0);

        return [
            'tenant_id' => $tenant,
            'yacht_id' => Yacht::factory()->for($tenant),
            'starts_at' => $startsAt,
            'ends_at' => $startsAt->addHours(fake()->randomElement([2, 4, 6, 8])),
            'type' => AvailabilityBlock::TYPE_UNAVAILABLE,
            'reason' => fake()->randomElement(['Maintenance', 'Private hold', 'Owner use']),
            'notes' => fake()->optional()->sentence(),
        ];
    }

    public function available(): static
    {
        return $this->state(fn (): array => [
            'type' => AvailabilityBlock::TYPE_AVAILABLE,
        ]);
    }

    public function maintenance(): static
    {
        return $this->state(fn (): array => [
            'type' => AvailabilityBlock::TYPE_MAINTENANCE,
            'reason' => 'Maintenance',
        ]);
    }

    public function privateBooking(): static
    {
        return $this->state(fn (): array => [
            'type' => AvailabilityBlock::TYPE_PRIVATE_BOOKING,
            'reason' => 'Private booking',
        ]);
    }
}
