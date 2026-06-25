import { Head, Link } from '@inertiajs/react';
import { CtaBand } from '@/components/marketing/cta-band';
import { FeatureGrid } from '@/components/marketing/feature-grid';
import { HowItWorks } from '@/components/marketing/how-it-works';
import { PricingCard } from '@/components/marketing/pricing-card';
import { CinematicScrollGallery } from '@/components/motion/cinematic-scroll-gallery';
import { DestinationSplitSection } from '@/components/public/destination-split-section';
import { EditorialSectionIntro } from '@/components/public/editorial-section-intro';
import { LuxuryFaq } from '@/components/public/luxury-faq';
import { LuxuryHero } from '@/components/public/luxury-hero';
import { TestimonialMarquee } from '@/components/public/testimonial-marquee';
import { demoMedia } from '@/lib/demo-media';
import {
    marketingFaqs,
    marketingFeatures,
    marketingHowItWorks,
    marketingPricingTiers,
    marketingTestimonials,
} from '@/lib/marketing-content';

const featureImages = [
    demoMedia.features.multilingual,
    demoMedia.features.fleet,
    demoMedia.features.booking,
    demoMedia.features.payments,
    demoMedia.features.maps,
    demoMedia.features.ai,
];

const showcaseItems = [
    {
        id: 1,
        title: 'Fleet showcase',
        caption: 'Image-led yacht galleries on every tenant site',
        imageUrl: demoMedia.fleet.sunseeker,
    },
    {
        id: 2,
        title: 'Coastal routes',
        caption: 'Interactive sailing maps for guest discovery',
        imageUrl: demoMedia.scenes.marina,
    },
    {
        id: 3,
        title: 'Premium booking',
        caption: 'Mobile-first charter requests with deposit payments',
        imageUrl: demoMedia.onboard.dinner,
    },
    {
        id: 4,
        title: 'Multilingual',
        caption: 'English, Spanish, Russian, and Arabic with RTL',
        imageUrl: demoMedia.scenes.cove,
    },
];

const operatorValues = [
    {
        title: 'A presence worthy of your fleet',
        description:
            'Editorial layouts, cinematic galleries, and refined typography — your brand finally looks as premium as the yachts.',
    },
    {
        title: 'One calm system, end to end',
        description:
            'Fleet, availability, enquiries, deposits, and content live together — no spreadsheets, no scattered inboxes.',
    },
    {
        title: 'Built for an international clientele',
        description:
            'Four languages with full Arabic RTL, EUR-first payments, and a booking flow guests complete in under five steps.',
    },
];

export default function MarketingHome() {
    const features = marketingFeatures.map((feature, index) => ({
        ...feature,
        imageUrl: featureImages[index]!,
    }));

    const professionalTier = marketingPricingTiers.find(
        (tier) => tier.highlighted,
    )!;

    return (
        <>
            <Head title="Yacht charter platform for operators" />

            <LuxuryHero
                eyebrow="The yacht charter platform"
                title="Run a world-class charter business."
                subtitle="Yacht Leisure Services gives operators a cinematic multilingual presence, fleet management, a refined booking workflow, and Stripe payments — without building a custom website."
                primaryCta={{ label: 'Request a demo', href: '/request-demo' }}
                secondaryCta={{ label: 'View pricing', href: '/pricing' }}
                backgroundImageUrl={demoMedia.hero.marketing}
                meta={[
                    { value: '4', label: 'Languages' },
                    { value: '≤5', label: 'Step booking' },
                    { value: '1', label: 'Unified platform' },
                    { value: 'EUR', label: 'First payments' },
                ]}
            />

            <section
                id="features"
                className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
            >
                <EditorialSectionIntro
                    eyebrow="The platform"
                    heading="Everything your charter business needs"
                    description="From your first yacht listing to deposit collection — one calm, premium system."
                    size="lg"
                />
                <div className="mt-14">
                    <FeatureGrid features={features} />
                </div>
            </section>

            <section className="bg-muted/60 py-24 lg:py-32">
                <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                    <DestinationSplitSection
                        eyebrow="Why operators switch"
                        heading="From scattered tools to one composed system"
                        body={[
                            'Most operators juggle a website builder, a booking inbox, a payment link, and a translator. The seams show — and guests feel them.',
                            'Yacht Leisure Services replaces the patchwork with a single, considered platform. Your fleet, content, enquiries, and deposits move in concert.',
                        ]}
                        primaryImage={{
                            src: demoMedia.onboard.deck,
                            alt: 'Guests relaxing on a yacht deck',
                        }}
                        insetImage={{
                            src: demoMedia.onboard.champagne,
                            alt: 'Champagne service on board',
                        }}
                        cta={{
                            label: 'See how it works',
                            href: '#how-it-works',
                        }}
                        mediaSide="end"
                    />
                </div>
            </section>

            <section
                id="how-it-works"
                className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
            >
                <EditorialSectionIntro
                    eyebrow="How it works"
                    heading="Live in days, not months"
                    description="We guide you from demo to first booking with a structured onboarding path."
                />
                <div className="mt-16">
                    <HowItWorks steps={[...marketingHowItWorks]} />
                </div>
            </section>

            <section className="bg-muted/60 py-24 lg:py-32">
                <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                    <EditorialSectionIntro
                        eyebrow="Product showcase"
                        heading="Built for operators who care about presentation"
                        description="Every tenant site inherits the same polished design language your guests expect."
                    />
                </div>
                <div className="mt-14">
                    <CinematicScrollGallery items={showcaseItems} />
                </div>
            </section>

            <section className="surface-dark relative isolate overflow-hidden bg-yls-ink py-24 text-white lg:py-32">
                <img
                    src={demoMedia.scenes.sunset}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 -z-10 size-full object-cover opacity-25"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-b from-yls-ink via-yls-ink/90 to-yls-ink" />
                <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                    <EditorialSectionIntro
                        eyebrow="Why operators choose us"
                        heading="Premium by default, calm by design"
                        tone="light"
                        size="lg"
                    />
                    <div className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-white/10 md:grid-cols-3">
                        {operatorValues.map((value, index) => (
                            <div
                                key={value.title}
                                className="flex flex-col gap-4 bg-yls-ink p-8"
                            >
                                <span className="font-display text-3xl text-yls-gold">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <h3 className="font-display text-2xl leading-tight font-normal text-white">
                                    {value.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-white/65">
                                    {value.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32">
                <EditorialSectionIntro
                    eyebrow="Pricing"
                    heading="Plans that scale with your fleet"
                    description="Start with one yacht or run a full fleet — upgrade as you grow."
                    align="center"
                />
                <div className="mt-16 grid gap-6 lg:grid-cols-3 lg:items-center">
                    {marketingPricingTiers.map((tier) => (
                        <PricingCard key={tier.name} tier={tier} />
                    ))}
                </div>
                <p className="mt-10 text-center text-sm text-muted-foreground">
                    <Link
                        href="/pricing"
                        className="font-medium text-yls-teal hover:underline"
                    >
                        Compare all plans in detail
                    </Link>
                </p>
            </section>

            <section className="bg-muted/60 py-24 lg:py-32">
                <div className="mx-auto mb-14 max-w-6xl px-5 sm:px-6 lg:px-8">
                    <EditorialSectionIntro
                        eyebrow="Operators"
                        heading="Trusted by charter businesses on the Costa del Sol"
                    />
                </div>
                <TestimonialMarquee testimonials={marketingTestimonials} />
            </section>

            <section className="mx-auto max-w-3xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32">
                <EditorialSectionIntro
                    align="center"
                    eyebrow="Questions"
                    heading="Good to know"
                    className="mb-10"
                />
                <LuxuryFaq items={marketingFaqs} />
            </section>

            <CtaBand
                heading="See the platform in action"
                description={`Start with the ${professionalTier.name} plan or talk to us about Enterprise — we'll tailor a demo to your fleet.`}
                backgroundImageUrl={demoMedia.hero.marketing}
            />
        </>
    );
}
