import { Head } from '@inertiajs/react';
import { Building2, CreditCard, Users } from 'lucide-react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { DashboardStatCard } from '@/components/admin/dashboard-stat-card';
import { EmptyState } from '@/components/admin/empty-state';
import {
    ScrollRevealItem,
    ScrollRevealSection,
} from '@/components/motion/scroll-reveal-section';
import { Card, CardContent } from '@/components/ui/card';

type Props = {
    tenants: string[];
};

export default function SuperAdminDashboard({ tenants }: Props) {
    return (
        <>
            <Head title="Platform overview" />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Platform admin', href: '/super-admin' },
                        { label: 'Overview' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Platform admin"
                    title="Yacht Leisure Services"
                    description="Monitor tenants, subscriptions, and platform health across the charter network."
                />

                <ScrollRevealSection
                    stagger
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                    <ScrollRevealItem>
                        <DashboardStatCard
                            label="Active tenants"
                            value={tenants.length}
                            icon={Building2}
                            accent="navy"
                        />
                    </ScrollRevealItem>
                    <ScrollRevealItem>
                        <DashboardStatCard
                            label="Subscriptions"
                            value="—"
                            hint="Stripe billing in a later phase"
                            icon={CreditCard}
                            accent="navy"
                        />
                    </ScrollRevealItem>
                    <ScrollRevealItem>
                        <DashboardStatCard
                            label="Platform users"
                            value="—"
                            icon={Users}
                            accent="navy"
                        />
                    </ScrollRevealItem>
                </ScrollRevealSection>

                {tenants.length === 0 ? (
                    <EmptyState
                        icon={Building2}
                        title="No tenants yet"
                        description="Registered tenants will appear here as the platform grows."
                    />
                ) : (
                    <Card className="border-border/70 shadow-luxury-soft">
                        <CardContent className="p-6">
                            <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                                Registered tenants
                            </p>
                            <ul className="space-y-2 text-sm">
                                {tenants.map((name) => (
                                    <li
                                        key={name}
                                        className="rounded-lg border border-border/60 px-3 py-2"
                                    >
                                        {name}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}
