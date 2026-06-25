<?php

namespace App\Providers;

use App\Models\AvailabilityBlock;
use App\Models\Booking;
use App\Models\BookingAddon;
use App\Models\Customer;
use App\Models\MediaAsset;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Payment;
use App\Models\Service;
use App\Models\Tariff;
use App\Models\Tenant;
use App\Models\Yacht;
use App\Policies\TenantOwnedPolicy;
use App\Policies\TenantPolicy;
use App\Services\Tenancy\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->scoped(TenantContext::class, fn () => new TenantContext);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Tenant::class, TenantPolicy::class);

        foreach ([
            AvailabilityBlock::class,
            Booking::class,
            BookingAddon::class,
            Customer::class,
            MediaAsset::class,
            Page::class,
            PageSection::class,
            Payment::class,
            Service::class,
            Tariff::class,
            Yacht::class,
        ] as $model) {
            Gate::policy($model, TenantOwnedPolicy::class);
        }

        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        if ($this->app->environment('local')) {
            URL::forceRootUrl(config('app.url'));
        }

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
