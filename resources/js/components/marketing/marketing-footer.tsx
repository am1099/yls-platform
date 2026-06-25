import { PremiumFooter } from '@/components/public/premium-footer';

export function MarketingFooter() {
    return (
        <PremiumFooter
            blurb="The premium operating system for yacht charter businesses — fleet, bookings, payments, and multilingual guest sites in one calm place."
            columns={[
                {
                    title: 'Product',
                    links: [
                        { label: 'Platform', href: '/#features' },
                        { label: 'How it works', href: '/#how-it-works' },
                        { label: 'Pricing', href: '/pricing' },
                        { label: 'Request a demo', href: '/request-demo' },
                    ],
                },
                {
                    title: 'Company',
                    links: [
                        { label: 'Contact', href: '/contact' },
                        { label: 'Privacy policy', href: '/privacy' },
                        { label: 'Terms of service', href: '/terms' },
                    ],
                },
            ]}
            contact={{
                title: 'Marbella',
                lines: ['Puerto Banús', '29660 Marbella, Spain'],
                phone: '+34 000 000 000',
            }}
        />
    );
}
