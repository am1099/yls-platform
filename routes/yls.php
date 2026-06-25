<?php

use App\Http\Controllers\ClientAdmin\AvailabilityBlockController as ClientAvailabilityBlockController;
use App\Http\Controllers\ClientAdmin\BookingController as ClientBookingController;
use App\Http\Controllers\ClientAdmin\CustomerController as ClientCustomerController;
use App\Http\Controllers\ClientAdmin\DashboardController as ClientDashboardController;
use App\Http\Controllers\ClientAdmin\LandingPageController as ClientLandingPageController;
use App\Http\Controllers\ClientAdmin\MediaAssetController as ClientMediaAssetController;
use App\Http\Controllers\ClientAdmin\ServiceController as ClientServiceController;
use App\Http\Controllers\ClientAdmin\TariffController as ClientTariffController;
use App\Http\Controllers\ClientAdmin\TenantSettingsController as ClientTenantSettingsController;
use App\Http\Controllers\ClientAdmin\YachtController as ClientYachtController;
use App\Http\Controllers\Marketing\MarketingLeadController;
use App\Http\Controllers\Public\BookingRequestController;
use App\Http\Controllers\Public\BookingStatusController;
use App\Http\Controllers\Public\TariffController;
use App\Http\Controllers\Public\TenantContactController;
use App\Http\Controllers\Public\TenantHomeController;
use App\Http\Controllers\Public\YachtController;
use App\Http\Controllers\SuperAdmin\DashboardController as SuperAdminDashboardController;
use Illuminate\Support\Facades\Route;

$registerTenantPublicRoutes = function (string $namePrefix = ''): void {
    Route::get('/', TenantHomeController::class)->name($namePrefix.'home');
    Route::get('/yachts/{slug}', [YachtController::class, 'show'])->name($namePrefix.'yachts.show');
    Route::get('/tariffs/{tariff}', [TariffController::class, 'show'])->name($namePrefix.'tariffs.show');

    Route::get('/book/{yacht}', [BookingRequestController::class, 'create'])->name($namePrefix.'bookings.create');
    Route::post('/book/{yacht}', [BookingRequestController::class, 'store'])->name($namePrefix.'bookings.store');
    Route::get('/booking/{reference}', BookingStatusController::class)->name($namePrefix.'bookings.show');
    Route::get('/contact', [TenantContactController::class, 'create'])->name($namePrefix.'contact');
    Route::post('/contact', [TenantContactController::class, 'store'])->name($namePrefix.'contact.store');
};

$registerMarketingRoutes = function (string $namePrefix = ''): void {
    Route::inertia('/', 'marketing/home')->name($namePrefix.'home');
    Route::inertia('/pricing', 'marketing/pricing')->name($namePrefix.'pricing');
    Route::inertia('/privacy', 'marketing/privacy')->name($namePrefix.'privacy');
    Route::inertia('/terms', 'marketing/terms')->name($namePrefix.'terms');
    Route::inertia('/contact', 'marketing/contact')->name($namePrefix.'contact');
    Route::post('/contact', [MarketingLeadController::class, 'store'])->name($namePrefix.'contact.store');
    Route::inertia('/request-demo', 'marketing/request-demo')->name($namePrefix.'request-demo');
    Route::post('/request-demo', [MarketingLeadController::class, 'store'])->name($namePrefix.'request-demo.store');
};

Route::domain(config('yls.domains.marketing'))
    ->middleware('public.locale')
    ->group(function () use ($registerMarketingRoutes): void {
        $registerMarketingRoutes('marketing.');

        foreach (array_filter(config('yls.locales'), fn (string $locale): bool => $locale !== 'en') as $locale) {
            Route::prefix($locale)
                ->name($locale.'.marketing.')
                ->group(function () use ($registerMarketingRoutes): void {
                    $registerMarketingRoutes();
                });
        }
    });

Route::domain(config('yls.domains.app'))->group(function (): void {
    Route::inertia('/', 'app/home')->name('app.home');

    if (app()->environment(['local', 'testing'])) {
        Route::inertia('/dev/public-palettes', 'dev/public-palettes')->name('dev.public-palettes');
    }

    Route::middleware(['auth', 'verified', 'platform.super_admin'])
        ->prefix('super-admin')
        ->name('super-admin.')
        ->group(function (): void {
            Route::get('/', SuperAdminDashboardController::class)->name('dashboard');
        });

    Route::middleware(['auth', 'verified', 'tenant.member'])
        ->prefix('client/{tenant:slug}')
        ->name('client.')
        ->group(function (): void {
            Route::get('/', ClientDashboardController::class)->name('dashboard');
            Route::get('/landing', [ClientLandingPageController::class, 'edit'])->name('landing.edit');
            Route::patch('/landing', [ClientLandingPageController::class, 'update'])->name('landing.update');
            Route::post('/landing/publish', [ClientLandingPageController::class, 'publish'])->name('landing.publish');
            Route::get('/landing/preview', [ClientLandingPageController::class, 'preview'])->name('landing.preview');
            Route::get('/media-assets', [ClientMediaAssetController::class, 'index'])->name('media-assets.index');
            Route::post('/media-assets', [ClientMediaAssetController::class, 'store'])->name('media-assets.store');
            Route::patch('/media-assets/{mediaAsset}', [ClientMediaAssetController::class, 'update'])->name('media-assets.update');
            Route::delete('/media-assets/{mediaAsset}', [ClientMediaAssetController::class, 'destroy'])->name('media-assets.destroy');
            Route::get('/yachts', [ClientYachtController::class, 'index'])->name('yachts.index');
            Route::get('/yachts/create', [ClientYachtController::class, 'create'])->name('yachts.create');
            Route::post('/yachts', [ClientYachtController::class, 'store'])->name('yachts.store');
            Route::get('/yachts/{yacht}', [ClientYachtController::class, 'show'])->name('yachts.show');
            Route::get('/yachts/{yacht}/edit', [ClientYachtController::class, 'edit'])->name('yachts.edit');
            Route::put('/yachts/{yacht}', [ClientYachtController::class, 'update'])->name('yachts.update');
            Route::delete('/yachts/{yacht}', [ClientYachtController::class, 'destroy'])->name('yachts.destroy');
            Route::get('/bookings', [ClientBookingController::class, 'index'])->name('bookings.index');
            Route::get('/bookings/{booking}', [ClientBookingController::class, 'show'])->name('bookings.show');
            Route::post('/bookings/{booking}/approve', [ClientBookingController::class, 'approve'])->name('bookings.approve');
            Route::post('/bookings/{booking}/reject', [ClientBookingController::class, 'reject'])->name('bookings.reject');
            Route::get('/customers', [ClientCustomerController::class, 'index'])->name('customers.index');
            Route::get('/settings', [ClientTenantSettingsController::class, 'index'])->name('settings.index');
            Route::patch('/settings', [ClientTenantSettingsController::class, 'update'])->name('settings.update');
            Route::patch('/services/{service}/toggle-status', [ClientServiceController::class, 'toggleStatus'])->name('services.toggle-status');
            Route::resource('services', ClientServiceController::class)->except('show');
            Route::patch('/tariffs/{tariff}/toggle-status', [ClientTariffController::class, 'toggleStatus'])->name('tariffs.toggle-status');
            Route::resource('tariffs', ClientTariffController::class)->except('show');
            Route::resource('availability', ClientAvailabilityBlockController::class)
                ->parameters(['availability' => 'availability_block'])
                ->except('show');
        });
});

Route::domain('{tenant_slug}.'.config('yls.domains.tenant_root'))
    ->middleware(['tenant.hostname', 'public.locale'])
    ->name('tenant.')
    ->group(function () use ($registerTenantPublicRoutes): void {
        $registerTenantPublicRoutes();

        foreach (array_filter(config('yls.locales'), fn (string $locale): bool => $locale !== 'en') as $locale) {
            Route::prefix($locale)
                ->name($locale.'.')
                ->group(function () use ($registerTenantPublicRoutes): void {
                    $registerTenantPublicRoutes();
                });
        }
    });
