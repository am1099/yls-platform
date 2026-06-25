<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientAdmin\UpdateLandingPageRequest;
use App\Models\MediaAsset;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Service;
use App\Models\Tariff;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class LandingPageController extends Controller
{
    public function edit(Tenant $tenant): Response
    {
        Gate::authorize('update', $tenant);

        $page = $this->ensureHomePage($tenant);
        $this->ensureGuidedSections($tenant, $page);

        return Inertia::render('client-admin/landing/editor', [
            'tenant' => $this->tenantProp($tenant),
            'page' => $this->pageProp($page->fresh('sections')),
            'locales' => config('yls.locales'),
            'rtl_locales' => config('yls.rtl_locales'),
            'palettes' => config('yls.palettes'),
            'media_assets' => MediaAsset::query()
                ->latest()
                ->get()
                ->map(fn (MediaAsset $asset): array => $this->mediaProp($asset)),
            'services' => Service::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'name'])
                ->map(fn (Service $service): array => [
                    'id' => $service->id,
                    'name' => $service->name,
                ]),
            'tariffs' => Tariff::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'name'])
                ->map(fn (Tariff $tariff): array => [
                    'id' => $tariff->id,
                    'name' => $tariff->name,
                ]),
            'preview_url' => route('client.landing.preview', $tenant),
        ]);
    }

    public function update(UpdateLandingPageRequest $request, Tenant $tenant): RedirectResponse
    {
        Gate::authorize('update', $tenant);

        $validated = $request->validated();
        $page = $this->ensureHomePage($tenant);

        DB::transaction(function () use ($page, $tenant, $validated): void {
            $tenant->update([
                'branding' => [
                    ...($tenant->branding ?? []),
                    'palette' => $validated['branding']['palette'],
                ],
            ]);

            $page->update([
                'title' => $validated['page']['title'],
                'status' => $validated['page']['status'],
            ]);

            foreach ($validated['sections'] as $sectionPayload) {
                $section = PageSection::query()
                    ->whereKey($sectionPayload['id'] ?? 0)
                    ->where('page_id', $page->id)
                    ->first();

                if (! $section instanceof PageSection) {
                    if (isset($sectionPayload['id'])) {
                        continue;
                    }

                    $section = new PageSection([
                        'tenant_id' => $tenant->id,
                        'page_id' => $page->id,
                        'page_key' => $page->slug,
                        'type' => $sectionPayload['type'],
                    ]);
                }

                $section->fill([
                    'content' => $sectionPayload['content'],
                    'settings' => $sectionPayload['settings'] ?? [],
                    'sort_order' => $sectionPayload['sort_order'],
                    'enabled' => $sectionPayload['enabled'],
                    'status' => $sectionPayload['status'],
                ]);

                $section->save();
            }
        });

        return redirect()
            ->route('client.landing.edit', $tenant)
            ->with('success', 'Landing page draft saved.');
    }

    public function publish(Tenant $tenant): RedirectResponse
    {
        Gate::authorize('update', $tenant);

        $page = $this->ensureHomePage($tenant);
        $this->ensureGuidedSections($tenant, $page);

        DB::transaction(function () use ($page): void {
            $page->update(['status' => Page::STATUS_PUBLISHED]);

            $page->sections()->update([
                'status' => PageSection::STATUS_PUBLISHED,
            ]);
        });

        return redirect()
            ->route('client.landing.edit', $tenant)
            ->with('success', 'Landing page published.');
    }

    public function preview(Tenant $tenant): Response
    {
        Gate::authorize('update', $tenant);

        $page = $this->ensureHomePage($tenant);
        $this->ensureGuidedSections($tenant, $page);

        return Inertia::render('tenant/home', [
            'tenant' => [
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'branding' => $this->brandingProp($tenant),
            ],
            'sections' => $page->sections()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (PageSection $section): array => $this->sectionProp($section)),
            'services' => Service::query()
                ->where('status', Service::STATUS_ACTIVE)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Service $service): array => [
                    'id' => $service->id,
                    'name' => $service->name,
                    'description' => $service->description,
                    'price' => $service->price,
                    'currency' => $service->currency,
                    'pricing_type' => $service->pricing_type,
                ]),
            'tariffs' => Tariff::query()
                ->where('status', Tariff::STATUS_ACTIVE)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Tariff $tariff): array => [
                    'id' => $tariff->id,
                    'name' => $tariff->name,
                    'description' => $tariff->description,
                    'price' => $tariff->price,
                    'currency' => $tariff->currency,
                    'duration_hours' => $tariff->duration_hours,
                    'included_services' => $tariff->included_services ?? [],
                ]),
            'is_preview' => true,
        ]);
    }

    private function ensureHomePage(Tenant $tenant): Page
    {
        return Page::query()->firstOrCreate(
            [
                'tenant_id' => $tenant->id,
                'slug' => 'home',
            ],
            [
                'title' => [
                    'en' => 'Home',
                    'es' => 'Inicio',
                    'ru' => 'Главная',
                    'ar' => 'الرئيسية',
                    'fr' => 'Accueil',
                ],
                'status' => Page::STATUS_DRAFT,
            ],
        );
    }

    private function ensureGuidedSections(Tenant $tenant, Page $page): void
    {
        foreach ($this->defaultSections() as $sortOrder => $definition) {
            PageSection::query()->firstOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'page_id' => $page->id,
                    'type' => $definition['type'],
                ],
                [
                    'page_key' => $page->slug,
                    'sort_order' => $sortOrder + 1,
                    'enabled' => $definition['enabled'],
                    'status' => PageSection::STATUS_DRAFT,
                    'content' => $definition['content'],
                    'settings' => $definition['settings'] ?? [],
                ],
            );
        }
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function defaultSections(): array
    {
        return [
            [
                'type' => PageSection::TYPE_HERO,
                'enabled' => true,
                'content' => [
                    'eyebrow' => $this->localized('Marbella · Mediterranean'),
                    'title' => [
                        'en' => 'Effortless days at sea, perfectly composed.',
                        'es' => 'Días en el mar, compuestos con total naturalidad.',
                        'ru' => 'Безупречные дни в море, продуманные до деталей.',
                        'ar' => 'أيام بحرية هادئة مصممة بعناية فائقة.',
                        'fr' => 'Des journées en mer, composées avec élégance.',
                    ],
                    'description' => [
                        'en' => 'Premium yacht charters along the Costa del Sol with refined vessels, attentive crew, and unhurried luxury.',
                        'es' => 'Charters de yates premium por la Costa del Sol con embarcaciones refinadas, tripulación atenta y lujo pausado.',
                        'ru' => 'Премиальные яхт-чартеры вдоль Коста-дель-Соль: изысканные суда, внимательная команда и спокойная роскошь.',
                        'ar' => 'رحلات يخوت فاخرة على طول كوستا ديل سول مع يخوت راقية وطاقم يقظ ورفاهية هادئة.',
                        'fr' => 'Charters de yachts premium sur la Costa del Sol avec équipage attentif et luxe apaisé.',
                    ],
                ],
                'settings' => [
                    'media_type' => MediaAsset::TYPE_IMAGE,
                    'background_media_id' => null,
                    'cta_label' => $this->localized('Plan your charter'),
                    'cta_href' => '/contact',
                    'secondary_cta_label' => $this->localized('Explore the fleet'),
                    'secondary_cta_href' => '#fleet',
                    'overlay_strength' => 0.72,
                ],
            ],
            [
                'type' => PageSection::TYPE_DESTINATION,
                'enabled' => true,
                'content' => [
                    'eyebrow' => $this->localized('The experience'),
                    'title' => $this->localized('Charter, considered down to the last detail'),
                    'description' => $this->localized('Routes, timing, lunch stops, and quiet coves are shaped before departure so guests can simply arrive and relax.'),
                ],
                'settings' => [
                    'primary_media_id' => null,
                    'inset_media_id' => null,
                    'cta_label' => $this->localized('Plan your charter'),
                    'cta_href' => '/contact',
                    'media_side' => 'start',
                ],
            ],
            [
                'type' => PageSection::TYPE_YACHT_CAROUSEL,
                'enabled' => true,
                'content' => [
                    'eyebrow' => $this->localized('The fleet'),
                    'title' => $this->localized('A considered collection of yachts'),
                    'description' => $this->localized('Vessels selected for comfort, style, and seakeeping along the Mediterranean coast.'),
                ],
                'settings' => [
                    'selected_yacht_ids' => [],
                ],
            ],
            [
                'type' => PageSection::TYPE_AMENITIES,
                'enabled' => true,
                'content' => [
                    'eyebrow' => $this->localized('Concierge extras'),
                    'title' => $this->localized('Thoughtful additions for the day'),
                    'description' => $this->localized('Catering, cava, water toys, and hosted details can be tailored around each charter.'),
                ],
                'settings' => [
                    'selected_service_ids' => [],
                ],
            ],
            [
                'type' => PageSection::TYPE_TARIFFS,
                'enabled' => true,
                'content' => [
                    'eyebrow' => $this->localized('Packages'),
                    'title' => $this->localized('Simple charter packages to start from'),
                    'description' => $this->localized('Clear starting points help guests understand durations, inclusions, and the shape of each experience.'),
                ],
                'settings' => [
                    'selected_tariff_ids' => [],
                ],
            ],
            [
                'type' => PageSection::TYPE_TESTIMONIALS,
                'enabled' => true,
                'content' => [
                    'eyebrow' => $this->localized('Guest notes'),
                    'title' => $this->localized('Discreet service, remembered long after docking'),
                    'description' => $this->localized('A refined proof section for guest feedback and operator trust signals.'),
                ],
                'settings' => [
                    'testimonials' => [
                        [
                            'quote' => $this->localized('Flawless from booking to disembarking. The crew anticipated everything.'),
                            'author' => 'Eleanor V.',
                            'detail' => 'Private celebration',
                        ],
                    ],
                ],
            ],
            [
                'type' => PageSection::TYPE_FAQ,
                'enabled' => true,
                'content' => [
                    'eyebrow' => $this->localized('Questions'),
                    'title' => $this->localized('Everything guests need before boarding'),
                    'description' => $this->localized('Use this section for booking, crew, catering, weather, and route questions.'),
                ],
                'settings' => [
                    'faqs' => [
                        [
                            'question' => $this->localized('How do I reserve a charter?'),
                            'answer' => $this->localized('Submit a request with your preferred date and yacht. Our team confirms availability and tailors the experience before any payment.'),
                        ],
                    ],
                ],
            ],
            [
                'type' => PageSection::TYPE_CONTACT_CTA,
                'enabled' => true,
                'content' => [
                    'eyebrow' => $this->localized('Private enquiry'),
                    'title' => $this->localized('Begin planning your day at sea'),
                    'description' => $this->localized('Share your preferred date, guests, and occasion. The team will shape the route and confirm availability.'),
                ],
                'settings' => [
                    'background_media_id' => null,
                    'cta_label' => $this->localized('Plan your charter'),
                    'cta_href' => '/contact',
                ],
            ],
            [
                'type' => PageSection::TYPE_SAILING_MAP_INTRO,
                'enabled' => false,
                'content' => [
                    'eyebrow' => $this->localized('Routes'),
                    'title' => $this->localized('From Marbella Bay to hidden coves'),
                    'description' => $this->localized('Introduce signature routes and itinerary previews for guests.'),
                ],
                'settings' => [
                    'map_media_id' => null,
                ],
            ],
            [
                'type' => PageSection::TYPE_ADDONS,
                'enabled' => false,
                'content' => [
                    'eyebrow' => $this->localized('Add-ons'),
                    'title' => $this->localized('Elevate the charter'),
                    'description' => $this->localized('Highlight premium add-ons when your service catalogue is ready.'),
                ],
                'settings' => [
                    'selected_service_ids' => [],
                ],
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    private function localized(string $value): array
    {
        return collect(config('yls.locales'))->mapWithKeys(fn (string $locale): array => [
            $locale => $value,
        ])->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function pageProp(Page $page): array
    {
        return [
            'id' => $page->id,
            'slug' => $page->slug,
            'title' => $page->title,
            'status' => $page->status,
            'sections' => $page->sections->map(fn (PageSection $section): array => $this->sectionProp($section)),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function sectionProp(PageSection $section): array
    {
        return [
            'id' => $section->id,
            'type' => $section->type,
            'sort_order' => $section->sort_order,
            'enabled' => $section->enabled,
            'status' => $section->status,
            'content' => $section->content ?? [],
            'settings' => $section->settings ?? [],
            'media' => $this->sectionMediaProp($section),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function sectionMediaProp(PageSection $section): array
    {
        $settings = $section->settings ?? [];
        $fields = [
            'background' => $settings['background_media_id'] ?? null,
            'primary' => $settings['primary_media_id'] ?? null,
            'inset' => $settings['inset_media_id'] ?? null,
            'map' => $settings['map_media_id'] ?? null,
        ];

        return collect($fields)
            ->map(fn (mixed $id): ?MediaAsset => $id ? MediaAsset::query()->find($id) : null)
            ->filter()
            ->map(fn (MediaAsset $asset): array => $this->mediaProp($asset))
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function mediaProp(MediaAsset $asset): array
    {
        return [
            'id' => $asset->id,
            'type' => $asset->type,
            'url' => $asset->url(),
            'alt' => $asset->alt ?? [],
            'mime_type' => $asset->mime_type,
            'size' => $asset->size,
            'original_name' => $asset->original_name,
        ];
    }

    /**
     * @return array<string, string>
     */
    private function tenantProp(Tenant $tenant): array
    {
        return [
            'name' => $tenant->name,
            'slug' => $tenant->slug,
            'branding' => $this->brandingProp($tenant),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function brandingProp(Tenant $tenant): array
    {
        $paletteKey = $this->normalizePaletteKey($tenant->branding['palette'] ?? null);

        return [
            ...($tenant->branding ?? []),
            'palette' => $paletteKey,
            'palette_values' => config("yls.palettes.{$paletteKey}", config('yls.palettes.deep_mediterranean')),
        ];
    }

    private function normalizePaletteKey(?string $palette): string
    {
        return match ($palette) {
            'marbella_gold' => 'deep_mediterranean',
            'deep_sea_teal' => 'emerald_marina',
            'porto_nero' => 'monaco_night',
            'champagne_sand' => 'marbella_sand',
            'azure_riviera' => 'aegean_blue',
            'pearl_olive' => 'pearl_minimal',
            default => array_key_exists((string) $palette, config('yls.palettes', []))
                ? (string) $palette
                : 'deep_mediterranean',
        };
    }
}
