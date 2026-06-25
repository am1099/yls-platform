<?php

namespace App\Http\Middleware;

use App\Services\Tenancy\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class DetectPublicLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $locales = config('yls.locales', ['en']);
        $tenant = app(TenantContext::class)->tenant();
        $tenantDefaultLocale = $tenant?->default_locale ?? config('app.locale', 'en');

        $locale = $this->firstSupported([
            $this->routeLocale($request, $locales),
            $request->cookie('yls_locale'),
            $this->browserLocale($request),
            $tenantDefaultLocale,
            config('app.locale', 'en'),
        ], $locales);

        app()->setLocale($locale);
        Inertia::share([
            'locale' => $locale,
            'direction' => in_array($locale, config('yls.rtl_locales', []), true) ? 'rtl' : 'ltr',
        ]);

        $response = $next($request);
        $response->headers->setCookie(cookie('yls_locale', $locale, 60 * 24 * 365));

        return $response;
    }

    /**
     * @param  array<int, string|null>  $candidates
     * @param  array<int, string>  $locales
     */
    private function firstSupported(array $candidates, array $locales): string
    {
        foreach ($candidates as $candidate) {
            if (! is_string($candidate) || $candidate === '') {
                continue;
            }

            $locale = strtolower(substr($candidate, 0, 2));

            if (in_array($locale, $locales, true)) {
                return $locale;
            }
        }

        return $locales[0] ?? 'en';
    }

    private function browserLocale(Request $request): ?string
    {
        $language = $request->server('HTTP_ACCEPT_LANGUAGE');

        if (! is_string($language) || $language === '') {
            return null;
        }

        return explode(',', $language)[0] ?? null;
    }

    /**
     * @param  array<int, string>  $locales
     */
    private function routeLocale(Request $request, array $locales): ?string
    {
        $routeLocale = $request->route('locale');

        if (is_string($routeLocale)) {
            return $routeLocale;
        }

        $firstSegment = $request->segment(1);

        return in_array($firstSegment, $locales, true) ? $firstSegment : null;
    }
}
