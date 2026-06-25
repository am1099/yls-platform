import { Head, Link } from '@inertiajs/react';
import { CalendarDays, Clock3, ConciergeBell, ExternalLink, Images, Ship, Ticket, TrendingUp } from 'lucide-react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { DashboardStatCard } from '@/components/admin/dashboard-stat-card';
import {
    ScrollRevealItem,
    ScrollRevealSection,
} from '@/components/motion/scroll-reveal-section';
import { Button } from '@/components/ui/button';

type Props = {
    tenant: {
        name: string;
        slug: string;
        public_url: string;
    };
    stats: {
        total_yachts: number;
        published_yachts: number;
        pending_bookings: number;
        upcoming_bookings: number;
        monthly_estimated_revenue: string | number;
        active_services: number;
        blocked_days: number;
    };
};

function money(amount: string | number): string {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
    }).format(Number(amount));
}

export default function ClientAdminDashboard({ tenant, stats }: Props) {
    const base = `/client/${tenant.slug}`;
    const quickActions = [
        {
            title: 'Fleet',
            description: 'Review yachts visible to guests.',
            href: `${base}/yachts`,
            icon: Ship,
        },
        {
            title: 'Media library',
            description: 'Upload and assign yacht media.',
            href: `${base}/media-assets`,
            icon: Images,
        },
        {
            title: 'Services',
            description: 'Manage add-ons and concierge extras.',
            href: `${base}/services`,
            icon: ConciergeBell,
        },
        {
            title: 'Tariffs',
            description: 'Set packages and base pricing.',
            href: `${base}/tariffs`,
            icon: Ticket,
        },
        {
            title: 'Availability',
            description: 'Block maintenance and private holds.',
            href: `${base}/availability`,
            icon: Clock3,
        },
    ] as const;

    const statCards = [
        {
            label: 'Total yachts',
            value: String(stats.total_yachts),
            icon: Ship,
            hint: `${stats.published_yachts} published`,
        },
        {
            label: 'Pending bookings',
            value: String(stats.pending_bookings),
            icon: CalendarDays,
            hint: 'Requests awaiting review',
        },
        {
            label: 'Upcoming bookings',
            value: String(stats.upcoming_bookings),
            icon: Clock3,
            hint: 'Approved or confirmed future requests',
        },
        {
            label: 'Estimated this month',
            value: money(stats.monthly_estimated_revenue),
            icon: TrendingUp,
            hint: 'Approved booking value',
        },
        {
            label: 'Active services',
            value: String(stats.active_services),
            icon: ConciergeBell,
            hint: 'Bookable add-ons and services',
        },
        {
            label: 'Blocked availability',
            value: String(stats.blocked_days),
            icon: Clock3,
            hint: 'Upcoming holds and maintenance blocks',
        },
    ] as const;

    return (
        <>
            <Head title={`${tenant.name} — Overview`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Overview' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Client admin"
                    title={tenant.name}
                    description="Manage yachts, bookings, and guest experiences for your charter business."
                    actions={
                        <Button asChild variant="outline">
                            <a
                                href={tenant.public_url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <ExternalLink className="me-2 size-4" aria-hidden />
                                View public site
                            </a>
                        </Button>
                    }
                />

                <ScrollRevealSection
                    stagger
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                    {statCards.map((stat) => (
                        <ScrollRevealItem key={stat.label}>
                            <DashboardStatCard
                                label={stat.label}
                                value={stat.value}
                                hint={stat.hint}
                                icon={stat.icon}
                                accent="teal"
                            />
                        </ScrollRevealItem>
                    ))}
                </ScrollRevealSection>

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {quickActions.map((action) => (
                        <Link
                            key={action.title}
                            href={action.href}
                            className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-yls-teal/50"
                        >
                            <span className="flex size-10 items-center justify-center rounded-full bg-yls-teal/10 text-yls-teal">
                                <action.icon className="size-5" aria-hidden />
                            </span>
                            <h2 className="mt-5 font-display text-xl font-medium">
                                {action.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {action.description}
                            </p>
                        </Link>
                    ))}
                </section>
            </div>
        </>
    );
}
