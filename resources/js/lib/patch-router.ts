import { router } from '@inertiajs/react';
import { resolveLocalUrl } from '@/lib/resolve-local-url';

type UrlMethodPair = {
    url: string;
    method: string;
};

function isUrlMethodPair(href: unknown): href is UrlMethodPair {
    return (
        typeof href === 'object' &&
        href !== null &&
        'url' in href &&
        typeof (href as UrlMethodPair).url === 'string'
    );
}

export function patchRouterForLocalDevelopment(): void {
    if (import.meta.env.PROD) {
        return;
    }

    const originalVisit = router.visit.bind(router);

    router.visit = (href, options) => {
        if (typeof href === 'string') {
            return originalVisit(resolveLocalUrl(href), options);
        }

        if (isUrlMethodPair(href)) {
            return originalVisit(
                { ...href, url: resolveLocalUrl(href.url) },
                options,
            );
        }

        return originalVisit(href, options);
    };
}
