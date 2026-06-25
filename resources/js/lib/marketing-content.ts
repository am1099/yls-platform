import type { PricingTier } from '@/components/marketing/pricing-card';

export const marketingPricingTiers: PricingTier[] = [
    {
        name: 'Starter',
        price: '€149',
        period: '/ month',
        description: 'For a single yacht operator getting online quickly.',
        features: [
            'One yacht on your public site',
            'Multilingual landing page',
            'Booking request workflow',
            'Stripe deposit payments',
            'Email support',
        ],
        ctaLabel: 'Request a demo',
        ctaHref: '/request-demo',
    },
    {
        name: 'Professional',
        price: '€349',
        period: '/ month',
        description: 'For growing fleets with a premium guest experience.',
        features: [
            'Up to 5 yachts',
            'Full media library',
            'Services & add-ons',
            'Availability calendar',
            'Customer management',
            'Priority support',
        ],
        highlighted: true,
        ctaLabel: 'Request a demo',
        ctaHref: '/request-demo',
    },
    {
        name: 'Enterprise',
        price: 'Custom',
        description: 'For established operators with complex requirements.',
        features: [
            'Unlimited yachts',
            'Custom domains',
            'Dedicated onboarding',
            'Advanced reporting',
            'SLA & account manager',
            'White-glove migration',
        ],
        ctaLabel: 'Talk to sales',
        ctaHref: '/contact',
    },
];

export const marketingFeatures = [
    {
        title: 'Multilingual guest sites',
        description:
            'Launch polished public sites in English, Spanish, Russian, and Arabic — with full RTL support.',
    },
    {
        title: 'Fleet & media library',
        description:
            'Showcase every yacht with high-resolution galleries, specs, and editorial layouts.',
    },
    {
        title: 'Booking & deposits',
        description:
            'Accept charter requests, approve bookings, and collect Stripe deposit payments seamlessly.',
    },
    {
        title: 'Stripe subscriptions',
        description:
            'Manage your platform subscription and guest payments through integrated Stripe.',
    },
    {
        title: 'Sailing route maps',
        description:
            'Interactive Mapbox routes from marina to anchor spots — curated coastal itineraries.',
    },
    {
        title: 'AI content drafts',
        description:
            'Generate landing section copy from your yacht photos and notes — review before publishing.',
    },
] as const;

export const marketingHowItWorks = [
    {
        step: 1,
        title: 'Request access',
        description:
            'Tell us about your fleet and goals. We set up your tenant and guide you through onboarding.',
    },
    {
        step: 2,
        title: 'Build your presence',
        description:
            'Upload yachts, configure your landing sections, tariffs, and services in the guided admin.',
    },
    {
        step: 3,
        title: 'Take bookings',
        description:
            'Guests discover your site, submit charter requests, and pay deposits — you stay in control.',
    },
] as const;

export const marketingTestimonials = [
    {
        quote: 'We replaced three separate tools with one platform. Our guests notice the difference.',
        author: 'Carlos M.',
        detail: 'Marbella charter operator',
    },
    {
        quote: 'The multilingual site alone paid for itself within the first season.',
        author: 'Elena R.',
        detail: 'Fleet owner, Costa del Sol',
    },
    {
        quote: 'Finally, a booking flow that feels as premium as our yachts.',
        author: 'James T.',
        detail: 'Luxury day charter',
    },
];

export const marketingFaqs = [
    {
        question: 'Who is Yacht Leisure Services for?',
        answer: 'Yacht charter operators and fleet owners who want a professional online presence, booking workflow, and payment collection without building a custom website.',
    },
    {
        question: 'How long does onboarding take?',
        answer: 'Most operators are live within a week. We help you upload your fleet, configure your landing page, and connect Stripe during onboarding.',
    },
    {
        question: 'Can I use my own domain?',
        answer: 'Yes. Every tenant gets a subdomain immediately, and custom domains are available on Professional and Enterprise plans.',
    },
    {
        question: 'Do you support multiple languages?',
        answer: 'Yes. Guest-facing sites support English, Spanish, Russian, and Arabic with full RTL layout for Arabic.',
    },
];

export const marketingPricingFaqs = [
    {
        question: 'Is there a free trial?',
        answer: 'We offer a guided demo and onboarding period. Contact us to discuss trial access for your fleet.',
    },
    {
        question: 'Can I change plans later?',
        answer: 'Yes. Upgrade or downgrade as your fleet grows. Changes take effect at the next billing cycle.',
    },
    {
        question: 'What payment methods do you accept?',
        answer: 'Platform subscriptions are billed via Stripe. Your guests pay charter deposits through your connected Stripe account.',
    },
];
