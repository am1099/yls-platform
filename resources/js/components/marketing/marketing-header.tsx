import { PublicNavbar } from '@/components/public/public-navbar';
import { resolveAppDomainUrl } from '@/lib/resolve-app-domain-url';
import { login } from '@/routes';

const navLinks = [
    { label: 'Platform', href: '/#features' },
    { label: 'How it works', href: '/#how-it-works' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Contact', href: '/contact' },
] as const;

export function MarketingHeader() {
    return (
        <PublicNavbar
            navLinks={navLinks}
            primary={{ label: 'Request a demo', href: '/request-demo' }}
            secondary={{
                label: 'Sign in',
                href: resolveAppDomainUrl(login.url()),
                external: true,
            }}
            mobileTitle="Yacht Leisure Services"
        />
    );
}
