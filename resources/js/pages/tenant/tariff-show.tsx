import { Head, Link, usePage } from '@inertiajs/react';
import { Anchor, ArrowLeft, Clock, Ship, Users } from 'lucide-react';
import { PublicButton } from '@/components/public/theme/public-button';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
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
    tariff: {
        id: number;
        name: Record<string, string>;
        description?: Record<string, string> | null;
        price: string;
        currency: string;
        duration_hours?: number | null;
        included_services: string[];
        image_url?: string | null;
        yacht?: {
            slug: string;
            name: Record<string, string>;
            location_city: string;
            marina?: string | null;
            capacity: number;
            specs: Record<string, string | number | null>;
        } | null;
    };
};

function translate(value?: Record<string, string> | null, locale = 'en'): string {
    return value?.[locale] ?? value?.en ?? '';
}

export default function TenantTariffShow({ tenant, tariff }: Props) {
    const { locale } = usePage().props as { locale?: string };
    const title = translate(tariff.name, locale) || 'Charter package';
    const description =
        translate(tariff.description, locale) ||
        'A curated charter package with concierge support from enquiry to departure.';
    const bookingHref = tariff.yacht
        ? `/book/${tariff.yacht.slug}`
        : '/contact';

    return (
        <>
            <Head title={title} />

            <PublicThemeProvider
                palette={
                    tenant.branding?.palette_values ?? {
                        id: tenant.branding?.palette,
                    }
                }
            >
                <main className="bg-public-page text-public-page-foreground">
                    <section className="relative overflow-hidden bg-public-hero-background text-public-hero-foreground">
                        <img
                            src={tariff.image_url ?? demoMedia.scenes.sunset}
                            alt={title}
                            className="absolute inset-0 size-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[var(--public-image-overlay-from)] via-[var(--public-image-overlay-via)] to-[var(--public-image-overlay-to)]" />
                        <div className="relative mx-auto flex min-h-[70vh] max-w-6xl items-end px-5 py-20 sm:px-6 lg:px-8">
                            <div className="max-w-3xl">
                                <Link
                                    href={tariff.yacht ? `/yachts/${tariff.yacht.slug}` : '/#fleet'}
                                    className="inline-flex items-center gap-2 text-sm font-medium text-public-hero-muted-foreground transition-colors hover:text-public-hero-foreground"
                                >
                                    <ArrowLeft className="size-4" aria-hidden />
                                    {tariff.yacht ? 'Back to yacht' : 'Back to fleet'}
                                </Link>
                                <h1 className="mt-5 font-display text-5xl leading-[0.95] font-normal text-pretty md:text-7xl">
                                    {title}
                                </h1>
                                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-public-hero-muted-foreground">
                                    {description}
                                </p>
                                <div className="mt-8 flex flex-wrap items-center gap-3">
                                    <PublicButton href={bookingHref}>
                                        {tariff.yacht
                                            ? 'Request this package'
                                            : 'Enquire about this package'}
                                    </PublicButton>
                                    <PublicButton
                                        href="/contact"
                                        variant="outline"
                                    >
                                        Ask a question
                                    </PublicButton>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-24">
                        <div className="rounded-3xl border border-public-border bg-public-card p-7 text-public-card-foreground shadow-sm">
                            <p className="eyebrow text-public-primary">
                                Included
                            </p>
                            <h2 className="mt-3 font-display text-4xl">
                                What guests can expect
                            </h2>
                            <div className="mt-8 flex flex-wrap gap-2">
                                {tariff.duration_hours && (
                                    <Badge variant="secondary">
                                        <Clock className="me-1 size-3" />
                                        {tariff.duration_hours} hours
                                    </Badge>
                                )}
                                {tariff.included_services.map((service) => (
                                    <Badge key={service} variant="outline">
                                        {service}
                                    </Badge>
                                ))}
                            </div>
                            {tariff.included_services.length === 0 && (
                                <p className="mt-6 text-public-muted-foreground">
                                    The team will tailor inclusions around your
                                    date, yacht, and occasion.
                                </p>
                            )}
                        </div>

                        <aside className="rounded-3xl border border-public-border bg-public-surface p-7 text-public-surface-foreground shadow-sm">
                            <p className="eyebrow text-public-primary">
                                From
                            </p>
                            <p className="mt-3 font-display text-5xl">
                                {tariff.currency} {tariff.price}
                            </p>
                            {tariff.yacht && (
                                <div className="mt-8 space-y-4 text-sm">
                                    <Detail
                                        icon={Ship}
                                        label="Yacht"
                                        value={translate(tariff.yacht.name, locale)}
                                    />
                                    <Detail
                                        icon={Anchor}
                                        label="Marina"
                                        value={
                                            tariff.yacht.marina ??
                                            tariff.yacht.location_city
                                        }
                                    />
                                    <Detail
                                        icon={Users}
                                        label="Guests"
                                        value={`Up to ${tariff.yacht.capacity}`}
                                    />
                                </div>
                            )}
                        </aside>
                    </section>
                </main>
            </PublicThemeProvider>
        </>
    );
}

function Detail({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Ship;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-public-primary text-public-primary-foreground">
                <Icon className="size-4" />
            </span>
            <div>
                <p className="text-xs tracking-[0.16em] text-public-muted-foreground uppercase">
                    {label}
                </p>
                <p className="font-medium">{value}</p>
            </div>
        </div>
    );
}
