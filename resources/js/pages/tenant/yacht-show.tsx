import { Head, Link, usePage } from '@inertiajs/react';
import { Anchor, ArrowLeft, Clock3, Gauge, Ruler, Users } from 'lucide-react';
import { FadeIn } from '@/components/motion/fade-in';
import { ScrollRevealSection } from '@/components/motion/scroll-reveal-section';
import { LuxuryHero } from '@/components/public/luxury-hero';
import { StickyMobileBookingCTA } from '@/components/public/sticky-book-cta';
import { PublicButton } from '@/components/public/theme/public-button';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
import { YachtMediaRail } from '@/components/public/yacht-media-rail';
import { Badge } from '@/components/ui/badge';
import { demoMedia } from '@/lib/demo-media';
import type { PublicThemePalette } from '@/lib/public-theme';

type Props = {
    tenant: {
        name: string;
        slug: string;
        branding?: {
            palette?: string;
            palette_values?: PublicThemePalette;
        } | null;
    };
    yacht: {
        id: number;
        slug: string;
        name: Record<string, string>;
        description?: Record<string, string> | null;
        location_city: string;
        marina?: string | null;
        capacity: number;
        specs: Record<string, string | number | null>;
        media: Array<{
            id: number;
            type: string;
            url: string;
            alt?: Record<string, string> | null;
        }>;
    };
    tariffs: Array<{
        id: number;
        name: Record<string, string>;
        description?: Record<string, string> | null;
        price: string;
        currency: string;
        duration_hours?: number | null;
        included_services: string[];
        image_url?: string | null;
    }>;
};

const gallery = [
    { id: 1, url: demoMedia.fleet.sunseeker, alt: 'Yacht exterior' },
    { id: 2, url: demoMedia.onboard.deck, alt: 'Sun deck' },
    { id: 3, url: demoMedia.onboard.interior, alt: 'Interior saloon' },
    { id: 4, url: demoMedia.onboard.dinner, alt: 'Dining on board' },
    { id: 5, url: demoMedia.scenes.cove, alt: 'Anchored in a cove' },
];

function translate(value?: Record<string, string> | null, locale = 'en'): string {
    return value?.[locale] ?? value?.en ?? '';
}

function money(amount: string, currency: string): string {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(Number(amount));
}

export default function TenantYachtShow({ tenant, yacht, tariffs }: Props) {
    const { locale } = usePage().props as { locale?: string };
    const yachtName = translate(yacht.name, locale) || yacht.slug;
    const yachtDescription = translate(yacht.description, locale);
    const heroImage = yacht.media[0]?.url ?? demoMedia.fleet.sunseeker;
    const galleryItems =
        yacht.media.length > 0
            ? yacht.media.map((item) => ({
                  id: item.id,
                  url: item.url,
                  alt: translate(item.alt, locale) || yachtName,
              }))
            : gallery;
    const specs = [
        { icon: Users, label: 'Guests', value: `Up to ${yacht.capacity}` },
        {
            icon: Ruler,
            label: 'Length',
            value: yacht.specs.length_m ? `${yacht.specs.length_m} m` : 'On request',
        },
        {
            icon: Anchor,
            label: 'Marina',
            value: yacht.marina ?? yacht.location_city,
        },
        {
            icon: Gauge,
            label: 'Crew',
            value: yacht.specs.crew ? `${yacht.specs.crew} crew` : 'On request',
        },
    ];

    return (
        <>
            <Head title={yachtName} />

            <PublicThemeProvider
                palette={
                    tenant.branding?.palette_values ?? {
                        id: tenant.branding?.palette,
                    }
                }
            >
                <div className="bg-public-page pb-24 text-public-page-foreground md:pb-0">
                    <LuxuryHero
                        eyebrow="Available for charter"
                        title={yachtName}
                        subtitle={
                            yachtDescription ||
                            `A premium day charter from ${yacht.marina ?? yacht.location_city}.`
                        }
                        primaryCta={{
                            label: 'Request booking',
                            href: `/book/${yacht.slug}`,
                        }}
                        secondaryCta={{ label: 'Enquire', href: '/contact' }}
                        backgroundImageUrl={heroImage}
                        height="compact"
                    />

                    <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-6 lg:px-8">
                        <Link
                            href="/#fleet"
                            className="inline-flex items-center gap-2 text-sm font-medium text-public-muted-foreground transition-colors hover:text-public-foreground"
                        >
                            <ArrowLeft className="size-4" aria-hidden />
                            Back to fleet
                        </Link>
                    </section>

                    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:px-8">
                        <YachtMediaRail items={galleryItems} />
                    </section>

                    <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 sm:px-6 lg:grid-cols-[1.6fr_0.4fr] lg:px-8">
                        <ScrollRevealSection
                            stagger
                            className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-public-border md:grid-cols-4"
                        >
                            {specs.map((spec) => (
                                <div
                                    key={spec.label}
                                    className="space-y-2 bg-public-surface p-6"
                                >
                                    <spec.icon
                                        className="size-4 text-public-accent"
                                        aria-hidden
                                    />
                                    <p className="text-xs tracking-[0.16em] text-public-muted-foreground uppercase">
                                        {spec.label}
                                    </p>
                                    <p className="font-display text-xl">
                                        {spec.value}
                                    </p>
                                </div>
                            ))}
                        </ScrollRevealSection>

                        <FadeIn trigger="inView">
                            <div className="rounded-2xl border border-public-border bg-public-card p-6 text-public-card-foreground shadow-[0_30px_60px_-40px_rgba(15,30,50,0.3)]">
                                <p className="text-sm leading-relaxed text-public-muted-foreground">
                                    Request your preferred date and our team
                                    will confirm availability.
                                </p>
                                <PublicButton
                                    href={`/book/${yacht.slug}`}
                                    variant="secondary"
                                    className="mt-5 hidden w-full md:inline-flex"
                                >
                                    Request booking
                                </PublicButton>
                            </div>
                        </FadeIn>
                    </div>

                    {tariffs.length > 0 && (
                        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-6 lg:px-8">
                            <div className="mb-8">
                                <p className="eyebrow text-public-primary">
                                    Packages
                                </p>
                                <h2 className="mt-3 font-display text-4xl">
                                    Charter packages for {yachtName}
                                </h2>
                            </div>
                            <div className="grid gap-6 lg:grid-cols-2">
                                {tariffs.map((tariff) => (
                                    <PackageCard
                                        key={tariff.id}
                                        tariff={tariff}
                                        locale={locale}
                                    />
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                <StickyMobileBookingCTA
                    yachtSlug={yacht.slug}
                    yachtName={yachtName}
                />
            </PublicThemeProvider>
        </>
    );
}

function PackageCard({
    tariff,
    locale,
}: {
    tariff: Props['tariffs'][number];
    locale?: string;
}) {
    const title = translate(tariff.name, locale) || 'Charter package';
    const description = translate(tariff.description, locale);
    const servicePreview = tariff.included_services.slice(0, 2);

    return (
        <Link
            href={`/tariffs/${tariff.id}`}
            className="group grid overflow-hidden rounded-3xl border border-public-border bg-public-card text-public-card-foreground shadow-[0_24px_70px_-55px_rgba(15,30,50,0.45)] transition-all duration-300 hover:-translate-y-1 hover:border-public-primary hover:shadow-[0_32px_90px_-55px_rgba(15,30,50,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-public-ring sm:grid-cols-[12rem_1fr]"
        >
            <div className="relative min-h-48 overflow-hidden bg-public-surface sm:min-h-full">
                <img
                    src={tariff.image_url ?? demoMedia.scenes.cove}
                    alt={title}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
                <div className="absolute bottom-4 left-4 rounded-full bg-public-primary px-3 py-1 text-xs font-semibold text-public-primary-foreground shadow-sm">
                    {money(tariff.price, tariff.currency)}
                </div>
            </div>

            <div className="flex min-h-56 flex-col p-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="eyebrow text-public-primary">
                            Package
                        </p>
                        <h3 className="mt-2 font-display text-3xl leading-tight">
                            {title}
                        </h3>
                    </div>
                    {tariff.duration_hours && (
                        <Badge
                            variant="secondary"
                            className="shrink-0 rounded-full"
                        >
                            <Clock3 className="me-1 size-3" aria-hidden />
                            {tariff.duration_hours}h
                        </Badge>
                    )}
                </div>

                {description && (
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-public-muted-foreground">
                        {description}
                    </p>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                    {servicePreview.map((service) => (
                        <Badge key={service} variant="outline">
                            {service}
                        </Badge>
                    ))}
                    {tariff.included_services.length > servicePreview.length && (
                        <Badge variant="outline">
                            +{tariff.included_services.length - servicePreview.length}{' '}
                            more
                        </Badge>
                    )}
                    {tariff.included_services.length === 0 && (
                        <Badge variant="outline">Tailored inclusions</Badge>
                    )}
                </div>

                <div className="mt-auto pt-6 text-sm font-semibold text-public-primary transition-colors group-hover:text-public-accent">
                    View package details
                </div>
            </div>
        </Link>
    );
}
