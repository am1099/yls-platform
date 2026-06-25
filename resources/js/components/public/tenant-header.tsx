import { usePage } from '@inertiajs/react';
import { PublicNavbar } from '@/components/public/public-navbar';

const navLinks = [
    { label: 'Fleet', href: '#fleet' },
    { label: 'Destinations', href: '#destinations' },
    { label: 'Experiences', href: '#experiences' },
    { label: 'Contact', href: '/contact' },
] as const;

export function TenantHeader() {
    const { tenant } = usePage().props as {
        tenant: { name: string; slug: string } | null;
    };

    return (
        <PublicNavbar
            navLinks={navLinks}
            primary={{ label: 'Enquire', href: '/contact' }}
            mobileTitle={tenant?.name ?? 'Menu'}
        />
    );
}
