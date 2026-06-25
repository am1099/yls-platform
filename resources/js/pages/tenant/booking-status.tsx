import { Head } from '@inertiajs/react';
import { CalendarDays, CheckCircle2, Clock3, XCircle } from 'lucide-react';
import { FadeIn } from '@/components/motion/fade-in';
import { PublicButton } from '@/components/public/theme/public-button';
import { PublicSection } from '@/components/public/theme/public-section';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
import {
    PublicEyebrow,
    PublicHeading,
    PublicMutedText,
} from '@/components/public/theme/public-typography';
import { Badge } from '@/components/ui/badge';
import type { PublicThemePalette } from '@/lib/public-theme';
import { cn } from '@/lib/utils';

type LocalizedText = Record<string, string>;

type Tenant = {
    name: string;
    slug: string;
    branding?: {
        palette?: string;
        palette_values?: PublicThemePalette;
    } | null;
};

type Booking = {
    reference: string;
    status: string;
    booking_date?: string | null;
    starts_at?: string | null;
    ends_at?: string | null;
    customer_name: string;
    party_size: number;
    estimated_total: string;
    deposit_amount?: string | null;
    currency: string;
    customer_message?: string | null;
    admin_note?: string | null;
    yacht?: {
        name?: LocalizedText | null;
        slug?: string | null;
    } | null;
    tariff?: {
        name: LocalizedText;
        duration_hours?: number | null;
    } | null;
    addons: Array<{
        name: string;
        quantity: number;
        total: string;
        currency: string;
    }>;
};

type Props = {
    tenant: Tenant;
    booking: Booking;
};

const statusCopy: Record<
    string,
    { label: string; title: string; description: string; icon: typeof Clock3 }
> = {
    pending_review: {
        label: 'Pending review',
        title: 'Your request is with the operator',
        description:
            'The team is checking yacht availability and charter details. You will receive a response shortly.',
        icon: Clock3,
    },
    approved_pending_deposit: {
        label: 'Approved',
        title: 'Your request has been approved',
        description:
            'A deposit request will be handled in the next payment phase. For now, the operator may contact you directly.',
        icon: CheckCircle2,
    },
    rejected: {
        label: 'Rejected',
        title: 'This request could not be accepted',
        description:
            'The selected yacht or time is unavailable. The operator note below may include next steps.',
        icon: XCircle,
    },
    confirmed: {
        label: 'Confirmed',
        title: 'Your booking is confirmed',
        description: 'The operator has confirmed your charter request.',
        icon: CheckCircle2,
    },
};

function text(value?: LocalizedText | null): string {
    return value?.en ?? '';
}

function money(amount: string | number, currency: string): string {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(Number(amount));
}

function formatDate(value?: string | null): string {
    if (!value) {
        return 'Date pending';
    }

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: value.includes('T') ? 'short' : undefined,
    }).format(new Date(value));
}

export default function BookingStatus({ tenant, booking }: Props) {
    const current = statusCopy[booking.status] ?? statusCopy.pending_review;
    const Icon = current.icon;

    return (
        <>
            <Head title={`Booking ${booking.reference}`} />

            <PublicThemeProvider
                palette={
                    tenant.branding?.palette_values ?? {
                        id: tenant.branding?.palette,
                    }
                }
            >
                <PublicSection
                    surface="dark"
                    className="px-5 pt-28 pb-14 sm:px-6 lg:px-8"
                >
                    <FadeIn className="mx-auto max-w-4xl text-center">
                        <PublicEyebrow className="justify-center text-public-primary">
                            Booking {booking.reference}
                        </PublicEyebrow>
                        <div className="mt-6 flex justify-center">
                            <span className="flex size-16 items-center justify-center rounded-full bg-public-primary text-public-primary-foreground">
                                <Icon className="size-7" aria-hidden />
                            </span>
                        </div>
                        <PublicHeading className="mt-6 text-display-md md:text-display-lg">
                            {current.title}
                        </PublicHeading>
                        <PublicMutedText className="mx-auto mt-4 max-w-2xl">
                            {current.description}
                        </PublicMutedText>
                    </FadeIn>
                </PublicSection>

                <PublicSection surface="surface" className="px-5 py-12 sm:px-6 lg:px-8">
                    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_22rem]">
                        <div className="rounded-2xl border border-public-border bg-public-card p-6 text-public-card-foreground shadow-sm">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <p className="eyebrow text-public-accent">
                                        Charter details
                                    </p>
                                    <h1 className="mt-3 font-display text-3xl">
                                        {text(booking.yacht?.name)}
                                    </h1>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'capitalize',
                                        booking.status === 'rejected'
                                            ? 'border-destructive/30 text-destructive'
                                            : 'border-public-primary/40 text-current',
                                    )}
                                >
                                    {current.label}
                                </Badge>
                            </div>

                            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
                                <Detail
                                    label="Date"
                                    value={formatDate(booking.starts_at)}
                                />
                                <Detail
                                    label="Package"
                                    value={text(booking.tariff?.name)}
                                />
                                <Detail
                                    label="Guests"
                                    value={`${booking.party_size} guests`}
                                />
                                <Detail
                                    label="Estimated total"
                                    value={money(
                                        booking.estimated_total,
                                        booking.currency,
                                    )}
                                />
                            </dl>

                            {booking.addons.length > 0 && (
                                <div className="mt-8">
                                    <p className="font-medium">Selected add-ons</p>
                                    <div className="mt-3 space-y-2">
                                        {booking.addons.map((addon) => (
                                            <div
                                                key={addon.name}
                                                className="flex justify-between gap-4 rounded-xl bg-public-surface-muted px-4 py-3 text-sm"
                                            >
                                                <span>
                                                    {addon.name} × {addon.quantity}
                                                </span>
                                                <span>
                                                    {money(
                                                        addon.total,
                                                        addon.currency,
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {booking.admin_note && (
                                <div className="mt-8 rounded-2xl border border-public-border bg-public-surface p-5">
                                    <p className="font-medium">Operator note</p>
                                    <p className="mt-2 text-sm leading-relaxed text-public-muted-foreground">
                                        {booking.admin_note}
                                    </p>
                                </div>
                            )}
                        </div>

                        <aside className="h-fit rounded-2xl border border-public-border bg-public-card p-6 text-public-card-foreground">
                            <div className="flex items-start gap-3">
                                <CalendarDays
                                    className="mt-1 size-5 text-public-accent"
                                    aria-hidden
                                />
                                <div>
                                    <p className="font-medium">
                                        Keep this reference
                                    </p>
                                    <p className="mt-1 text-sm text-public-muted-foreground">
                                        Use {booking.reference} if you contact{' '}
                                        {tenant.name} about this request.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-6">
                                <PublicButton href="/" variant="secondary">
                                    Back to landing page
                                </PublicButton>
                            </div>
                        </aside>
                    </div>
                </PublicSection>
            </PublicThemeProvider>
        </>
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-public-border bg-public-surface px-4 py-3">
            <dt className="text-xs tracking-[0.16em] text-public-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="mt-1 font-medium">{value || 'Pending'}</dd>
        </div>
    );
}
