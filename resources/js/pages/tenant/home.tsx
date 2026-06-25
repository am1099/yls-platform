import { Head, Link, usePage } from '@inertiajs/react';
import { ScrollRevealSection } from '@/components/motion/scroll-reveal-section';
import { DestinationSplitSection } from '@/components/public/destination-split-section';
import { EditorialSectionIntro } from '@/components/public/editorial-section-intro';
import { ExperienceScroller } from '@/components/public/experience-scroller';
import { LuxuryFaq } from '@/components/public/luxury-faq';
import { LuxuryHero } from '@/components/public/luxury-hero';
import { LuxuryYachtCard } from '@/components/public/luxury-yacht-card';
import { PremiumCta } from '@/components/public/premium-cta';
import { RoutePreviewPanel } from '@/components/public/route-preview-panel';
import { TestimonialMarquee } from '@/components/public/testimonial-marquee';
import { PublicSection } from '@/components/public/theme/public-section';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
import { Badge } from '@/components/ui/badge';
import { demoMedia } from '@/lib/demo-media';
import type { PublicThemePalette } from '@/lib/public-theme';

type PublicService = {
    id?: number;
    name: Record<string, string>;
    description?: Record<string, string> | null;
    price: string;
    currency: string;
    pricing_type: string;
};

type PublicTariff = {
    id?: number;
    name: Record<string, string>;
    description?: Record<string, string> | null;
    price: string;
    currency: string;
    duration_hours?: number | null;
    included_services: string[];
    image_url?: string | null;
};

type PublicYacht = {
    id?: number;
    name: string;
    slug: string;
    location?: string | null;
    capacity?: number | null;
    length?: string | null;
    priceFrom?: string | null;
    imageUrl?: string | null;
};

type Props = {
    tenant: {
        name: string;
        slug: string;
        branding?: TenantBranding | null;
    };
    services?: PublicService[];
    tariffs?: PublicTariff[];
    yachts?: PublicYacht[];
    sections?: PublicPageSection[];
    is_preview?: boolean;
};

type PublicPageSection = {
    id: number;
    type: string;
    sort_order: number;
    enabled: boolean;
    status: string;
    content: Record<string, Record<string, string> | undefined>;
    settings: {
        media_type?: 'image' | 'video';
        cta_label?: Record<string, string>;
        cta_href?: string;
        secondary_cta_label?: Record<string, string>;
        secondary_cta_href?: string;
        media_side?: 'start' | 'end';
        selected_service_ids?: number[];
        selected_tariff_ids?: number[];
        testimonials?: Array<{
            quote: Record<string, string>;
            author: string;
            detail?: string;
        }>;
        faqs?: Array<{
            question: Record<string, string>;
            answer: Record<string, string>;
        }>;
    };
    media?: Record<
        'background' | 'primary' | 'inset' | 'map',
        | {
              id: number;
              type: 'image' | 'video';
              url: string;
              alt?: Record<string, string> | null;
          }
        | undefined
    >;
};

type TenantBranding = {
    palette?: string;
    palette_values?: PublicThemePalette;
};

const fleet = [
    {
        id: 1,
        name: 'Sunseeker Manhattan 52',
        slug: 'sunseeker-manhattan-52',
        location: 'Puerto Banús',
        capacity: 10,
        length: '16 m',
        priceFrom: '€2,400 / day',
        imageUrl: demoMedia.fleet.sunseeker,
    },
    {
        id: 2,
        name: 'Princess V65',
        slug: 'princess-v65',
        location: 'Puerto Banús',
        capacity: 12,
        length: '20 m',
        priceFrom: '€3,200 / day',
        imageUrl: demoMedia.fleet.princess,
    },
    {
        id: 3,
        name: 'Azimut Atlantis 45',
        slug: 'azimut-atlantis-45',
        location: 'Marbella',
        capacity: 8,
        length: '14 m',
        priceFrom: '€1,900 / day',
        imageUrl: demoMedia.fleet.azimut,
    },
];

const experiences = [
    {
        id: 1,
        title: 'Golden-hour sails',
        meta: 'Sunset',
        description: 'Drift west as the coast turns amber, cava in hand.',
        imageUrl: demoMedia.scenes.sunset,
    },
    {
        id: 2,
        title: 'Celebrations at sea',
        meta: 'Private events',
        description:
            'Anniversaries, launches, and milestones, beautifully served.',
        imageUrl: demoMedia.onboard.dinner,
    },
    {
        id: 3,
        title: 'Secluded coves',
        meta: 'Day charter',
        description: 'Anchor in hidden bays for swimming and long lunches.',
        imageUrl: demoMedia.scenes.cove,
    },
    {
        id: 4,
        title: 'Swim & snorkel stops',
        meta: 'Adventure',
        description: 'Crystal water, paddleboards, and unhurried afternoons.',
        imageUrl: demoMedia.scenes.swim,
    },
];

const fallbackServices: PublicService[] = [
    {
        name: { en: 'Champagne & cava service' },
        description: {
            en: 'A chilled welcome selection prepared before departure.',
        },
        price: '180.00',
        currency: 'EUR',
        pricing_type: 'fixed',
    },
    {
        name: { en: 'Premium catering' },
        description: {
            en: 'Mediterranean menus arranged around your route and occasion.',
        },
        price: '75.00',
        currency: 'EUR',
        pricing_type: 'per_person',
    },
    {
        name: { en: 'Water toys' },
        description: {
            en: 'Paddleboards, snorkelling gear, and sea toys for quiet coves.',
        },
        price: '250.00',
        currency: 'EUR',
        pricing_type: 'fixed',
    },
];

const fallbackTariffs: PublicTariff[] = [
    {
        name: { en: 'Half-day coastal charter' },
        description: {
            en: 'A compact Marbella cruise with swim stop and soft drinks.',
        },
        price: '1900.00',
        currency: 'EUR',
        duration_hours: 4,
        included_services: ['Skipper', 'Soft drinks', 'Towels'],
    },
    {
        name: { en: 'Golden-hour escape' },
        description: {
            en: 'A cinematic sunset cruise from Puerto Banús with cava.',
        },
        price: '1400.00',
        currency: 'EUR',
        duration_hours: 2,
        included_services: ['Skipper', 'Cava', 'Canapés'],
    },
];

const routes = [
    {
        id: 1,
        name: 'Marbella Bay loop',
        description: 'Gentle coastal cruise past the Golden Mile.',
        duration: '3 hrs',
    },
    {
        id: 2,
        name: 'Puerto Banús sunset',
        description: 'Evening sail with cava and canapés.',
        duration: '2 hrs',
    },
    {
        id: 3,
        name: 'Estepona escape',
        description: 'Full-day charter to quiet western coves.',
        duration: '6 hrs',
    },
];

const testimonials = [
    {
        quote: 'Flawless from booking to disembarking. The crew anticipated everything.',
        author: 'Eleanor V.',
        detail: 'Private celebration',
    },
    {
        quote: 'The most elegant day we spent in Marbella. Truly five-star.',
        author: 'Daniel & Sofia',
        detail: 'Anniversary charter',
    },
    {
        quote: 'Seamless, discreet, and beautifully presented throughout.',
        author: 'M. Al-Rashid',
        detail: 'Corporate event',
    },
];

const faqs = [
    {
        question: 'How do I reserve a charter?',
        answer: 'Submit a request with your preferred date and yacht. Our team confirms availability and tailors the experience before any payment.',
    },
    {
        question: 'Is a skipper included?',
        answer: 'Yes. Every charter includes a professional skipper and crew appropriate to the vessel.',
    },
    {
        question: 'Can you arrange catering and extras?',
        answer: 'Absolutely — catering, water toys, photography, and celebrations can all be added to your booking.',
    },
];

function pricingLabel(type: string): string {
    return type.replace('_', ' ');
}

function translate(
    values: Record<string, string> | undefined,
    locale: string,
): string {
    return (
        values?.[locale] ?? values?.en ?? Object.values(values ?? {})[0] ?? ''
    );
}

function cmsText(
    section: PublicPageSection,
    key: 'eyebrow' | 'title' | 'description',
    locale: string,
): string {
    return translate(section.content[key], locale);
}

function selectedItems<T extends { id?: number }>(
    items: T[],
    selectedIds?: number[],
): T[] {
    if (!selectedIds || selectedIds.length === 0) {
        return items;
    }

    return items.filter((item) => item.id && selectedIds.includes(item.id));
}

function CmsSections({
    sections,
    locale,
    tenant,
    services,
    tariffs,
    yachts,
}: {
    sections: PublicPageSection[];
    locale: string;
    tenant: Props['tenant'];
    services: PublicService[];
    tariffs: PublicTariff[];
    yachts: PublicYacht[];
}) {
    return sections.map((section) => {
        const eyebrow = cmsText(section, 'eyebrow', locale);
        const title = cmsText(section, 'title', locale);
        const description = cmsText(section, 'description', locale);
        const primaryCta = {
            label:
                translate(section.settings.cta_label, locale) ||
                'Plan your charter',
            href: section.settings.cta_href || '/contact',
        };
        const secondaryCta = {
            label:
                translate(section.settings.secondary_cta_label, locale) ||
                'Explore the fleet',
            href: section.settings.secondary_cta_href || '#fleet',
        };
        const backgroundMedia = section.media?.background;

        if (section.type === 'hero') {
            if (
                section.settings.media_type === 'video' &&
                backgroundMedia?.type === 'video'
            ) {
                return (
                    <PublicSection
                        key={section.id}
                        surface="image"
                        className="relative isolate flex min-h-screen items-end overflow-hidden bg-public-hero-background text-public-hero-foreground"
                    >
                        <video
                            src={backgroundMedia.url}
                            className="absolute inset-0 -z-10 size-full object-cover"
                            autoPlay
                            muted
                            loop
                            playsInline
                        />
                        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--public-image-overlay-from)] via-[var(--public-image-overlay-via)] to-[var(--public-image-overlay-to)]" />
                        <div className="mx-auto w-full max-w-6xl px-5 pt-40 pb-24 sm:px-6 lg:px-8">
                            <p className="eyebrow text-public-primary">
                                {eyebrow}
                            </p>
                            <h1 className="mt-5 max-w-4xl font-display text-6xl leading-[0.9] font-normal text-current md:text-8xl">
                                {title}
                            </h1>
                            <p className="mt-6 max-w-2xl text-lg leading-8 text-public-hero-muted-foreground">
                                {description}
                            </p>
                            <div className="mt-10 flex flex-wrap gap-4">
                                <PremiumCta href={primaryCta.href} tone="gold">
                                    {primaryCta.label}
                                </PremiumCta>
                                <PremiumCta
                                    href={secondaryCta.href}
                                    tone="outline-light"
                                >
                                    {secondaryCta.label}
                                </PremiumCta>
                            </div>
                        </div>
                    </PublicSection>
                );
            }

            return (
                <LuxuryHero
                    key={section.id}
                    eyebrow={eyebrow}
                    title={title}
                    subtitle={
                        description ||
                        `${tenant.name} curates premium yacht charters along the Costa del Sol.`
                    }
                    primaryCta={primaryCta}
                    secondaryCta={secondaryCta}
                    backgroundImageUrl={
                        backgroundMedia?.type === 'image'
                            ? backgroundMedia.url
                            : demoMedia.hero.tenant
                    }
                    meta={[
                        { value: '12+', label: 'Yachts' },
                        { value: '40', label: 'Routes' },
                        { value: '5', label: 'Languages' },
                        { value: '5★', label: 'Guest rating' },
                    ]}
                />
            );
        }

        if (section.type === 'destination') {
            return (
                <PublicSection key={section.id} surface="surface">
                    <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32">
                        <DestinationSplitSection
                            eyebrow={eyebrow}
                            heading={title}
                            body={[description]}
                            primaryImage={{
                                src:
                                    section.media?.primary?.url ??
                                    demoMedia.onboard.deck,
                                alt: 'Sun deck of a luxury yacht',
                            }}
                            insetImage={{
                                src:
                                    section.media?.inset?.url ??
                                    demoMedia.onboard.interior,
                                alt: 'Refined yacht interior',
                            }}
                            cta={primaryCta}
                            mediaSide={section.settings.media_side ?? 'start'}
                        />
                    </div>
                </PublicSection>
            );
        }

        if (section.type === 'yacht_carousel') {
            return (
                <PublicSection
                    key={section.id}
                    id="fleet"
                    surface="muted"
                    className="py-24 lg:py-32"
                >
                    <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow={eyebrow}
                            heading={title}
                            description={description}
                            size="lg"
                        />
                        <ScrollRevealSection
                            stagger
                            className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {(yachts.length > 0 ? yachts : fleet).map(
                                (yacht) => (
                                    <LuxuryYachtCard
                                        key={yacht.slug}
                                        {...yacht}
                                    />
                                ),
                            )}
                        </ScrollRevealSection>
                    </div>
                </PublicSection>
            );
        }

        if (section.type === 'amenities' || section.type === 'addons') {
            return (
                <PublicSection key={section.id} surface="surface">
                    <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32">
                        <EditorialSectionIntro
                            eyebrow={eyebrow}
                            heading={title}
                            description={description}
                        />
                        <div className="mt-14 grid gap-5 md:grid-cols-3">
                            {selectedItems(
                                services,
                                section.settings.selected_service_ids,
                            )
                                .slice(0, 3)
                                .map((service) => (
                                    <article
                                        key={translate(service.name, locale)}
                                        className="rounded-2xl border border-public-border bg-public-card p-6 text-public-card-foreground shadow-sm"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <h3 className="font-display text-2xl leading-tight font-normal">
                                                {translate(
                                                    service.name,
                                                    locale,
                                                )}
                                            </h3>
                                            <Badge
                                                variant="outline"
                                                className="capitalize"
                                            >
                                                {pricingLabel(
                                                    service.pricing_type,
                                                )}
                                            </Badge>
                                        </div>
                                        {translate(
                                            service.description ?? undefined,
                                            locale,
                                        ) && (
                                            <p className="mt-3 text-sm leading-relaxed text-public-muted-foreground">
                                                {translate(
                                                    service.description ??
                                                        undefined,
                                                    locale,
                                                )}
                                            </p>
                                        )}
                                    </article>
                                ))}
                        </div>
                    </div>
                </PublicSection>
            );
        }

        if (section.type === 'tariffs') {
            return (
                <PublicSection
                    key={section.id}
                    surface="muted"
                    className="py-24 lg:py-32"
                >
                    <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow={eyebrow}
                            heading={title}
                            description={description}
                        />
                        <div className="mt-14 grid gap-6 lg:grid-cols-2">
                            {selectedItems(
                                tariffs,
                                section.settings.selected_tariff_ids,
                            )
                                .slice(0, 2)
                                .map((tariff) => (
                                    <Link
                                        key={tariff.id ?? translate(tariff.name, locale)}
                                        href={
                                            tariff.id
                                                ? `/tariffs/${tariff.id}`
                                                : '#packages'
                                        }
                                        className="group overflow-hidden rounded-2xl border border-public-border bg-public-card text-public-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-public-primary hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-public-ring"
                                    >
                                        {tariff.image_url && (
                                            <img
                                                src={tariff.image_url}
                                                alt={translate(tariff.name, locale)}
                                                className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                        )}
                                        <div className="p-7">
                                            <h3 className="font-display text-3xl leading-tight font-normal">
                                                {translate(tariff.name, locale)}
                                            </h3>
                                            {translate(
                                                tariff.description ?? undefined,
                                                locale,
                                            ) && (
                                                <p className="mt-3 text-sm leading-relaxed text-public-muted-foreground">
                                                    {translate(
                                                        tariff.description ??
                                                            undefined,
                                                        locale,
                                                    )}
                                                </p>
                                            )}
                                            <p className="mt-6 font-display text-3xl">
                                                {tariff.currency} {tariff.price}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                        </div>
                    </div>
                </PublicSection>
            );
        }

        if (section.type === 'testimonials') {
            return (
                <PublicSection
                    key={section.id}
                    surface="surface"
                    className="py-24 lg:py-32"
                >
                    <div className="mx-auto mb-14 max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow={eyebrow}
                            heading={title}
                            description={description}
                        />
                    </div>
                    <TestimonialMarquee
                        testimonials={
                            section.settings.testimonials?.length
                                ? section.settings.testimonials.map((item) => ({
                                      quote: translate(item.quote, locale),
                                      author: item.author,
                                      detail: item.detail ?? '',
                                  }))
                                : testimonials
                        }
                    />
                </PublicSection>
            );
        }

        if (section.type === 'faq') {
            return (
                <PublicSection key={section.id} surface="surface">
                    <div className="mx-auto max-w-3xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32">
                        <EditorialSectionIntro
                            align="center"
                            eyebrow={eyebrow}
                            heading={title}
                            description={description}
                            className="mb-10"
                        />
                        <LuxuryFaq
                            items={
                                section.settings.faqs?.length
                                    ? section.settings.faqs.map((item) => ({
                                          question: translate(
                                              item.question,
                                              locale,
                                          ),
                                          answer: translate(
                                              item.answer,
                                              locale,
                                          ),
                                      }))
                                    : faqs
                            }
                        />
                    </div>
                </PublicSection>
            );
        }

        if (section.type === 'sailing_map_intro') {
            return (
                <PublicSection
                    key={section.id}
                    surface="muted"
                    className="py-24 lg:py-32"
                >
                    <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow={eyebrow}
                            heading={title}
                            description={description}
                        />
                        <div className="mt-14">
                            <RoutePreviewPanel
                                routes={routes}
                                mapSlot={
                                    <img
                                        src={
                                            section.media?.map?.url ??
                                            demoMedia.scenes.marina
                                        }
                                        alt="Coastal route map preview"
                                        className="size-full object-cover"
                                        loading="lazy"
                                    />
                                }
                            />
                        </div>
                    </div>
                </PublicSection>
            );
        }

        if (section.type === 'contact_cta') {
            return (
                <PublicSection
                    key={section.id}
                    surface="image"
                    className="relative isolate overflow-hidden bg-public-hero-background text-public-hero-foreground"
                >
                    <img
                        src={
                            section.media?.background?.url ??
                            demoMedia.scenes.sunset
                        }
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 -z-10 size-full object-cover"
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--public-image-overlay-from)] via-[var(--public-image-overlay-via)] to-[var(--public-image-overlay-to)]" />
                    <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 py-28 text-center sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            align="center"
                            eyebrow={eyebrow}
                            heading={title}
                            description={description}
                            tone="light"
                            size="lg"
                        />
                        <div className="pt-2">
                            <PremiumCta href={primaryCta.href} tone="gold">
                                {primaryCta.label}
                            </PremiumCta>
                        </div>
                    </div>
                </PublicSection>
            );
        }

        return null;
    });
}

export default function TenantHome({
    tenant,
    services = [],
    tariffs = [],
    yachts = [],
    sections = [],
    is_preview = false,
}: Props) {
    const { locale } = usePage().props as { locale: string };
    const serviceItems = services.length > 0 ? services : fallbackServices;
    const tariffItems = tariffs.length > 0 ? tariffs : fallbackTariffs;
    const yachtItems = yachts.length > 0 ? yachts : fleet;
    const cmsSections = sections.filter((section) => section.enabled);

    if (cmsSections.length > 0) {
        return (
            <>
                <Head title={tenant.name} />
                <PublicThemeProvider
                    palette={
                        tenant.branding?.palette_values ?? {
                            id: tenant.branding?.palette,
                        }
                    }
                >
                    {is_preview && (
                        <div className="fixed inset-x-0 top-0 z-50 bg-public-primary px-4 py-2 text-center text-xs font-semibold tracking-[0.2em] text-public-primary-foreground uppercase">
                            Draft preview
                        </div>
                    )}
                    <CmsSections
                        sections={cmsSections}
                        locale={locale}
                        tenant={tenant}
                        services={serviceItems}
                        tariffs={tariffItems}
                        yachts={yachtItems}
                    />
                </PublicThemeProvider>
            </>
        );
    }

    return (
        <>
            <Head title={tenant.name} />

            <PublicThemeProvider
                palette={
                    tenant.branding?.palette_values ?? {
                        id: tenant.branding?.palette,
                    }
                }
            >
                <LuxuryHero
                    eyebrow="Marbella · Mediterranean"
                    title="Effortless days at sea, perfectly composed."
                    subtitle={`${tenant.name} curates premium yacht charters along the Costa del Sol — refined vessels, attentive crew, and unhurried luxury.`}
                    primaryCta={{
                        label: 'Plan your charter',
                        href: '/contact',
                    }}
                    secondaryCta={{
                        label: 'Explore the fleet',
                        href: '#fleet',
                    }}
                    backgroundImageUrl={demoMedia.hero.tenant}
                    meta={[
                        { value: '12+', label: 'Yachts' },
                        { value: '40', label: 'Coastal routes' },
                        { value: '4', label: 'Languages' },
                        { value: '5★', label: 'Guest rating' },
                    ]}
                />

                <PublicSection
                    surface="surface"
                    className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
                >
                    <DestinationSplitSection
                        eyebrow="The experience"
                        heading="Charter, considered down to the last detail"
                        body={[
                            'Every day on the water is composed in advance — the route, the timing of the light, the pause for lunch in a quiet cove.',
                            'Our crew handle everything quietly in the background, so the only thing you need to plan is who joins you.',
                        ]}
                        primaryImage={{
                            src: demoMedia.onboard.deck,
                            alt: 'Sun deck of a luxury yacht',
                        }}
                        insetImage={{
                            src: demoMedia.onboard.interior,
                            alt: 'Refined yacht interior',
                        }}
                        cta={{ label: 'Plan your charter', href: '/contact' }}
                        mediaSide="start"
                    />
                </PublicSection>

                <PublicSection
                    id="fleet"
                    surface="muted"
                    className="py-24 lg:py-32"
                >
                    <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow="The fleet"
                            heading="A considered collection of yachts"
                            description="Each vessel is chosen for comfort, style, and seakeeping — from intimate day cruisers to statement flybridge yachts."
                            size="lg"
                        />
                        <ScrollRevealSection
                            stagger
                            className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {yachtItems.map((yacht) => (
                                <LuxuryYachtCard
                                    key={yacht.slug}
                                    name={yacht.name}
                                    slug={yacht.slug}
                                    location={yacht.location}
                                    capacity={yacht.capacity}
                                    length={yacht.length}
                                    priceFrom={yacht.priceFrom}
                                    imageUrl={yacht.imageUrl}
                                />
                            ))}
                        </ScrollRevealSection>
                    </div>
                </PublicSection>

                <PublicSection
                    id="experiences"
                    surface="dark"
                    className="py-24 lg:py-32"
                >
                    <div className="mx-auto mb-14 max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow="Signature moments"
                            heading="Cinematic days, from marina to horizon"
                            description="A few of the experiences we compose for our guests along the coast."
                            tone="light"
                            size="lg"
                        />
                    </div>
                    <ExperienceScroller items={experiences} />
                </PublicSection>

                <PublicSection
                    surface="surface"
                    className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
                >
                    <EditorialSectionIntro
                        eyebrow="Concierge extras"
                        heading="Thoughtful additions for the day"
                        description="A preview of services and add-ons that can be tailored to your charter before booking."
                    />
                    <div className="mt-14 grid gap-5 md:grid-cols-3">
                        {serviceItems.slice(0, 3).map((service) => (
                            <article
                                key={service.name.en}
                                className="rounded-2xl border border-public-border bg-public-card p-6 text-public-card-foreground shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <h3 className="font-display text-2xl leading-tight font-normal">
                                        {service.name.en}
                                    </h3>
                                    <Badge
                                        variant="outline"
                                        className="capitalize"
                                    >
                                        {pricingLabel(service.pricing_type)}
                                    </Badge>
                                </div>
                                {service.description?.en && (
                                    <p className="mt-3 text-sm leading-relaxed text-public-muted-foreground">
                                        {service.description.en}
                                    </p>
                                )}
                                <p className="mt-6 font-display text-2xl">
                                    {service.currency} {service.price}
                                </p>
                            </article>
                        ))}
                    </div>
                </PublicSection>

                <PublicSection
                    id="packages"
                    surface="muted"
                    className="py-24 lg:py-32"
                >
                    <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow="Packages"
                            heading="Simple charter packages to start from"
                            description="Availability-aware booking arrives in the next phase; for now these packages help guests understand the shape of each experience."
                        />
                        <div className="mt-14 grid gap-6 lg:grid-cols-2">
                            {tariffItems.slice(0, 2).map((tariff) => (
                                <Link
                                    key={tariff.id ?? tariff.name.en}
                                    href={
                                        tariff.id
                                            ? `/tariffs/${tariff.id}`
                                            : '#packages'
                                    }
                                    className="group overflow-hidden rounded-2xl border border-public-border bg-public-card text-public-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-public-primary hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-public-ring"
                                >
                                    {tariff.image_url && (
                                        <img
                                            src={tariff.image_url}
                                            alt={tariff.name.en}
                                            className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                    )}
                                    <div className="p-7">
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                            <div>
                                                <h3 className="font-display text-3xl leading-tight font-normal">
                                                    {tariff.name.en}
                                                </h3>
                                                {tariff.description?.en && (
                                                    <p className="mt-3 text-sm leading-relaxed text-public-muted-foreground">
                                                        {tariff.description.en}
                                                    </p>
                                                )}
                                            </div>
                                            <p className="shrink-0 font-display text-3xl">
                                                {tariff.currency} {tariff.price}
                                            </p>
                                        </div>
                                        <div className="mt-6 flex flex-wrap gap-2">
                                            {tariff.duration_hours && (
                                                <Badge variant="secondary">
                                                    {tariff.duration_hours} hours
                                                </Badge>
                                            )}
                                            {tariff.included_services.map(
                                                (item) => (
                                                    <Badge
                                                        key={item}
                                                        variant="outline"
                                                    >
                                                        {item}
                                                    </Badge>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                        <div className="mt-10 rounded-2xl border border-dashed border-public-accent/40 bg-public-accent/10 p-6">
                            <p className="font-display text-2xl font-normal">
                                Availability-aware enquiry coming next
                            </p>
                            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--public-current-muted,var(--public-muted-foreground))]">
                                The platform can already hold availability
                                blocks. Full date selection and booking requests
                                arrive in the next phase.
                            </p>
                        </div>
                    </div>
                </PublicSection>

                <PublicSection
                    id="destinations"
                    surface="surface"
                    className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
                >
                    <DestinationSplitSection
                        eyebrow="Destination"
                        heading="Marbella, at its most serene"
                        body={[
                            'From the glamour of Puerto Banús to quiet western coves, we craft itineraries around the coastline at its finest moments.',
                            'Anchor for a swim, time the return for golden hour, and let the Mediterranean set the pace.',
                        ]}
                        primaryImage={{
                            src: demoMedia.scenes.cove,
                            alt: 'Secluded Mediterranean cove',
                        }}
                        insetImage={{
                            src: demoMedia.scenes.marina,
                            alt: 'Puerto Banús marina',
                        }}
                        cta={{
                            label: 'Enquire about itineraries',
                            href: '/contact',
                        }}
                        mediaSide="end"
                    />
                </PublicSection>

                <PublicSection surface="muted" className="py-24 lg:py-32">
                    <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow="Sailing routes"
                            heading="Curated coastal itineraries"
                            description="Preview a selection of routes. Interactive sailing maps arrive in a later phase."
                        />
                        <div className="mt-14">
                            <RoutePreviewPanel
                                routes={routes}
                                mapSlot={
                                    <img
                                        src={demoMedia.scenes.marina}
                                        alt="Coastal route map preview"
                                        className="size-full object-cover"
                                        loading="lazy"
                                    />
                                }
                            />
                        </div>
                    </div>
                </PublicSection>

                <PublicSection surface="surface" className="py-24 lg:py-32">
                    <div className="mx-auto mb-14 max-w-6xl px-5 sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            eyebrow="Guest stories"
                            heading="Held to a quietly exceptional standard"
                        />
                    </div>
                    <TestimonialMarquee testimonials={testimonials} />
                </PublicSection>

                <PublicSection
                    surface="surface"
                    className="mx-auto max-w-3xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
                >
                    <EditorialSectionIntro
                        align="center"
                        eyebrow="Questions"
                        heading="Good to know"
                        className="mb-10"
                    />
                    <LuxuryFaq items={faqs} />
                </PublicSection>

                <PublicSection
                    surface="image"
                    className="relative isolate overflow-hidden bg-public-hero-background text-public-hero-foreground"
                >
                    <img
                        src={demoMedia.scenes.sunset}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 -z-10 size-full object-cover"
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--public-image-overlay-from)] via-[var(--public-image-overlay-via)] to-[var(--public-image-overlay-to)]" />
                    <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 py-28 text-center sm:px-6 lg:px-8">
                        <EditorialSectionIntro
                            align="center"
                            eyebrow="Plan your day"
                            heading="Your charter begins with a conversation"
                            description="Tell us your dates and the occasion — we will compose the rest."
                            tone="light"
                            size="lg"
                        />
                        <div className="pt-2">
                            <PremiumCta href="/contact" tone="gold">
                                Plan your charter
                            </PremiumCta>
                        </div>
                    </div>
                </PublicSection>
            </PublicThemeProvider>
        </>
    );
}
