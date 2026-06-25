import { PremiumFooter } from '@/components/public/premium-footer';

export function TenantFooter() {
    return (
        <PremiumFooter
            blurb="Curated yacht charters along the Costa del Sol — premium day cruises, celebrations, and bespoke Mediterranean experiences."
            columns={[
                {
                    title: 'Explore',
                    links: [
                        { label: 'The fleet', href: '#fleet' },
                        { label: 'Destinations', href: '#destinations' },
                        { label: 'Experiences', href: '#experiences' },
                        { label: 'Contact', href: '/contact' },
                    ],
                },
                {
                    title: 'Charter',
                    links: [
                        { label: 'Plan a charter', href: '/contact' },
                        { label: 'Private events', href: '/contact' },
                        { label: 'Sunset cruises', href: '#experiences' },
                    ],
                },
            ]}
            contact={{
                title: 'Marina',
                lines: ['Puerto Banús', '29660 Marbella, Spain'],
                phone: '+34 000 000 000',
            }}
        />
    );
}
