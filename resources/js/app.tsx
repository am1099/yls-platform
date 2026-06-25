import type { Page, PageProps } from '@inertiajs/core';
import { createInertiaApp, router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import ClientAdminLayout from '@/layouts/client-admin-layout';
import MarketingLayout from '@/layouts/marketing-layout';
import PublicTenantLayout from '@/layouts/public-tenant-layout';
import SettingsLayout from '@/layouts/settings/layout';
import SuperAdminLayout from '@/layouts/super-admin-layout';
import { patchRouterForLocalDevelopment } from '@/lib/patch-router';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

patchRouterForLocalDevelopment();

function syncDocumentDirection(page: Page<PageProps>): void {
    const { locale, direction } = page.props as {
        locale?: string;
        direction?: 'ltr' | 'rtl';
    };

    if (locale) {
        document.documentElement.lang = locale;
    }

    if (direction) {
        document.documentElement.dir = direction;
    }
}

function AppProviders({ children }: { children: ReactNode }) {
    return (
        <TooltipProvider delayDuration={0}>
            {children}
            <Toaster />
        </TooltipProvider>
    );
}

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
            case name === 'app/home':
                return null;
            case name.startsWith('marketing/'):
                return MarketingLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('tenant/'):
                return name === 'tenant/maintenance'
                    ? null
                    : PublicTenantLayout;
            case name.startsWith('client-admin/'):
                return ClientAdminLayout;
            case name.startsWith('super-admin/'):
                return SuperAdminLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app, { page }) {
        syncDocumentDirection(page);

        return <AppProviders>{app}</AppProviders>;
    },
    progress: {
        color: '#0f766e',
    },
});

router.on('navigate', (event) => {
    syncDocumentDirection(event.detail.page);
});

initializeTheme();
