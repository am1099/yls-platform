/**
 * Build absolute URLs on the app subdomain (e.g. sign-in from marketing site).
 */
export function resolveAppDomainUrl(path: string): string {
    if (typeof window === 'undefined') {
        return path;
    }

    const { protocol, port } = window.location;
    const portSuffix = port ? `:${port}` : '';
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;

    return `${protocol}//app.yachtleisure.com${portSuffix}${normalizedPath}`;
}
