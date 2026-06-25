<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\BookingAddon;
use App\Models\Service;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BookingAddon>
 */
class BookingAddonFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $tenant = Tenant::factory();
        $unitPrice = fake()->randomFloat(2, 75, 600);
        $quantity = fake()->numberBetween(1, 4);

        return [
            'tenant_id' => $tenant,
            'booking_id' => Booking::factory()->for($tenant),
            'service_id' => Service::factory()->for($tenant),
            'name' => fake()->randomElement(['Champagne service', 'SeaBob rental', 'Private chef']),
            'unit_price' => $unitPrice,
            'quantity' => $quantity,
            'total' => $unitPrice * $quantity,
            'currency' => 'EUR',
            'metadata' => [],
        ];
    }
}
