<?php

namespace Tests\Feature;

use App\Models\MarketingLead;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MarketingLeadTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_lead_submission_is_persisted_and_redirects_with_success(): void
    {
        $response = $this->post('https://yachtleisure.com/request-demo', [
            'name' => 'Carlos Operator',
            'email' => 'carlos@example.com',
            'company' => 'Marbella Charters',
            'fleet_size' => '3 yachts',
            'message' => 'Interested in Professional plan.',
            'source' => MarketingLead::SOURCE_DEMO,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success', true);

        $this->assertDatabaseHas('marketing_leads', [
            'email' => 'carlos@example.com',
            'company' => 'Marbella Charters',
            'source' => MarketingLead::SOURCE_DEMO,
        ]);
    }

    public function test_contact_lead_submission_is_persisted(): void
    {
        $response = $this->post('https://yachtleisure.com/contact', [
            'name' => 'Elena Owner',
            'email' => 'elena@example.com',
            'company' => 'Costa Yachts',
            'message' => 'General enquiry.',
            'source' => MarketingLead::SOURCE_CONTACT,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success', true);

        $this->assertDatabaseHas('marketing_leads', [
            'email' => 'elena@example.com',
            'source' => MarketingLead::SOURCE_CONTACT,
        ]);
    }

    public function test_lead_submission_requires_valid_data(): void
    {
        $response = $this->from('https://yachtleisure.com/request-demo')
            ->post('https://yachtleisure.com/request-demo', [
                'name' => '',
                'email' => 'not-an-email',
                'company' => '',
                'source' => 'invalid',
            ]);

        $response->assertRedirect('https://yachtleisure.com/request-demo');
        $response->assertSessionHasErrors(['name', 'email', 'company', 'source']);

        $this->assertDatabaseCount('marketing_leads', 0);
    }

    public function test_marketing_pages_render_with_layout(): void
    {
        $this->get('https://yachtleisure.com/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('marketing/home'));

        $this->get('https://yachtleisure.com/pricing')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('marketing/pricing'));

        $this->get('https://yachtleisure.com/contact')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('marketing/contact'));

        $this->get('https://yachtleisure.com/request-demo')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('marketing/request-demo'));

        $this->get('https://yachtleisure.com/privacy')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('marketing/privacy'));

        $this->get('https://yachtleisure.com/terms')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('marketing/terms'));
    }

    public function test_marketing_pages_render_with_locale_prefixes(): void
    {
        $this->get('https://yachtleisure.com/ar')
            ->assertOk()
            ->assertPlainCookie('yls_locale', 'ar')
            ->assertInertia(fn ($page) => $page
                ->component('marketing/home')
                ->where('locale', 'ar')
                ->where('direction', 'rtl'));

        $this->get('https://yachtleisure.com/es/pricing')
            ->assertOk()
            ->assertPlainCookie('yls_locale', 'es')
            ->assertInertia(fn ($page) => $page
                ->component('marketing/pricing')
                ->where('locale', 'es'));
    }
}
