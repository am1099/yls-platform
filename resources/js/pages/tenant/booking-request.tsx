import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, CheckCircle2, Ship, Sparkles } from 'lucide-react';
import type { FormEvent } from 'react';
import { FadeIn } from '@/components/motion/fade-in';
import { PublicButton } from '@/components/public/theme/public-button';
import { PublicSection } from '@/components/public/theme/public-section';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
import {
    PublicEyebrow,
    PublicHeading,
    PublicMutedText,
    PublicText,
} from '@/components/public/theme/public-typography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    UntitledDatePicker,
    UntitledTimePicker,
} from '@/components/ui/untitled-date-time-picker';
import { cn } from '@/lib/utils';

type LocalizedText = Record<string, string>;

type Tenant = {
    name: string;
    slug: string;
    branding?: {
        palette?: string;
        palette_values?: Record<string, string>;
    } | null;
};

type Yacht = {
    slug: string;
    name: LocalizedText;
    description?: LocalizedText | null;
    marina?: string | null;
    capacity: number;
};

type Tariff = {
    id: number;
    name: LocalizedText;
    description?: LocalizedText | null;
    price: string;
    currency: string;
    duration_hours?: number | null;
    included_services: string[];
};

type Addon = {
    id: number;
    name: LocalizedText;
    description?: LocalizedText | null;
    price: string;
    currency: string;
    pricing_type: 'fixed' | 'per_person' | 'custom';
};

type Props = {
    tenant: Tenant;
    yacht: Yacht;
    tariffs: Tariff[];
    addons: Addon[];
};

type BookingForm = {
    tariff_id: string;
    addon_ids: number[];
    booking_date: string;
    start_time: string;
    party_size: number;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    customer_message: string;
};

function money(amount: number, currency: string): string {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(amount);
}

function text(value?: LocalizedText | null, locale = 'en'): string {
    return value?.[locale] ?? value?.en ?? '';
}

export default function BookingRequest({
    tenant,
    yacht,
    tariffs,
    addons,
}: Props) {
    const { locale } = usePage().props as { locale?: string };
    const t = (value?: LocalizedText | null): string => text(value, locale);
    const firstTariff = tariffs[0];
    const form = useForm<BookingForm>({
        tariff_id: firstTariff ? String(firstTariff.id) : '',
        addon_ids: [],
        booking_date: '',
        start_time: '10:00',
        party_size: 2,
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        customer_message: '',
    });

    const selectedTariff = tariffs.find(
        (tariff) => String(tariff.id) === form.data.tariff_id,
    );
    const selectedAddons = addons.filter((addon) =>
        form.data.addon_ids.includes(addon.id),
    );
    const currency = selectedTariff?.currency ?? 'EUR';
    const addonTotal = selectedAddons.reduce((total, addon) => {
        const quantity =
            addon.pricing_type === 'per_person' ? form.data.party_size : 1;

        return total + Number(addon.price) * quantity;
    }, 0);
    const estimatedTotal = Number(selectedTariff?.price ?? 0) + addonTotal;

    function toggleAddon(addon: Addon): void {
        form.setData(
            'addon_ids',
            form.data.addon_ids.includes(addon.id)
                ? form.data.addon_ids.filter((id) => id !== addon.id)
                : [...form.data.addon_ids, addon.id],
        );
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        form.post(`/book/${yacht.slug}`, {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={`Book ${t(yacht.name)}`} />

            <PublicThemeProvider
                palette={
                    tenant.branding?.palette_values ?? {
                        id: tenant.branding?.palette,
                    }
                }
            >
                <PublicSection
                    surface="dark"
                    className="px-5 pt-28 pb-12 sm:px-6 lg:px-8"
                >
                    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-end">
                        <FadeIn className="max-w-3xl space-y-5">
                            <Link
                                href={`/yachts/${yacht.slug}`}
                                className="inline-flex items-center gap-2 text-sm font-medium text-public-hero-muted-foreground transition-colors hover:text-public-hero-foreground"
                            >
                                <ArrowLeft className="size-4" aria-hidden />
                                Back to yacht
                            </Link>
                            <PublicEyebrow className="text-public-primary">
                                Booking request
                            </PublicEyebrow>
                            <PublicHeading className="text-display-md md:text-display-lg">
                                Request {t(yacht.name)}
                            </PublicHeading>
                            <PublicMutedText>
                                Choose your preferred date, package, and
                                extras. Your request starts as pending review,
                                with no customer account or payment required.
                            </PublicMutedText>
                        </FadeIn>

                        <FadeIn delay={0.08}>
                            <div className="rounded-2xl border border-current/15 bg-public-surface-dark-foreground/8 p-5">
                                <div className="flex items-start gap-4">
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-public-primary text-public-primary-foreground">
                                        <Ship className="size-5" aria-hidden />
                                    </span>
                                    <div>
                                        <p className="font-display text-2xl">
                                            {t(yacht.name)}
                                        </p>
                                        <p className="mt-1 text-sm text-public-hero-muted-foreground">
                                            {yacht.marina ?? 'Marina'} · up to{' '}
                                            {yacht.capacity} guests
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </FadeIn>
                    </div>
                </PublicSection>

                <PublicSection surface="surface" className="px-5 py-12 sm:px-6 lg:px-8">
                    <form
                        onSubmit={submit}
                        className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_22rem]"
                    >
                        <div className="space-y-6">
                            <BookingCard
                                icon={CalendarDays}
                                title="1. Date and time"
                            >
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <Field
                                        label="Date"
                                        error={form.errors.booking_date}
                                    >
                                        <UntitledDatePicker
                                            value={form.data.booking_date}
                                            onChange={(value) =>
                                                form.setData(
                                                    'booking_date',
                                                    value,
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Start time"
                                        error={form.errors.start_time}
                                    >
                                        <UntitledTimePicker
                                            value={form.data.start_time}
                                            onChange={(value) =>
                                                form.setData(
                                                    'start_time',
                                                    value,
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Guests"
                                        error={form.errors.party_size}
                                    >
                                        <Input
                                            type="number"
                                            min={1}
                                            max={yacht.capacity}
                                            value={form.data.party_size}
                                            onChange={(event) =>
                                                form.setData(
                                                    'party_size',
                                                    Number(event.target.value),
                                                )
                                            }
                                            required
                                        />
                                    </Field>
                                </div>
                            </BookingCard>

                            <BookingCard icon={Sparkles} title="2. Package">
                                <div className="grid gap-3">
                                    {tariffs.map((tariff) => (
                                        <button
                                            key={tariff.id}
                                            type="button"
                                            onClick={() =>
                                                form.setData(
                                                    'tariff_id',
                                                    String(tariff.id),
                                                )
                                            }
                                            className={cn(
                                                'rounded-2xl border p-4 text-start transition',
                                                form.data.tariff_id ===
                                                    String(tariff.id)
                                                    ? 'border-public-primary bg-public-primary/10'
                                                    : 'border-public-border bg-public-card hover:border-public-primary/50',
                                            )}
                                        >
                                            <span className="flex items-start justify-between gap-4">
                                                <span>
                                                    <span className="font-medium">
                                                        {t(tariff.name)}
                                                    </span>
                                                    {t(tariff.description) && (
                                                        <span className="mt-1 block text-sm text-public-muted-foreground">
                                                            {t(tariff.description)}
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="font-display text-xl">
                                                    {money(
                                                        Number(tariff.price),
                                                        tariff.currency,
                                                    )}
                                                </span>
                                            </span>
                                        </button>
                                    ))}
                                    {form.errors.tariff_id && (
                                        <p className="text-sm text-destructive">
                                            {form.errors.tariff_id}
                                        </p>
                                    )}
                                </div>
                            </BookingCard>

                            <BookingCard title="3. Add-ons">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {addons.map((addon) => (
                                        <label
                                            key={addon.id}
                                            className="flex cursor-pointer gap-3 rounded-2xl border border-public-border bg-public-card p-4"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={form.data.addon_ids.includes(
                                                    addon.id,
                                                )}
                                                onChange={() =>
                                                    toggleAddon(addon)
                                                }
                                                className="mt-1"
                                            />
                                            <span>
                                                <span className="block font-medium">
                                                    {t(addon.name)}
                                                </span>
                                                <span className="text-sm text-public-muted-foreground">
                                                    {money(
                                                        Number(addon.price),
                                                        addon.currency,
                                                    )}
                                                    {addon.pricing_type ===
                                                        'per_person' &&
                                                        ' per guest'}
                                                </span>
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </BookingCard>

                            <BookingCard title="4. Your details">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        label="Name"
                                        error={form.errors.customer_name}
                                    >
                                        <Input
                                            value={form.data.customer_name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'customer_name',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </Field>
                                    <Field
                                        label="Email"
                                        error={form.errors.customer_email}
                                    >
                                        <Input
                                            type="email"
                                            value={form.data.customer_email}
                                            onChange={(event) =>
                                                form.setData(
                                                    'customer_email',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </Field>
                                    <Field
                                        label="Phone optional"
                                        error={form.errors.customer_phone}
                                    >
                                        <Input
                                            value={form.data.customer_phone}
                                            onChange={(event) =>
                                                form.setData(
                                                    'customer_phone',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Message optional"
                                        error={form.errors.customer_message}
                                        className="sm:col-span-2"
                                    >
                                        <textarea
                                            value={form.data.customer_message}
                                            onChange={(event) =>
                                                form.setData(
                                                    'customer_message',
                                                    event.target.value,
                                                )
                                            }
                                            rows={4}
                                            className="flex min-h-[110px] w-full rounded-md border border-public-border bg-public-surface px-3 py-2 text-sm text-current shadow-xs outline-none placeholder:text-public-muted-foreground focus-visible:border-public-ring focus-visible:ring-[3px] focus-visible:ring-public-ring/20"
                                        />
                                    </Field>
                                </div>
                            </BookingCard>
                        </div>

                        <aside className="h-fit rounded-2xl border border-public-border bg-public-card p-5 text-public-card-foreground shadow-sm lg:sticky lg:top-24">
                            <p className="eyebrow text-public-accent">
                                Estimate
                            </p>
                            <div className="mt-4 space-y-3 text-sm">
                                <SummaryRow
                                    label={selectedTariff ? t(selectedTariff.name) : 'Package'}
                                    value={money(
                                        Number(selectedTariff?.price ?? 0),
                                        currency,
                                    )}
                                />
                                {selectedAddons.map((addon) => (
                                    <SummaryRow
                                        key={addon.id}
                                        label={t(addon.name)}
                                        value={money(
                                            Number(addon.price) *
                                                (addon.pricing_type ===
                                                'per_person'
                                                    ? form.data.party_size
                                                    : 1),
                                            addon.currency,
                                        )}
                                    />
                                ))}
                            </div>
                            <div className="mt-5 border-t border-public-border pt-5">
                                <SummaryRow
                                    label="Estimated total"
                                    value={money(estimatedTotal, currency)}
                                    strong
                                />
                            </div>
                            <Button
                                type="submit"
                                disabled={form.processing || tariffs.length === 0}
                                className="mt-6 h-12 w-full rounded-full bg-public-primary text-public-primary-foreground hover:bg-public-primary/90"
                            >
                                <CheckCircle2 className="me-2 size-4" />
                                Submit request
                            </Button>
                            <PublicText className="mt-4 text-sm">
                                No payment is taken now. The operator reviews
                                availability before approval.
                            </PublicText>
                            <div className="mt-5">
                                <PublicButton
                                    href="/"
                                    variant="link"
                                    size="default"
                                    withArrow={false}
                                    className="h-auto px-0"
                                >
                                    Back to {tenant.name}
                                </PublicButton>
                            </div>
                        </aside>
                    </form>
                </PublicSection>
            </PublicThemeProvider>
        </>
    );
}

function BookingCard({
    title,
    icon: Icon,
    children,
}: {
    title: string;
    icon?: typeof CalendarDays;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-public-border bg-public-card p-5 text-public-card-foreground shadow-sm">
            <div className="mb-4 flex items-center gap-3">
                {Icon && (
                    <span className="flex size-9 items-center justify-center rounded-full bg-public-accent/10 text-public-accent">
                        <Icon className="size-4" aria-hidden />
                    </span>
                )}
                <h2 className="font-display text-2xl">{title}</h2>
            </div>
            {children}
        </section>
    );
}

function Field({
    label,
    error,
    className,
    children,
}: {
    label: string;
    error?: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div className={cn('grid gap-2', className)}>
            <Label>{label}</Label>
            {children}
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

function SummaryRow({
    label,
    value,
    strong = false,
}: {
    label: string;
    value: string;
    strong?: boolean;
}) {
    return (
        <div
            className={cn(
                'flex items-center justify-between gap-4',
                strong && 'font-display text-xl',
            )}
        >
            <span>{label}</span>
            <span>{value}</span>
        </div>
    );
}
