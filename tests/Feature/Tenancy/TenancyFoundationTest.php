<?php

use App\Models\Tenant;
use App\Models\User;
use App\Models\Yacht;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('resolves public tenants from hostname and ignores app and marketing hosts', function () {
    $tenant = Tenant::factory()->create([
        'slug' => 'demo',
        'status' => Tenant::STATUS_ACTIVE,
    ]);

    $this->get('https://demo.yachtleisure.com/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tenant/home')
            ->where('tenant.slug', $tenant->slug),
        );

    $this->get('https://app.yachtleisure.com/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('app/home'));

    $this->get('https://yachtleisure.com/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('marketing/home'));
});

it('keeps client users isolated to their own tenant records', function () {
    $tenantA = Tenant::factory()->create(['slug' => 'tenant-a']);
    $tenantB = Tenant::factory()->create(['slug' => 'tenant-b']);
    $user = User::factory()->create();
    attachTenantRole($user, $tenantA, User::ROLE_CLIENT_ADMIN);

    $ownYacht = Yacht::factory()->create([
        'tenant_id' => $tenantA->id,
        'slug' => 'own-yacht',
    ]);

    $otherYacht = Yacht::factory()->create([
        'tenant_id' => $tenantB->id,
        'slug' => 'other-yacht',
    ]);

    $this->actingAs($user)
        ->get("https://app.yachtleisure.com/client/{$tenantA->slug}/yachts/{$ownYacht->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client-admin/yacht-show')
            ->where('yacht.slug', 'own-yacht'),
        );

    $this->actingAs($user)
        ->get("https://app.yachtleisure.com/client/{$tenantA->slug}/yachts/{$otherYacht->id}")
        ->assertNotFound();

    $this->actingAs($user)
        ->get("https://app.yachtleisure.com/client/{$tenantB->slug}")
        ->assertForbidden();
});

it('enforces platform super admin and tenant member role access', function () {
    $tenant = Tenant::factory()->create(['slug' => 'demo']);
    $superAdmin = User::factory()->create(['is_super_admin' => true]);
    $clientAdmin = User::factory()->create();
    $clientStaff = User::factory()->create();

    attachTenantRole($clientAdmin, $tenant, User::ROLE_CLIENT_ADMIN);
    attachTenantRole($clientStaff, $tenant, User::ROLE_CLIENT_STAFF);

    $this->actingAs($superAdmin)
        ->get('https://app.yachtleisure.com/super-admin')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('super-admin/dashboard'));

    $this->actingAs($clientAdmin)
        ->get('https://app.yachtleisure.com/super-admin')
        ->assertForbidden();

    $this->actingAs($clientAdmin)
        ->get("https://app.yachtleisure.com/client/{$tenant->slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('client-admin/dashboard'));

    $this->actingAs($clientStaff)
        ->get("https://app.yachtleisure.com/client/{$tenant->slug}")
        ->assertOk();
});

it('blocks suspended tenants from public pages', function () {
    Tenant::factory()->create([
        'slug' => 'suspended-demo',
        'status' => Tenant::STATUS_SUSPENDED,
    ]);

    $this->get('https://suspended-demo.yachtleisure.com/')
        ->assertStatus(503)
        ->assertInertia(fn (Assert $page) => $page
            ->component('tenant/maintenance')
            ->where('tenant.slug', 'suspended-demo'),
        );
});
