<?php

namespace App\Http\Controllers\ClientAdmin;

use App\Http\Controllers\Controller;
use App\Models\AvailabilityBlock;
use App\Models\Booking;
use App\Models\Service;
use App\Models\Tenant;
use App\Models\Yacht;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Tenant $tenant): Response
    {
        return Inertia::render('client-admin/dashboard', [
            'tenant' => [
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'public_url' => $this->publicUrl($tenant),
            ],
            'stats' => [
                'total_yachts' => Yacht::query()->count(),
                'published_yachts' => Yacht::query()->where('status', 'published')->count(),
                'pending_bookings' => Booking::query()->where('status', Booking::STATUS_PENDING_REVIEW)->count(),
                'upcoming_bookings' => Booking::query()
                    ->whereIn('status', [Booking::STATUS_APPROVED_PENDING_DEPOSIT, Booking::STATUS_DEPOSIT_PAID, Booking::STATUS_CONFIRMED])
                    ->where('starts_at', '>=', now())
                    ->count(),
                'monthly_estimated_revenue' => Booking::query()
                    ->whereIn('status', [Booking::STATUS_APPROVED_PENDING_DEPOSIT, Booking::STATUS_DEPOSIT_PAID, Booking::STATUS_CONFIRMED])
                    ->whereBetween('starts_at', [now()->startOfMonth(), now()->endOfMonth()])
                    ->sum('estimated_total'),
                'active_services' => Service::query()->where('status', Service::STATUS_ACTIVE)->count(),
                'blocked_days' => AvailabilityBlock::query()
                    ->whereIn('type', [
                        AvailabilityBlock::TYPE_UNAVAILABLE,
                        AvailabilityBlock::TYPE_MAINTENANCE,
                        AvailabilityBlock::TYPE_PRIVATE_BOOKING,
                    ])
                    ->where('starts_at', '>=', now()->startOfDay())
                    ->count(),
            ],
        ]);
    }

    private function publicUrl(Tenant $tenant): string
    {
        if ($tenant->primary_domain) {
            return sprintf('%s://%s', parse_url(config('app.url'), PHP_URL_SCHEME) ?: 'https', $tenant->primary_domain);
        }

        $appUrl = config('app.url');
        $scheme = parse_url($appUrl, PHP_URL_SCHEME) ?: 'https';
        $port = parse_url($appUrl, PHP_URL_PORT);
        $host = $tenant->slug.'.'.config('yls.domains.tenant_root');

        return $scheme.'://'.$host.($port ? ':'.$port : '');
    }
}
