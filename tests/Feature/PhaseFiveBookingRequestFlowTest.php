<?php

namespace Tests\Feature;

use App\Models\AvailabilityBlock;
use App\Models\Booking;
use App\Models\Service;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\User;
use App\Models\Yacht;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PhaseFiveBookingRequestFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_booking_request_creates_pending_review_booking(): void
    {
        [$tenant, $yacht, $tariff, $addon] = $this->publicBookingSetup();

        $this->post("https://{$tenant->slug}.yachtleisure.com/book/{$yacht->slug}", [
            'tariff_id' => $tariff->id,
            'addon_ids' => [$addon->id],
            'booking_date' => '2026-08-10',
            'start_time' => '10:00',
            'party_size' => 4,
            'customer_name' => 'Ava Charter',
            'customer_email' => 'ava@example.com',
            'customer_phone' => '+34 600 000 000',
            'customer_message' => 'Birthday lunch charter.',
        ])->assertRedirect();

        $booking = Booking::query()->firstOrFail();

        $this->assertSame(Booking::STATUS_PENDING_REVIEW, $booking->status);
        $this->assertSame($tenant->id, $booking->tenant_id);
        $this->assertSame($yacht->id, $booking->yacht_id);
        $this->assertSame($tariff->id, $booking->tariff_id);
        $this->assertNotEmpty($booking->reference);
        $this->assertSame('Ava Charter', $booking->customer_name);
        $this->assertSame('ava@example.com', $booking->customer_email);
        $this->assertSame('Birthday lunch charter.', $booking->customer_message);
        $this->assertSame('1500.00', (string) $booking->estimated_total);
        $this->assertCount(1, $booking->addons);
    }

    public function test_booking_reference_is_generated(): void
    {
        [$tenant, $yacht, $tariff] = $this->publicBookingSetup();

        $this->post("https://{$tenant->slug}.yachtleisure.com/book/{$yacht->slug}", [
            'tariff_id' => $tariff->id,
            'booking_date' => '2026-08-11',
            'start_time' => '11:00',
            'party_size' => 2,
            'customer_name' => 'Reference Guest',
            'customer_email' => 'reference@example.com',
        ])->assertRedirect();

        $this->assertMatchesRegularExpression(
            '/^YLS-\d{6}-[A-Z0-9]{5}$/',
            Booking::query()->value('reference'),
        );
    }

    public function test_unavailable_slot_cannot_be_requested(): void
    {
        [$tenant, $yacht, $tariff] = $this->publicBookingSetup();

        AvailabilityBlock::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'starts_at' => CarbonImmutable::parse('2026-08-12 09:00:00', $tenant->timezone),
            'ends_at' => CarbonImmutable::parse('2026-08-12 14:00:00', $tenant->timezone),
            'type' => AvailabilityBlock::TYPE_MAINTENANCE,
        ]);

        $this->post("https://{$tenant->slug}.yachtleisure.com/book/{$yacht->slug}", [
            'tariff_id' => $tariff->id,
            'booking_date' => '2026-08-12',
            'start_time' => '10:00',
            'party_size' => 2,
            'customer_name' => 'Blocked Guest',
            'customer_email' => 'blocked@example.com',
        ])->assertSessionHasErrors('booking_date');

        $this->assertDatabaseCount('bookings', 0);
    }

    public function test_existing_active_booking_blocks_overlapping_public_request(): void
    {
        [$tenant, $yacht, $tariff] = $this->publicBookingSetup();

        Booking::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'starts_at' => CarbonImmutable::parse('2026-08-13 10:00:00', $tenant->timezone),
            'ends_at' => CarbonImmutable::parse('2026-08-13 14:00:00', $tenant->timezone),
            'status' => Booking::STATUS_APPROVED_PENDING_DEPOSIT,
        ]);

        $this->post("https://{$tenant->slug}.yachtleisure.com/book/{$yacht->slug}", [
            'tariff_id' => $tariff->id,
            'booking_date' => '2026-08-13',
            'start_time' => '11:00',
            'party_size' => 2,
            'customer_name' => 'Overlap Guest',
            'customer_email' => 'overlap@example.com',
        ])->assertSessionHasErrors('booking_date');

        $this->assertDatabaseMissing('bookings', [
            'customer_email' => 'overlap@example.com',
        ]);
    }

    public function test_public_booking_request_validation_blocks_invalid_payloads(): void
    {
        [$tenant, $yacht] = $this->publicBookingSetup();

        $this->post("https://{$tenant->slug}.yachtleisure.com/book/{$yacht->slug}", [
            'tariff_id' => 999999,
            'booking_date' => 'not-a-date',
            'start_time' => '25:00',
            'party_size' => 101,
            'customer_name' => '',
            'customer_email' => 'not-email',
        ])->assertSessionHasErrors([
            'tariff_id',
            'booking_date',
            'start_time',
            'party_size',
            'customer_name',
            'customer_email',
        ]);
    }

    public function test_public_booking_create_page_loads_real_options(): void
    {
        [$tenant, $yacht, $tariff, $addon] = $this->publicBookingSetup();

        $this->get("https://{$tenant->slug}.yachtleisure.com/book/{$yacht->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/booking-request')
                ->where('yacht.slug', $yacht->slug)
                ->where('tariffs.0.id', $tariff->id)
                ->where('addons.0.id', $addon->id),
            );
    }

    public function test_admin_can_approve_booking(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $booking = Booking::factory()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/bookings/{$booking->id}/approve", [
                'deposit_amount' => 500,
                'admin_note' => 'Approved subject to deposit.',
            ])
            ->assertRedirect(route('client.bookings.show', [$tenant, $booking]));

        $booking->refresh();

        $this->assertSame(Booking::STATUS_APPROVED_PENDING_DEPOSIT, $booking->status);
        $this->assertSame('500.00', (string) $booking->deposit_amount);
        $this->assertSame('Approved subject to deposit.', $booking->admin_note);
        $this->assertNotNull($booking->approved_at);
    }

    public function test_admin_can_reject_booking(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $booking = Booking::factory()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/bookings/{$booking->id}/reject", [
                'admin_note' => 'Yacht unavailable.',
            ])
            ->assertRedirect(route('client.bookings.show', [$tenant, $booking]));

        $booking->refresh();

        $this->assertSame(Booking::STATUS_REJECTED, $booking->status);
        $this->assertSame('Yacht unavailable.', $booking->admin_note);
        $this->assertNotNull($booking->rejected_at);
    }

    public function test_invalid_status_transitions_are_blocked(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $booking = Booking::factory()->approved()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($user)
            ->from("https://app.yachtleisure.com/client/{$tenant->slug}/bookings/{$booking->id}")
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/bookings/{$booking->id}/reject", [
                'admin_note' => 'Too late.',
            ])
            ->assertRedirect("https://app.yachtleisure.com/client/{$tenant->slug}/bookings/{$booking->id}")
            ->assertSessionHasErrors('status');

        $this->assertSame(Booking::STATUS_APPROVED_PENDING_DEPOSIT, $booking->fresh()->status);
    }

    public function test_tenant_admin_cannot_see_another_tenants_bookings(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-bookings']);

        Booking::factory()->create([
            'tenant_id' => $tenant->id,
            'reference' => 'YLS-OWN',
        ]);
        $otherBooking = Booking::factory()->create([
            'tenant_id' => $otherTenant->id,
            'reference' => 'YLS-HIDDEN',
        ]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/bookings")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('client-admin/bookings/index')
                ->has('bookings.data', 1)
                ->where('bookings.data.0.reference', 'YLS-OWN'),
            );

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/bookings/{$otherBooking->id}")
            ->assertNotFound();
    }

    public function test_tenant_admin_cannot_approve_or_reject_another_tenants_booking(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-booking-actions']);
        $otherBooking = Booking::factory()->create(['tenant_id' => $otherTenant->id]);

        $this->assertDenied(
            $this->actingAs($user)
                ->post("https://app.yachtleisure.com/client/{$tenant->slug}/bookings/{$otherBooking->id}/approve", [
                    'deposit_amount' => 500,
                ]),
        );

        $this->assertDenied(
            $this->actingAs($user)
                ->post("https://app.yachtleisure.com/client/{$tenant->slug}/bookings/{$otherBooking->id}/reject", [
                    'admin_note' => 'No access.',
                ]),
        );
    }

    public function test_booking_status_page_resolves_safely(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'status-tenant']);
        $otherTenant = Tenant::factory()->create(['slug' => 'status-other']);
        $booking = Booking::factory()->create([
            'tenant_id' => $tenant->id,
            'reference' => 'YLS-STATUS',
        ]);

        $this->get("https://{$tenant->slug}.yachtleisure.com/booking/{$booking->reference}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/booking-status')
                ->where('booking.reference', 'YLS-STATUS')
                ->where('booking.status', Booking::STATUS_PENDING_REVIEW),
            );

        $this->get("https://{$otherTenant->slug}.yachtleisure.com/booking/{$booking->reference}")
            ->assertNotFound();
    }

    /**
     * @return array{Tenant, Yacht, Tariff, Service}
     */
    private function publicBookingSetup(): array
    {
        $tenant = Tenant::factory()->create(['slug' => 'phase-five-booking']);
        $yacht = Yacht::factory()->create([
            'tenant_id' => $tenant->id,
            'slug' => 'azimut-55',
            'capacity' => 8,
        ]);
        $tariff = Tariff::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'name' => ['en' => 'Half day charter'],
            'price' => 1200,
            'duration_hours' => 4,
            'currency' => 'EUR',
        ]);
        $addon = Service::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Champagne service'],
            'price' => 75,
            'pricing_type' => Service::PRICING_PER_PERSON,
            'currency' => 'EUR',
        ]);

        return [$tenant, $yacht, $tariff, $addon];
    }

    /**
     * @return array{Tenant, User}
     */
    private function tenantUser(): array
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create();

        $tenant->users()->attach($user, ['role' => User::ROLE_CLIENT_ADMIN]);

        return [$tenant, $user];
    }

    private function assertDenied(TestResponse $response): void
    {
        $this->assertContains($response->getStatusCode(), [403, 404]);
    }
}
