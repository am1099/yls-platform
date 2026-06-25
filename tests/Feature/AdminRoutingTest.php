<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminRoutingTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_redirects_client_admin_to_tenant_admin(): void
    {
        [$tenant, $user] = $this->tenantUser();

        $this->actingAs($user)
            ->get('https://app.yachtleisure.com/dashboard')
            ->assertRedirect(route('client.dashboard', $tenant));
    }

    public function test_dashboard_redirects_platform_super_admin_to_super_admin(): void
    {
        $user = User::factory()->create(['is_super_admin' => true]);

        $this->actingAs($user)
            ->get('https://app.yachtleisure.com/dashboard')
            ->assertRedirect(route('super-admin.dashboard'));
    }

    public function test_client_sidebar_pages_do_not_404(): void
    {
        [$tenant, $user] = $this->tenantUser();

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/yachts")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('client-admin/yachts/index'));

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/bookings")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('client-admin/bookings/index'));

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/customers")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('client-admin/customers/index'));

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/settings")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('client-admin/settings/index'));
    }

    public function test_client_admin_can_update_basic_tenant_settings(): void
    {
        [$tenant, $user] = $this->tenantUser();

        $this->actingAs($user)
            ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/settings", [
                'default_locale' => 'es',
                'timezone' => 'Europe/Madrid',
                'branding' => [
                    'contact_email' => 'concierge@example.com',
                    'contact_phone' => '+34 600 000 000',
                    'marina_address' => 'Puerto Banus, Marbella',
                    'palette' => 'monaco_night',
                ],
            ])
            ->assertRedirect(route('client.settings.index', $tenant));

        $tenant->refresh();

        $this->assertSame('es', $tenant->default_locale);
        $this->assertSame('concierge@example.com', $tenant->branding['contact_email']);
        $this->assertSame('monaco_night', $tenant->branding['palette']);
    }

    public function test_customers_page_lists_tenant_customers_only(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'hidden-customers']);

        Customer::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => 'Visible Guest',
        ]);
        Customer::factory()->create([
            'tenant_id' => $otherTenant->id,
            'name' => 'Hidden Guest',
        ]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/customers")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('client-admin/customers/index')
                ->has('customers.data', 1)
                ->where('customers.data.0.name', 'Visible Guest'),
            );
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
}
