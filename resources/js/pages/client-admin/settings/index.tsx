import { Head, Link, useForm } from '@inertiajs/react';
import { Globe2, Languages, Mail, Palette, Phone, Save, Settings } from 'lucide-react';
import type { FormEvent } from 'react';
import type { ReactNode } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminFormSection } from '@/components/admin/admin-form-section';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    tenant: {
        name: string;
        slug: string;
        plan: string;
        default_locale: string;
        supported_locales: string[];
        timezone: string;
        branding: {
            contact_email?: string | null;
            contact_phone?: string | null;
            marina_address?: string | null;
            palette?: string | null;
        };
        payment_settings: Record<string, boolean>;
    };
    palettes: Array<{ id: string; name: string }>;
};

const settingCards = [
    {
        title: 'Branding',
        description: 'Logo, palette, and public identity editing arrives with guided CMS.',
        icon: Palette,
    },
    {
        title: 'Languages',
        description: 'Locale and RTL controls are expanded in Phase 4.',
        icon: Languages,
    },
    {
        title: 'Domains',
        description: 'Custom domain management remains post-MVP.',
        icon: Globe2,
    },
] as const;

export default function ClientAdminSettingsIndex({ tenant, palettes }: Props) {
    const base = `/client/${tenant.slug}`;
    const form = useForm({
        default_locale: tenant.default_locale,
        timezone: tenant.timezone,
        branding: {
            contact_email: tenant.branding.contact_email ?? '',
            contact_phone: tenant.branding.contact_phone ?? '',
            marina_address: tenant.branding.marina_address ?? '',
            palette: tenant.branding.palette ?? 'deep_mediterranean',
        },
    });

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        form.patch(`${base}/settings`, {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={`${tenant.name} — Settings`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Settings' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Settings"
                    title="Tenant settings"
                    description="Manage the core public contact, language, and branding details that are already live in the tenant experience."
                    actions={
                        <Button asChild variant="outline">
                            <Link href={base}>
                                <Settings className="me-2 size-4" aria-hidden />
                                Back to overview
                            </Link>
                        </Button>
                    }
                />

                <form onSubmit={submit} className="space-y-6">
                    <AdminFormSection
                        title="Public contact details"
                        description="These details appear on the public tenant contact page and footer areas where available."
                    >
                        <div className="grid gap-4 lg:grid-cols-3">
                            <Field
                                label="Contact email"
                                error={form.errors['branding.contact_email']}
                                icon={Mail}
                            >
                                <Input
                                    type="email"
                                    value={form.data.branding.contact_email}
                                    onChange={(event) =>
                                        form.setData('branding', {
                                            ...form.data.branding,
                                            contact_email: event.target.value,
                                        })
                                    }
                                    placeholder="concierge@example.com"
                                />
                            </Field>
                            <Field
                                label="Contact phone"
                                error={form.errors['branding.contact_phone']}
                                icon={Phone}
                            >
                                <Input
                                    value={form.data.branding.contact_phone}
                                    onChange={(event) =>
                                        form.setData('branding', {
                                            ...form.data.branding,
                                            contact_phone: event.target.value,
                                        })
                                    }
                                    placeholder="+34 ..."
                                />
                            </Field>
                            <Field
                                label="Marina address"
                                error={form.errors['branding.marina_address']}
                                icon={Globe2}
                            >
                                <Input
                                    value={form.data.branding.marina_address}
                                    onChange={(event) =>
                                        form.setData('branding', {
                                            ...form.data.branding,
                                            marina_address: event.target.value,
                                        })
                                    }
                                    placeholder="Puerto Banús, Marbella"
                                />
                            </Field>
                        </div>
                    </AdminFormSection>

                    <AdminFormSection
                        title="Language and palette"
                        description="Advanced locale publishing still lives in the guided landing editor; these defaults keep public pages consistent."
                    >
                        <div className="grid gap-4 lg:grid-cols-3">
                            <Field
                                label="Default locale"
                                error={form.errors.default_locale}
                                icon={Languages}
                            >
                                <select
                                    value={form.data.default_locale}
                                    onChange={(event) =>
                                        form.setData(
                                            'default_locale',
                                            event.target.value,
                                        )
                                    }
                                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {['en', 'es', 'ru', 'ar', 'fr'].map(
                                        (locale) => (
                                            <option key={locale} value={locale}>
                                                {locale}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </Field>
                            <Field
                                label="Timezone"
                                error={form.errors.timezone}
                                icon={Settings}
                            >
                                <Input
                                    value={form.data.timezone}
                                    onChange={(event) =>
                                        form.setData(
                                            'timezone',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>
                            <Field
                                label="Public palette"
                                error={form.errors['branding.palette']}
                                icon={Palette}
                            >
                                <select
                                    value={form.data.branding.palette}
                                    onChange={(event) =>
                                        form.setData('branding', {
                                            ...form.data.branding,
                                            palette: event.target.value,
                                        })
                                    }
                                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {palettes.map((palette) => (
                                        <option
                                            key={palette.id}
                                            value={palette.id}
                                        >
                                            {palette.name}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        </div>
                    </AdminFormSection>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={form.processing}>
                            <Save className="me-2 size-4" aria-hidden />
                            Save settings
                        </Button>
                    </div>
                </form>

                <section className="grid gap-4 lg:grid-cols-3">
                    {settingCards.map((card) => (
                        <article
                            key={card.title}
                            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                        >
                            <span className="flex size-10 items-center justify-center rounded-full bg-yls-teal/10 text-yls-teal">
                                <card.icon className="size-5" aria-hidden />
                            </span>
                            <h2 className="mt-5 font-display text-xl font-medium">
                                {card.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {card.description}
                            </p>
                        </article>
                    ))}
                </section>

                <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <h2 className="font-display text-xl font-medium">
                        Current tenant configuration
                    </h2>
                    <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <dt className="text-muted-foreground">Plan</dt>
                            <dd className="mt-1 font-medium capitalize">{tenant.plan}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Default locale</dt>
                            <dd className="mt-1 font-medium">
                                {tenant.default_locale}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Timezone</dt>
                            <dd className="mt-1 font-medium">{tenant.timezone}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Locales</dt>
                            <dd className="mt-1 flex flex-wrap gap-1">
                                {tenant.supported_locales.map((locale) => (
                                    <Badge key={locale} variant="outline">
                                        {locale}
                                    </Badge>
                                ))}
                            </dd>
                        </div>
                    </dl>
                </section>
            </div>
        </>
    );
}

function Field({
    label,
    error,
    icon: Icon,
    children,
}: {
    label: string;
    error?: string;
    icon: typeof Settings;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label className="flex items-center gap-2">
                <Icon className="size-4 text-muted-foreground" aria-hidden />
                {label}
            </Label>
            {children}
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}
