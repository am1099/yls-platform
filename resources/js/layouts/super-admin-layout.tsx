import { Building2, CreditCard, LayoutGrid, ScrollText } from 'lucide-react';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import type { NavItem } from '@/types';

type SuperAdminLayoutProps = {
    children: ReactNode;
};

const navItems: NavItem[] = [
    {
        title: 'Overview',
        href: '/super-admin',
        icon: LayoutGrid,
    },
    {
        title: 'Tenants',
        href: '/super-admin/tenants',
        icon: Building2,
    },
    {
        title: 'Subscriptions',
        href: '/super-admin/subscriptions',
        icon: CreditCard,
    },
    {
        title: 'Audit logs',
        href: '/super-admin/audit-logs',
        icon: ScrollText,
    },
];

export default function SuperAdminLayout({ children }: SuperAdminLayoutProps) {
    return (
        <AdminShell
            navItems={navItems}
            navLabel="Platform admin"
            homeHref="/super-admin"
            accentClass="bg-yls-navy"
        >
            {children}
        </AdminShell>
    );
}
