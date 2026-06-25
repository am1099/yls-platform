<?php

namespace Database\Seeders;

use App\Models\Tenant;
use App\Models\User;
use App\Models\Yacht;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['email' => 'superadmin@yachtleisure.com'],
            [
                'name' => 'Platform Super Admin',
                'password' => Hash::make('password'),
                'is_super_admin' => true,
                'locale' => 'en',
            ],
        );

        $demoTenant = Tenant::query()->firstOrCreate(
            ['slug' => 'demo-marbella'],
            [
                'name' => 'Demo Marbella Yachts',
                'plan' => 'starter',
                'status' => Tenant::STATUS_ACTIVE,
                'default_locale' => 'en',
                'supported_locales' => ['en', 'es', 'ru', 'ar'],
                'timezone' => 'Europe/Madrid',
                'branding' => [
                    'primary' => '#0f766e',
                    'accent' => '#d4af37',
                ],
                'payment_settings' => [
                    'stripe_bookings_enabled' => true,
                    'manual_fallback_enabled' => true,
                ],
            ],
        );

        $clientAdmin = User::query()->firstOrCreate(
            ['email' => 'admin@demo-marbella.test'],
            [
                'name' => 'Demo Client Admin',
                'password' => Hash::make('password'),
                'locale' => 'en',
            ],
        );

        $demoTenant->users()->syncWithoutDetaching([
            $clientAdmin->getKey() => ['role' => User::ROLE_CLIENT_ADMIN],
        ]);

        Yacht::query()->firstOrCreate(
            ['tenant_id' => $demoTenant->getKey(), 'slug' => 'sunseeker-manhattan-52'],
            [
                'name' => [
                    'en' => 'Sunseeker Manhattan 52',
                    'es' => 'Sunseeker Manhattan 52',
                    'ru' => 'Sunseeker Manhattan 52',
                    'ar' => 'سون سيكر مانهاتن 52',
                ],
                'description' => [
                    'en' => 'A premium Marbella charter yacht for day cruises.',
                ],
                'location_city' => 'Marbella',
                'marina' => 'Puerto Banus',
                'capacity' => 10,
                'specs' => [
                    'length_m' => 16,
                    'cabins' => 3,
                ],
                'status' => 'published',
            ],
        );

        Yacht::query()->firstOrCreate(
            ['tenant_id' => $demoTenant->getKey(), 'slug' => 'princess-v65'],
            [
                'name' => [
                    'en' => 'Princess V65',
                    'es' => 'Princess V65',
                    'ru' => 'Princess V65',
                    'ar' => 'برنسس V65',
                ],
                'description' => [
                    'en' => 'A spacious yacht for coastal routes and celebrations.',
                ],
                'location_city' => 'Marbella',
                'marina' => 'Puerto Banus',
                'capacity' => 12,
                'specs' => [
                    'length_m' => 20,
                    'cabins' => 4,
                ],
                'status' => 'published',
            ],
        );
    }
}
