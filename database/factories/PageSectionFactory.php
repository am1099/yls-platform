<?php

namespace Database\Factories;

use App\Models\Page;
use App\Models\PageSection;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PageSection>
 */
class PageSectionFactory extends Factory
{
    protected $model = PageSection::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'page_id' => null,
            'page_key' => 'home',
            'type' => PageSection::TYPE_HERO,
            'content' => [
                'eyebrow' => [
                    'en' => 'Marbella yacht charters',
                    'es' => 'Charters de yates en Marbella',
                    'ru' => 'Яхт-чартеры в Марбелье',
                    'ar' => 'رحلات يخوت في ماربيا',
                    'fr' => 'Charters de yachts à Marbella',
                ],
                'title' => [
                    'en' => fake()->sentence(5),
                    'es' => fake()->sentence(5),
                    'ru' => fake()->sentence(5),
                    'ar' => fake()->sentence(5),
                    'fr' => fake()->sentence(5),
                ],
                'description' => [
                    'en' => fake()->paragraph(),
                    'es' => fake()->paragraph(),
                    'ru' => fake()->paragraph(),
                    'ar' => fake()->paragraph(),
                    'fr' => fake()->paragraph(),
                ],
            ],
            'settings' => [],
            'sort_order' => 10,
            'enabled' => true,
            'status' => PageSection::STATUS_DRAFT,
            'ai_generated' => false,
            'ai_prompt' => null,
            'ai_raw_response' => null,
        ];
    }

    public function forPage(Page $page): static
    {
        return $this->state(fn (): array => [
            'tenant_id' => $page->tenant_id,
            'page_id' => $page->id,
            'page_key' => $page->slug,
        ]);
    }

    public function published(): static
    {
        return $this->state(fn (): array => [
            'status' => PageSection::STATUS_PUBLISHED,
        ]);
    }

    public function disabled(): static
    {
        return $this->state(fn (): array => [
            'enabled' => false,
        ]);
    }
}
