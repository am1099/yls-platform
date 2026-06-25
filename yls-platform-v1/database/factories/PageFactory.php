<?php

namespace Database\Factories;

use App\Models\Page;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Page>
 */
class PageFactory extends Factory
{
    protected $model = Page::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'slug' => 'home',
            'title' => [
                'en' => 'Home',
                'es' => 'Inicio',
                'ru' => 'Главная',
                'ar' => 'الرئيسية',
                'fr' => 'Accueil',
            ],
            'status' => Page::STATUS_DRAFT,
        ];
    }

    public function published(): static
    {
        return $this->state(fn (): array => [
            'status' => Page::STATUS_PUBLISHED,
        ]);
    }
}
