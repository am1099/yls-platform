/**
 * Wayfinder emits protocol-relative app-domain URLs (//app.yachtleisure.com/...).
 * On local dev (e.g. :8000) those resolve to port 80 and break navigation.
 */
export function resolveLocalUrl(url: string): string {
    if (typeof window === 'undefined') {
        return url;
    }

    const { origin, hostname, protocol } = window.location;

    if (url.startsWith('//')) {
        const rest = url.slice(2);
        const slashIndex = rest.indexOf('/');
        const urlHost = slashIndex === -1 ? rest : rest.slice(0, slashIndex);
        const path = slashIndex === -1 ? '/' : rest.slice(slashIndex);

        if (urlHost.split(':')[0] === hostname) {
            return `${origin}${path}`;
        }

        return `${protocol}//${urlHost}${path}`;
    }

    try {
        const parsed = new URL(url, origin);

        if (
            parsed.hostname === hostname &&
            parsed.port !== window.location.port
        ) {
            return `${origin}${parsed.pathname}${parsed.search}${parsed.hash}`;
        }
    } catch {
        return url;
    }

    return url;
}
