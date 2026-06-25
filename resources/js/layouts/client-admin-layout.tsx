import { usePage } from '@inertiajs/react';
import { CalendarDays, Clock3, ConciergeBell, FilePenLine, Images, LayoutGrid, Settings, Ship, Ticket, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import type { NavSection } from '@/components/nav-main';
import type { NavItem } from '@/types';

type ClientAdminLayoutProps = {
    children: ReactNode;
};

export default function ClientAdminLayout({
    children,
}: ClientAdminLayoutProps) {
    const { tenant } = usePage().props as {
        tenant: { slug: string; name: string } | null;
    };

    const basePath = tenant ? `/client/${tenant.slug}` : '/';

    const navSections: NavSection[] = [
        {
            title: 'Workspace',
            items: [
                {
                    title: 'Overview',
                    href: basePath,
                    icon: LayoutGrid,
                },
                {
                    title: 'Settings',
                    href: `${basePath}/settings`,
                    icon: Settings,
                },
            ],
        },
        {
            title: 'Website',
            items: [
                {
                    title: 'Landing page',
                    href: `${basePath}/landing`,
                    icon: FilePenLine,
                },
            ],
        },
        {
            title: 'Fleet',
            items: [
                {
                    title: 'Yachts',
                    href: `${basePath}/yachts`,
                    icon: Ship,
                },
                {
                    title: 'Media library',
                    href: `${basePath}/media-assets`,
                    icon: Images,
                },
            ],
        },
        {
            title: 'Commercial',
            items: [
                {
                    title: 'Services',
                    href: `${basePath}/services`,
                    icon: ConciergeBell,
                },
                {
                    title: 'Tariffs',
                    href: `${basePath}/tariffs`,
                    icon: Ticket,
                },
                {
                    title: 'Availability',
                    href: `${basePath}/availability`,
                    icon: Clock3,
                },
            ],
        },
        {
            title: 'Operations',
            items: [
                {
                    title: 'Bookings',
                    href: `${basePath}/bookings`,
                    icon: CalendarDays,
                },
                {
                    title: 'Customers',
                    href: `${basePath}/customers`,
                    icon: Users,
                },
            ],
        },
    ];
    const navItems: NavItem[] = navSections.flatMap((section) => section.items);

    return (
        <AdminShell
            navItems={navItems}
            navSections={navSections}
            navLabel={tenant?.name ?? 'Client admin'}
            homeHref={basePath}
            accentClass="bg-yls-teal"
        >
            {children}
        </AdminShell>
    );
}
