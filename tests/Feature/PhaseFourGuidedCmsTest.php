<?php

namespace Tests\Feature;

use App\Models\MarketingLead;
use App\Models\MediaAsset;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PhaseFourGuidedCmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_editor_does_not_update_another_tenants_page_section(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $otherTenant = Tenant::factory()->create(['slug' => 'other-cms']);
        $ownPage = Page::factory()->create([
            'tenant_id' => $tenant->id,
            'status' => Page::STATUS_DRAFT,
        ]);
        $ownSection = PageSection::factory()->forPage($ownPage)->create([
            'content' => ['title' => ['en' => 'Editable section']],
        ]);
        $otherPage = Page::factory()->create([
            'tenant_id' => $otherTenant->id,
            'status' => Page::STATUS_DRAFT,
        ]);
        $otherSection = PageSection::factory()->forPage($otherPage)->create([
            'content' => ['title' => ['en' => 'Hidden other tenant section']],
        ]);

        $this->actingAs($user)
            ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/landing", [
                'page' => [
                    'title' => ['en' => 'Home'],
                    'status' => Page::STATUS_DRAFT,
                ],
                'branding' => [
                    'palette' => 'emerald_marina',
                ],
                'sections' => [
                    [
                        'id' => $ownSection->id,
                        'type' => PageSection::TYPE_HERO,
                        'sort_order' => 1,
                        'enabled' => true,
                        'status' => PageSection::STATUS_DRAFT,
                        'content' => ['title' => ['en' => 'Updated own section']],
                        'settings' => [],
                    ],
                    [
                        'id' => $otherSection->id,
                        'type' => PageSection::TYPE_HERO,
                        'sort_order' => 2,
                        'enabled' => true,
                        'status' => PageSection::STATUS_DRAFT,
                        'content' => ['title' => ['en' => 'Should not overwrite']],
                        'settings' => [],
                    ],
                ],
            ])
            ->assertRedirect(route('client.landing.edit', $tenant));

        $this->assertSame('Updated own section', $ownSection->fresh()->content['title']['en']);
        $this->assertSame('Hidden other tenant section', $otherSection->fresh()->content['title']['en']);
    }

    public function test_public_tenant_home_renders_published_enabled_sections_only(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'phase-four-public']);
        $page = Page::factory()->published()->create(['tenant_id' => $tenant->id]);

        PageSection::factory()->forPage($page)->published()->create([
            'type' => PageSection::TYPE_HERO,
            'enabled' => true,
            'content' => ['title' => ['en' => 'Published hero']],
            'sort_order' => 10,
        ]);

        PageSection::factory()->forPage($page)->create([
            'type' => PageSection::TYPE_DESTINATION,
            'enabled' => true,
            'status' => PageSection::STATUS_DRAFT,
            'content' => ['title' => ['en' => 'Draft hidden']],
            'sort_order' => 20,
        ]);

        PageSection::factory()->forPage($page)->published()->disabled()->create([
            'type' => PageSection::TYPE_FAQ,
            'content' => ['title' => ['en' => 'Disabled hidden']],
            'sort_order' => 30,
        ]);

        $this->get('https://phase-four-public.yachtleisure.com/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/home')
                ->has('sections', 1)
                ->where('sections.0.content.title.en', 'Published hero'),
            );
    }

    public function test_draft_page_sections_are_hidden_publicly(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'phase-four-draft']);
        $page = Page::factory()->create([
            'tenant_id' => $tenant->id,
            'status' => Page::STATUS_DRAFT,
        ]);

        PageSection::factory()->forPage($page)->published()->create([
            'content' => ['title' => ['en' => 'Published section on draft page']],
        ]);

        $this->get('https://phase-four-draft.yachtleisure.com/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/home')
                ->has('sections', 0),
            );
    }

    public function test_locale_prefix_sets_locale_and_preserves_fallback_content(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'phase-four-locale']);
        $page = Page::factory()->published()->create(['tenant_id' => $tenant->id]);

        PageSection::factory()->forPage($page)->published()->create([
            'content' => [
                'title' => ['en' => 'English fallback title'],
            ],
        ]);

        $this->get('https://phase-four-locale.yachtleisure.com/es')
            ->assertOk()
            ->assertPlainCookie('yls_locale', 'es')
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/home')
                ->where('locale', 'es')
                ->where('sections.0.content.title.en', 'English fallback title'),
            );
    }

    public function test_arabic_public_page_uses_rtl_direction(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'phase-four-arabic']);

        $this->get('https://phase-four-arabic.yachtleisure.com/ar')
            ->assertOk()
            ->assertPlainCookie('yls_locale', 'ar')
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/home')
                ->where('locale', 'ar')
                ->where('direction', 'rtl'),
            );
    }

    public function test_client_admin_can_upload_tenant_media_asset(): void
    {
        Storage::fake('public');
        [$tenant, $user] = $this->tenantUser();

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/media-assets", [
                'file' => UploadedFile::fake()->image('marbella-yacht.jpg', 1600, 900),
                'alt' => ['en' => 'Marbella yacht at sunset'],
            ])
            ->assertRedirect(route('client.landing.edit', $tenant));

        $asset = MediaAsset::query()->firstOrFail();

        $this->assertSame($tenant->id, $asset->tenant_id);
        $this->assertSame(MediaAsset::TYPE_IMAGE, $asset->type);
        $this->assertSame('Marbella yacht at sunset', $asset->alt['en']);
        Storage::disk('public')->assertExists($asset->path);
    }

    public function test_landing_update_persists_palette_order_faq_and_video_settings(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $page = Page::factory()->create([
            'tenant_id' => $tenant->id,
            'status' => Page::STATUS_DRAFT,
        ]);
        $hero = PageSection::factory()->forPage($page)->create([
            'type' => PageSection::TYPE_HERO,
            'sort_order' => 1,
            'content' => ['title' => ['en' => 'Hero']],
            'settings' => [],
        ]);
        $faq = PageSection::factory()->forPage($page)->create([
            'type' => PageSection::TYPE_FAQ,
            'sort_order' => 2,
            'content' => ['title' => ['en' => 'FAQ']],
            'settings' => [],
        ]);
        $video = MediaAsset::factory()->video()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($user)
            ->patch("https://app.yachtleisure.com/client/{$tenant->slug}/landing", [
                'page' => [
                    'title' => ['en' => 'Home'],
                    'status' => Page::STATUS_DRAFT,
                ],
                'branding' => [
                    'palette' => 'monaco_night',
                ],
                'sections' => [
                    [
                        'id' => $faq->id,
                        'type' => PageSection::TYPE_FAQ,
                        'sort_order' => 1,
                        'enabled' => true,
                        'status' => PageSection::STATUS_DRAFT,
                        'content' => ['title' => ['en' => 'FAQ']],
                        'settings' => [
                            'faqs' => [
                                [
                                    'question' => ['en' => 'Can we add catering?'],
                                    'answer' => ['en' => 'Yes, catering can be arranged.'],
                                ],
                            ],
                        ],
                    ],
                    [
                        'id' => $hero->id,
                        'type' => PageSection::TYPE_HERO,
                        'sort_order' => 2,
                        'enabled' => true,
                        'status' => PageSection::STATUS_DRAFT,
                        'content' => ['title' => ['en' => 'Hero']],
                        'settings' => [
                            'media_type' => MediaAsset::TYPE_VIDEO,
                            'background_media_id' => $video->id,
                            'cta_label' => ['en' => 'Plan it'],
                            'cta_href' => '/contact',
                        ],
                    ],
                ],
            ])
            ->assertRedirect(route('client.landing.edit', $tenant));

        $this->assertSame('monaco_night', $tenant->fresh()->branding['palette']);
        $this->assertSame(1, $faq->fresh()->sort_order);
        $this->assertSame('Can we add catering?', $faq->fresh()->settings['faqs'][0]['question']['en']);
        $this->assertSame($video->id, $hero->fresh()->settings['background_media_id']);
    }

    public function test_landing_preview_and_publish_workflows_are_authorized_and_renderable(): void
    {
        [$tenant, $user] = $this->tenantUser();
        $page = Page::factory()->create([
            'tenant_id' => $tenant->id,
            'status' => Page::STATUS_DRAFT,
        ]);
        PageSection::factory()->forPage($page)->create([
            'content' => ['title' => ['en' => 'Preview hero']],
            'status' => PageSection::STATUS_DRAFT,
        ]);

        $this->actingAs($user)
            ->get("https://app.yachtleisure.com/client/{$tenant->slug}/landing/preview")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/home')
                ->where('is_preview', true)
                ->has('sections'),
            );

        $this->actingAs($user)
            ->post("https://app.yachtleisure.com/client/{$tenant->slug}/landing/publish")
            ->assertRedirect(route('client.landing.edit', $tenant));

        $this->assertSame(Page::STATUS_PUBLISHED, $page->fresh()->status);
        $this->assertSame(PageSection::STATUS_PUBLISHED, $page->sections()->first()->status);
    }

    public function test_public_tenant_contact_form_stores_tenant_scoped_enquiry(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'tenant-contact']);

        $this->post("https://{$tenant->slug}.yachtleisure.com/contact", [
            'name' => 'Marina Guest',
            'email' => 'guest@example.com',
            'phone' => '+34 600 100 200',
            'preferred_date' => '2026-08-21',
            'message' => 'We would like a sunset charter.',
        ])->assertRedirect();

        $lead = MarketingLead::query()->firstOrFail();

        $this->assertSame($tenant->id, $lead->tenant_id);
        $this->assertSame(MarketingLead::SOURCE_TENANT_CONTACT, $lead->source);
        $this->assertSame('guest@example.com', $lead->email);
        $this->assertStringContainsString('Preferred date: 2026-08-21', $lead->message);
    }

    public function test_public_home_resolves_section_media_faqs_and_palette(): void
    {
        $tenant = Tenant::factory()->create([
            'slug' => 'phase-four-rich-public',
            'branding' => ['palette' => 'marbella_sand'],
        ]);
        $page = Page::factory()->published()->create(['tenant_id' => $tenant->id]);
        $image = MediaAsset::factory()->create(['tenant_id' => $tenant->id]);

        PageSection::factory()->forPage($page)->published()->create([
            'type' => PageSection::TYPE_FAQ,
            'enabled' => true,
            'content' => ['title' => ['en' => 'Questions']],
            'settings' => [
                'background_media_id' => $image->id,
                'faqs' => [
                    [
                        'question' => ['en' => 'Is catering available?'],
                        'answer' => ['en' => 'Yes, premium catering is available.'],
                    ],
                ],
            ],
        ]);

        $this->get('https://phase-four-rich-public.yachtleisure.com/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/home')
                ->where('tenant.branding.palette', 'marbella_sand')
                ->where('sections.0.media.background.id', $image->id)
                ->where('sections.0.settings.faqs.0.question.en', 'Is catering available?'),
            );
    }

    public function test_all_luxury_palettes_have_readable_text_and_buttons(): void
    {
        foreach (config('yls.palettes') as $key => $palette) {
            $this->assertCount(6, config('yls.palettes'));

            $pairs = [
                'page' => ['page', 'pageForeground'],
                'surface' => ['surface', 'surfaceForeground'],
                'surface muted' => ['surfaceMuted', 'surfaceMutedForeground'],
                'surface dark' => ['surfaceDark', 'surfaceDarkForeground'],
                'card' => ['card', 'cardForeground'],
                'primary button' => ['primary', 'primaryForeground'],
                'secondary button' => ['secondary', 'secondaryForeground'],
                'accent label' => ['accent', 'accentForeground'],
                'nav' => ['navBackground', 'navForeground'],
                'hero' => ['heroBackground', 'heroForeground'],
            ];

            foreach ($pairs as $label => [$background, $foreground]) {
                $this->assertGreaterThanOrEqual(
                    4.5,
                    $this->contrastRatio($palette[$background], $palette[$foreground]),
                    "{$key} {$label} contrast is too low.",
                );
            }

            $this->assertGreaterThanOrEqual(
                3,
                $this->contrastRatio($palette['surface'], $palette['mutedForeground']),
                "{$key} muted text contrast is too low.",
            );
            $this->assertGreaterThanOrEqual(
                3,
                $this->contrastRatio($palette['surfaceMuted'], $palette['surfaceMutedForeground']),
                "{$key} muted surface supporting text contrast is too low.",
            );
        }
    }

    public function test_public_palette_preview_route_is_available_locally(): void
    {
        $this->get('https://app.yachtleisure.com/dev/public-palettes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dev/public-palettes'),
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

    private function contrastRatio(string $hexA, string $hexB): float
    {
        $luminanceA = $this->relativeLuminance($hexA);
        $luminanceB = $this->relativeLuminance($hexB);
        $lighter = max($luminanceA, $luminanceB);
        $darker = min($luminanceA, $luminanceB);

        return ($lighter + 0.05) / ($darker + 0.05);
    }

    private function relativeLuminance(string $hex): float
    {
        $hex = ltrim($hex, '#');
        $channels = [
            hexdec(substr($hex, 0, 2)) / 255,
            hexdec(substr($hex, 2, 2)) / 255,
            hexdec(substr($hex, 4, 2)) / 255,
        ];

        [$red, $green, $blue] = array_map(
            fn (float $channel): float => $channel <= 0.03928
                ? $channel / 12.92
                : (($channel + 0.055) / 1.055) ** 2.4,
            $channels,
        );

        return 0.2126 * $red + 0.7152 * $green + 0.0722 * $blue;
    }
}
