<?php

namespace Tests\Feature;

use App\Models\AvailabilityBlock;
use App\Models\MediaAsset;
use App\Models\Service;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\User;
use App\Models\Yacht;
use App\Services\Booking\BookingAvailabilityService;
use App\Services\Tenancy\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PhaseThreeCommercialFoundationTest extends TestCase
{
    use RefreshDatabase;

    public function test_services_are_tenant_isolated_in_client_admin(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-services']);

        Service::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Champagne service'],
        ]);

        Service::factory()->create([
            'tenant_id' => $otherTenant->id,
            'name' => ['en' => 'Hidden service'],
        ]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/services")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('client-admin/services/index')
                ->has('services.data', 1)
                ->where('services.data.0.name.en', 'Champagne service'),
            );
    }

    public function test_client_admin_can_create_and_edit_own_yacht(): void
    {
        [$tenant, $user] = $this->tenantUser();

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/yachts", [
                'name' => ['en' => 'Azimut Grande 55'],
                'description' => ['en' => 'A polished charter yacht.'],
                'slug' => 'azimut-grande-55',
                'location_city' => 'Marbella',
                'marina' => 'Puerto Banus',
                'capacity' => 10,
                'specs' => ['length_m' => 17, 'cabins' => 3, 'crew' => 2],
                'status' => 'draft',
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $yacht = Yacht::query()->where('slug', 'azimut-grande-55')->firstOrFail();

        $this->assertSame($tenant->id, $yacht->tenant_id);
        $this->assertSame('Azimut Grande 55', $yacht->name['en']);

        $this->actingAs($user)
            ->put("https://app.yachtleisure.com/client/{$tenant->slug}/yachts/{$yacht->id}", [
                'name' => ['en' => 'Azimut Grande 60'],
                'description' => ['en' => 'Updated yacht.'],
                'slug' => 'azimut-grande-60',
                'location_city' => 'Marbella',
                'marina' => 'Puerto Banus',
                'capacity' => 12,
                'specs' => ['length_m' => 18, 'cabins' => 4, 'crew' => 2],
                'status' => 'published',
                'sort_order' => 1,
            ])
            ->assertRedirect(route('client.yachts.show', [$tenant, $yacht]));

        $yacht->refresh();

        $this->assertSame('azimut-grande-60', $yacht->slug);
        $this->assertSame('published', $yacht->status);
        $this->assertSame(12, $yacht->capacity);
    }

    public function test_client_admin_cannot_access_another_tenants_yacht(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-yachts']);
        $otherYacht = Yacht::factory()->create(['tenant_id' => $otherTenant->id]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/yachts/{$otherYacht->id}")
            ->assertForbidden();
    }

    public function test_media_attaches_to_current_tenant_yacht_only(): void
    {
        Storage::fake('public');
        [$tenant, $user] = $this->tenantUser();
        $ownYacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);
        $otherTenant = Tenant::factory()->create(['slug' => 'other-media']);
        $otherYacht = Yacht::factory()->create(['tenant_id' => $otherTenant->id]);

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/media-assets", [
                'yacht_id' => $ownYacht->id,
                'file' => UploadedFile::fake()->image('deck.jpg'),
                'alt' => ['en' => 'Deck'],
            ])
            ->assertRedirect();

        $asset = MediaAsset::query()->firstOrFail();

        $this->assertSame($tenant->id, $asset->tenant_id);
        $this->assertSame($ownYacht->id, $asset->yacht_id);

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/media-assets", [
                'yacht_id' => $otherYacht->id,
                'file' => UploadedFile::fake()->image('hidden.jpg'),
            ])
            ->assertSessionHasErrors('yacht_id');
    }

    public function test_client_admin_can_upload_yacht_and_tariff_card_images_from_forms(): void
    {
        Storage::fake('public');
        [$tenant, $user] = $this->tenantUser();

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/yachts", [
                'name' => ['en' => 'Princess V65'],
                'description' => ['en' => 'A fast Mediterranean yacht.'],
                'slug' => 'princess-v65',
                'location_city' => 'Marbella',
                'marina' => 'Puerto Banus',
                'capacity' => 12,
                'specs' => ['length_m' => 20, 'cabins' => 3, 'crew' => 2],
                'status' => 'published',
                'sort_order' => 1,
                'media_file' => UploadedFile::fake()->image('princess.jpg'),
            ])
            ->assertRedirect();

        $yacht = Yacht::query()->where('slug', 'princess-v65')->firstOrFail();
        $asset = MediaAsset::query()->where('yacht_id', $yacht->id)->firstOrFail();

        $this->assertSame($tenant->id, $asset->tenant_id);
        $this->assertSame('image/jpeg', $asset->mime_type);

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/tariffs", [
                'yacht_id' => $yacht->id,
                'name' => ['en' => 'Half-day charter'],
                'description' => ['en' => 'Includes swim stops.'],
                'price' => '1900.00',
                'currency' => 'EUR',
                'duration_hours' => 4,
                'included_service_ids' => [],
                'status' => Tariff::STATUS_ACTIVE,
                'sort_order' => 1,
                'card_image' => UploadedFile::fake()->image('half-day.jpg'),
            ])
            ->assertRedirect();

        $tariff = Tariff::query()->where('name->en', 'Half-day charter')->firstOrFail();

        $this->assertNotNull($tariff->card_media_asset_id);
        $this->assertSame($tenant->id, $tariff->cardMediaAsset->tenant_id);
    }

    public function test_tariffs_are_tenant_isolated_in_client_admin(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-tariffs']);

        Tariff::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Half-day charter'],
        ]);

        Tariff::factory()->create([
            'tenant_id' => $otherTenant->id,
            'name' => ['en' => 'Hidden tariff'],
        ]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/tariffs")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('client-admin/tariffs/index')
                ->has('tariffs.data', 1)
                ->where('tariffs.data.0.name.en', 'Half-day charter'),
            );
    }

    public function test_service_search_filter_and_pagination_shape_work(): void
    {
        [$tenant, $user] = $this->tenantUser();

        Service::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Premium catering'],
            'pricing_type' => Service::PRICING_FIXED,
            'status' => Service::STATUS_ACTIVE,
        ]);
        Service::factory()->inactive()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Hidden inactive catering'],
            'pricing_type' => Service::PRICING_PER_PERSON,
        ]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/services?search=Premium&status=active&pricing_type=fixed")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('client-admin/services/index')
                ->has('services.data', 1)
                ->where('services.data.0.name.en', 'Premium catering')
                ->where('filters.search', 'Premium')
                ->where('filters.status', 'active')
                ->where('filters.pricing_type', 'fixed')
                ->has('services.meta.total'),
            );
    }

    public function test_tariff_search_filter_and_pagination_shape_work(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $yacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);

        Tariff::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'name' => ['en' => 'Full day charter'],
            'status' => Tariff::STATUS_ACTIVE,
        ]);
        Tariff::factory()->inactive()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Hidden tariff'],
        ]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/tariffs?search=Full&status=active&yacht_id={$yacht->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('client-admin/tariffs/index')
                ->has('tariffs.data', 1)
                ->where('tariffs.data.0.name.en', 'Full day charter')
                ->where('filters.search', 'Full')
                ->where('filters.status', 'active')
                ->where('filters.yacht_id', (string) $yacht->id)
                ->has('tariffs.meta.total'),
            );
    }

    public function test_service_currency_and_custom_quote_price_validation_work(): void
    {
        [$tenant, $user] = $this->tenantUser();

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/services", [
                'name' => ['en' => 'Invalid currency'],
                'description' => ['en' => 'Currency should be constrained.'],
                'price' => '50.00',
                'currency' => 'BTC',
                'pricing_type' => Service::PRICING_FIXED,
                'is_addon' => true,
                'status' => Service::STATUS_ACTIVE,
                'sort_order' => 0,
            ])
            ->assertSessionHasErrors('currency');

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/services", [
                'name' => ['en' => 'Bespoke chef'],
                'description' => ['en' => 'Quoted manually.'],
                'currency' => 'EUR',
                'pricing_type' => Service::PRICING_CUSTOM,
                'is_addon' => true,
                'status' => Service::STATUS_ACTIVE,
                'sort_order' => 0,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('services', [
            'tenant_id' => $tenant->id,
            'currency' => 'EUR',
            'pricing_type' => Service::PRICING_CUSTOM,
            'price' => 0,
        ]);
    }

    public function test_tariff_included_service_ids_must_belong_to_current_tenant(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-tariff-services']);
        $ownYacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);
        $ownService = Service::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Skipper'],
            'status' => Service::STATUS_ACTIVE,
        ]);
        $otherService = Service::factory()->create([
            'tenant_id' => $otherTenant->id,
            'name' => ['en' => 'Hidden skipper'],
            'status' => Service::STATUS_ACTIVE,
        ]);

        $payload = [
            'yacht_id' => $ownYacht->id,
            'name' => ['en' => 'Half day'],
            'description' => ['en' => 'Includes selected services.'],
            'price' => '1200.00',
            'currency' => 'EUR',
            'duration_hours' => 4,
            'included_service_ids' => [$otherService->id],
            'status' => Tariff::STATUS_ACTIVE,
            'sort_order' => 0,
        ];

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/tariffs", $payload)
            ->assertSessionHasErrors('included_service_ids.0');

        $payload['included_service_ids'] = [$ownService->id];

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/tariffs", $payload)
            ->assertRedirect();

        $tariff = Tariff::query()->where('name->en', 'Half day')->firstOrFail();

        $this->assertSame(['Skipper'], $tariff->included_services);
    }

    public function test_availability_end_time_must_be_after_start_time(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $yacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/availability", [
                'yacht_id' => $yacht->id,
                'starts_at' => '2026-07-01T10:00',
                'ends_at' => '2026-07-01T09:45',
                'type' => AvailabilityBlock::TYPE_MAINTENANCE,
                'reason' => 'Maintenance',
                'notes' => 'Should fail.',
            ])
            ->assertSessionHasErrors('ends_at');
    }

    public function test_availability_blocks_are_tenant_isolated_in_client_admin(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-availability']);
        $ownYacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);
        $otherYacht = Yacht::factory()->create(['tenant_id' => $otherTenant->id]);

        AvailabilityBlock::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $ownYacht->id,
            'reason' => 'Maintenance window',
        ]);

        AvailabilityBlock::factory()->create([
            'tenant_id' => $otherTenant->id,
            'yacht_id' => $otherYacht->id,
            'reason' => 'Hidden block',
        ]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/availability")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('client-admin/availability/index')
                ->has('blocks.data', 1)
                ->where('blocks.data.0.reason', 'Maintenance window'),
            );
    }

    public function test_availability_service_detects_overlapping_blocks(): void
    {
        [$tenant] = $this->tenantUser();
        $yacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);
        app(TenantContext::class)->set($tenant);

        AvailabilityBlock::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'starts_at' => CarbonImmutable::parse('2026-07-01 10:00:00'),
            'ends_at' => CarbonImmutable::parse('2026-07-01 14:00:00'),
            'type' => AvailabilityBlock::TYPE_MAINTENANCE,
        ]);

        $availability = app(BookingAvailabilityService::class);

        $this->assertTrue($availability->hasOverlap(
            $yacht,
            CarbonImmutable::parse('2026-07-01 13:00:00'),
            CarbonImmutable::parse('2026-07-01 15:00:00'),
        ));

        $this->assertFalse($availability->hasOverlap(
            $yacht,
            CarbonImmutable::parse('2026-07-01 14:00:00'),
            CarbonImmutable::parse('2026-07-01 16:00:00'),
        ));
    }

    public function test_unavailable_blocks_make_requested_slots_unavailable(): void
    {
        [$tenant] = $this->tenantUser();
        $yacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);
        app(TenantContext::class)->set($tenant);

        AvailabilityBlock::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'starts_at' => CarbonImmutable::parse('2026-07-02 10:00:00'),
            'ends_at' => CarbonImmutable::parse('2026-07-02 18:00:00'),
            'type' => AvailabilityBlock::TYPE_UNAVAILABLE,
        ]);

        $availability = app(BookingAvailabilityService::class);

        $this->assertFalse($availability->isAvailable(
            $yacht,
            CarbonImmutable::parse('2026-07-02 12:00:00'),
            CarbonImmutable::parse('2026-07-02 16:00:00'),
        ));

        $this->assertTrue($availability->isAvailable(
            $yacht,
            CarbonImmutable::parse('2026-07-03 12:00:00'),
            CarbonImmutable::parse('2026-07-03 16:00:00'),
        ));
    }

    public function test_public_tenant_home_displays_active_services_and_tariffs(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'phase-three-public']);
        $yacht = Yacht::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Public Princess'],
            'slug' => 'public-princess',
            'status' => 'published',
        ]);
        Service::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Premium catering'],
            'status' => Service::STATUS_ACTIVE,
        ]);
        Service::factory()->inactive()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Hidden inactive service'],
        ]);
        Tariff::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'name' => ['en' => 'Golden hour cruise'],
            'status' => Tariff::STATUS_ACTIVE,
        ]);

        $this->get('https://phase-three-public.yachtleisure.com/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/home')
                ->has('services', 1)
                ->where('services.0.name.en', 'Premium catering')
                ->has('tariffs', 1)
                ->where('tariffs.0.name.en', 'Golden hour cruise')
                ->has('yachts', 1)
                ->where('yachts.0.name', 'Public Princess'),
            );
    }

    public function test_public_users_can_view_yacht_detail_page(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'public-details']);
        $yacht = Yacht::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Detail Yacht'],
            'slug' => 'detail-yacht',
            'status' => 'published',
        ]);
        $tariff = Tariff::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'name' => ['en' => 'Detail Package'],
            'status' => Tariff::STATUS_ACTIVE,
        ]);

        $this->get('https://public-details.yachtleisure.com/yachts/detail-yacht')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/yacht-show')
                ->where('yacht.name.en', 'Detail Yacht')
                ->has('tariffs', 1)
                ->where('tariffs.0.name.en', 'Detail Package'),
            );
    }

    public function test_public_users_can_view_tariff_detail_page(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'public-tariff-details']);
        $yacht = Yacht::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => ['en' => 'Detail Yacht'],
            'slug' => 'detail-yacht',
            'status' => 'published',
        ]);
        $tariff = Tariff::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'name' => ['en' => 'Detail Package'],
            'status' => Tariff::STATUS_ACTIVE,
        ]);

        $this->get("https://public-tariff-details.yachtleisure.com/tariffs/{$tariff->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/tariff-show')
                ->where('tariff.name.en', 'Detail Package')
                ->where('tariff.yacht.name.en', 'Detail Yacht'),
            );
    }

    public function test_cross_tenant_mutations_are_denied_for_commercial_resources(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-mutations']);
        $otherYacht = Yacht::factory()->create(['tenant_id' => $otherTenant->id]);
        $otherService = Service::factory()->create(['tenant_id' => $otherTenant->id]);
        $otherTariff = Tariff::factory()->create(['tenant_id' => $otherTenant->id]);
        $otherBlock = AvailabilityBlock::factory()->create([
            'tenant_id' => $otherTenant->id,
            'yacht_id' => $otherYacht->id,
        ]);
        $otherMedia = MediaAsset::factory()->create(['tenant_id' => $otherTenant->id]);

        $this->assertDenied(
            $this->actingAs($user)
                ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/services/{$otherService->id}/toggle-status"),
        );

        $this->assertDenied(
            $this->actingAs($user)
                ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/tariffs/{$otherTariff->id}/toggle-status"),
        );

        $this->assertDenied(
            $this->actingAs($user)
                ->delete("https://app.yachtleisure.com/client/{$tenant->slug}/availability/{$otherBlock->id}"),
        );

        $this->assertDenied(
            $this->actingAs($user)
                ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/media-assets/{$otherMedia->id}", [
                    'alt' => ['en' => 'Hidden'],
                ]),
        );
    }

    public function test_client_staff_cannot_delete_tenant_resources(): void
    {
        $tenant = Tenant::factory()->create();
        $staff = User::factory()->create();
        $tenant->users()->attach($staff, ['role' => User::ROLE_CLIENT_STAFF]);
        $service = Service::factory()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($staff)
            ->delete("https://app.yachtleisure.com/client/{$tenant->slug}/services/{$service->id}")
            ->assertForbidden();
    }

    public function test_service_and_tariff_toggle_and_destroy_flows_work(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $service = Service::factory()->create(['tenant_id' => $tenant->id]);
        $tariff = Tariff::factory()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($user)
            ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/services/{$service->id}/toggle-status")
            ->assertRedirect();

        $this->assertSame(Service::STATUS_INACTIVE, $service->fresh()->status);

        $this->actingAs($user)
            ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/tariffs/{$tariff->id}/toggle-status")
            ->assertRedirect();

        $this->assertSame(Tariff::STATUS_INACTIVE, $tariff->fresh()->status);

        $this->actingAs($user)
            ->delete("https://app.yachtleisure.com/client/{$tenant->slug}/services/{$service->id}")
            ->assertRedirect();

        $this->assertModelMissing($service);
    }

    public function test_availability_controller_rejects_overlapping_blocks(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $yacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);

        AvailabilityBlock::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'starts_at' => CarbonImmutable::parse('2026-08-20 10:00:00', $tenant->timezone),
            'ends_at' => CarbonImmutable::parse('2026-08-20 14:00:00', $tenant->timezone),
        ]);

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/availability", [
                'yacht_id' => $yacht->id,
                'starts_at' => '2026-08-20 12:00',
                'ends_at' => '2026-08-20 16:00',
                'type' => AvailabilityBlock::TYPE_MAINTENANCE,
                'reason' => 'Maintenance',
                'notes' => null,
            ])
            ->assertSessionHasErrors('starts_at');
    }

    public function test_public_draft_yachts_and_inactive_tariffs_are_hidden(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'hidden-public-resources']);
        $draftYacht = Yacht::factory()->create([
            'tenant_id' => $tenant->id,
            'slug' => 'draft-yacht',
            'status' => 'draft',
        ]);
        $inactiveTariff = Tariff::factory()->inactive()->create(['tenant_id' => $tenant->id]);

        $this->get("https://{$tenant->slug}.yachtleisure.com/yachts/{$draftYacht->slug}")
            ->assertNotFound();

        $this->get("https://{$tenant->slug}.yachtleisure.com/tariffs/{$inactiveTariff->id}")
            ->assertNotFound();
    }

    public function test_media_asset_update_sets_featured_metadata_and_alt_text(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $yacht = Yacht::factory()->create(['tenant_id' => $tenant->id]);
        $first = MediaAsset::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'metadata' => ['featured' => true],
        ]);
        $second = MediaAsset::factory()->create([
            'tenant_id' => $tenant->id,
            'yacht_id' => $yacht->id,
            'metadata' => ['featured' => false],
        ]);

        $this->actingAs($user)
            ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/media-assets/{$second->id}", [
                'yacht_id' => $yacht->id,
                'alt' => ['en' => 'Updated deck'],
                'caption' => 'Sunset deck',
                'sort_order' => 2,
                'featured' => true,
            ])
            ->assertRedirect();

        $this->assertFalse((bool) $first->fresh()->metadata['featured']);
        $this->assertTrue((bool) $second->fresh()->metadata['featured']);
        $this->assertSame('Updated deck', $second->fresh()->alt['en']);
        $this->assertSame('Sunset deck', $second->fresh()->metadata['caption']);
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
