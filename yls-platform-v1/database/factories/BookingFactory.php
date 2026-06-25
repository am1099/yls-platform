<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\Customer;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\Yacht;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $tenant = Tenant::factory();
        $startsAt = CarbonImmutable::instance(fake()->dateTimeBetween('+1 day', '+45 days'))
            ->setTime(fake()->numberBetween(9, 16), 0);
        $endsAt = $startsAt->addHours(4);

        return [
            'tenant_id' => $tenant,
            'yacht_id' => Yacht::factory()->for($tenant),
            'customer_id' => Customer::factory()->for($tenant),
            'tariff_id' => Tariff::factory()->for($tenant),
            'reference' => 'YLS-'.fake()->unique()->numerify('######'),
            'status' => Booking::STATUS_PENDING_REVIEW,
            'booking_date' => $startsAt->toDateString(),
            'starts_at' => $startsAt,
            'ends_at' => $endsAt,
            'customer_name' => fake()->name(),
            'customer_email' => fake()->safeEmail(),
            'customer_phone' => fake()->optional()->phoneNumber(),
            'party_size' => fake()->numberBetween(2, 10),
            'selected_addons' => [],
            'estimated_total' => fake()->randomFloat(2, 1000, 8000),
            'deposit_amount' => null,
            'currency' => 'EUR',
            'customer_message' => fake()->optional()->sentence(),
            'admin_note' => null,
            'locale' => 'en',
            'status_changed_at' => now(),
        ];
    }

    public function approved(): static
    {
        return $this->state(fn (): array => [
            'status' => Booking::STATUS_APPROVED_PENDING_DEPOSIT,
            'approved_at' => now(),
            'status_changed_at' => now(),
        ]);
    }

    public function rejected(): static
    {
        return $this->state(fn (): array => [
            'status' => Booking::STATUS_REJECTED,
            'rejected_at' => now(),
            'status_changed_at' => now(),
        ]);
    }
}
