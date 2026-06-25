import { Head, useForm } from '@inertiajs/react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import type { FormEvent } from 'react';
import type { ReactNode } from 'react';
import { FadeIn } from '@/components/motion/fade-in';
import { PublicSection } from '@/components/public/theme/public-section';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
import {
    PublicEyebrow,
    PublicHeading,
    PublicMutedText,
} from '@/components/public/theme/public-typography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UntitledDatePicker } from '@/components/ui/untitled-date-time-picker';
import type { PublicThemePalette } from '@/lib/public-theme';

type Props = {
    tenant: {
        name: string;
        slug: string;
        branding?: {
            contact_email?: string | null;
            contact_phone?: string | null;
            marina_address?: string | null;
            palette?: string;
            palette_values?: PublicThemePalette;
        } | null;
    };
};

export default function TenantContact({ tenant }: Props) {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        preferred_date: '',
        message: '',
    });

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        form.post('/contact', {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <>
            <Head title={`${tenant.name} — Contact`} />

            <PublicThemeProvider
                palette={
                    tenant.branding?.palette_values ?? {
                        id: tenant.branding?.palette,
                    }
                }
            >
                <main className="bg-public-page text-public-page-foreground">
                    <PublicSection
                        surface="dark"
                        className="px-5 pt-28 pb-16 sm:px-6 lg:px-8"
                    >
                        <FadeIn className="mx-auto max-w-4xl text-center">
                            <PublicEyebrow className="text-public-primary">
                                Enquiry
                            </PublicEyebrow>
                            <PublicHeading className="mt-4 text-display-md md:text-display-lg">
                                Plan your charter with {tenant.name}
                            </PublicHeading>
                            <PublicMutedText className="mx-auto mt-5 max-w-2xl">
                                Share your preferred date, guest count, and
                                occasion. The team will reply with availability
                                and tailored recommendations.
                            </PublicMutedText>
                        </FadeIn>
                    </PublicSection>

                    <PublicSection className="px-5 py-14 sm:px-6 lg:px-8">
                        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_0.7fr]">
                            <form
                                onSubmit={submit}
                                className="rounded-3xl border border-public-border bg-public-card p-6 text-public-card-foreground shadow-sm"
                            >
                                {form.recentlySuccessful && (
                                    <div className="mb-5 rounded-2xl border border-public-primary/25 bg-public-primary/10 p-4 text-sm text-public-card-foreground">
                                        Your enquiry has been sent.
                                    </div>
                                )}

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Name" error={form.errors.name}>
                                        <Input
                                            value={form.data.name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'name',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </Field>
                                    <Field
                                        label="Email"
                                        error={form.errors.email}
                                    >
                                        <Input
                                            type="email"
                                            value={form.data.email}
                                            onChange={(event) =>
                                                form.setData(
                                                    'email',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </Field>
                                    <Field
                                        label="Phone optional"
                                        error={form.errors.phone}
                                    >
                                        <Input
                                            value={form.data.phone}
                                            onChange={(event) =>
                                                form.setData(
                                                    'phone',
                                                    event.target.value,
                                                )
                                            }
                                            dir="ltr"
                                        />
                                    </Field>
                                    <Field
                                        label="Preferred date optional"
                                        error={form.errors.preferred_date}
                                    >
                                        <UntitledDatePicker
                                            value={form.data.preferred_date}
                                            onChange={(value) =>
                                                form.setData(
                                                    'preferred_date',
                                                    value,
                                                )
                                            }
                                        />
                                    </Field>
                                </div>

                                <Field
                                    label="Message"
                                    error={form.errors.message}
                                    className="mt-4"
                                >
                                    <textarea
                                        value={form.data.message}
                                        onChange={(event) =>
                                            form.setData(
                                                'message',
                                                event.target.value,
                                            )
                                        }
                                        rows={6}
                                        required
                                        className="flex min-h-[140px] w-full rounded-md border border-public-border bg-public-surface px-3 py-2 text-sm text-current shadow-xs outline-none placeholder:text-public-muted-foreground focus-visible:border-public-ring focus-visible:ring-[3px] focus-visible:ring-public-ring/20"
                                    />
                                </Field>

                                <Button
                                    type="submit"
                                    className="mt-6 h-12 w-full justify-center rounded-full bg-public-primary text-public-primary-foreground hover:!bg-public-primary/90 hover:!text-public-primary-foreground"
                                    disabled={form.processing}
                                >
                                    <Send className="me-2 size-4" aria-hidden />
                                    {form.processing ? 'Sending...' : 'Send enquiry'}
                                </Button>
                            </form>

                            <aside className="h-fit rounded-3xl border border-public-border bg-public-surface p-6 text-public-surface-foreground shadow-sm">
                                <PublicEyebrow className="text-public-primary">
                                    Contact details
                                </PublicEyebrow>
                                <div className="mt-6 space-y-5 text-sm">
                                    <ContactRow
                                        icon={Mail}
                                        label="Email"
                                        value={
                                            tenant.branding?.contact_email ??
                                            'Contact via enquiry form'
                                        }
                                    />
                                    <ContactRow
                                        icon={Phone}
                                        label="Phone"
                                        value={
                                            tenant.branding?.contact_phone ??
                                            'Provided after enquiry'
                                        }
                                    />
                                    <ContactRow
                                        icon={MapPin}
                                        label="Marina"
                                        value={
                                            tenant.branding?.marina_address ??
                                            'Mediterranean charter base'
                                        }
                                    />
                                </div>
                            </aside>
                        </div>
                    </PublicSection>
                </main>
            </PublicThemeProvider>
        </>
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
    children: ReactNode;
}) {
    return (
        <div className={className}>
            <Label>{label}</Label>
            <div className="mt-2">{children}</div>
            {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
        </div>
    );
}

function ContactRow({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Mail;
    label: string;
    value: string;
}) {
    return (
        <div className="flex gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-public-primary text-public-primary-foreground">
                <Icon className="size-4" aria-hidden />
            </span>
            <div>
                <p className="text-xs tracking-[0.16em] text-public-muted-foreground uppercase">
                    {label}
                </p>
                <p className="mt-1 font-medium">{value}</p>
            </div>
        </div>
    );
}
