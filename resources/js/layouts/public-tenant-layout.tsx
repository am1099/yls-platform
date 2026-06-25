import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { isHeroPage } from '@/components/public/public-navbar';
import { TenantFooter } from '@/components/public/tenant-footer';
import { TenantHeader } from '@/components/public/tenant-header';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
import type { PublicThemePalette } from '@/lib/public-theme';
import { cn } from '@/lib/utils';

type PublicTenantLayoutProps = {
    children: ReactNode;
    className?: string;
};

export default function PublicTenantLayout({
    children,
    className,
}: PublicTenantLayoutProps) {
    const { component, props } = usePage<{
        tenant?: {
            branding?: {
                palette?: string;
                palette_values?: PublicThemePalette;
            } | null;
        };
    }>();
    const overHero = isHeroPage(component);

    return (
        <PublicThemeProvider
            palette={
                props.tenant?.branding?.palette_values ?? {
                    id: props.tenant?.branding?.palette,
                }
            }
        >
            <div className="public-surface flex min-h-svh flex-col bg-public-page text-public-page-foreground">
                <TenantHeader />
                <main
                    className={cn(
                        'flex-1',
                        !overHero && 'pt-[4.5rem]',
                        className,
                    )}
                >
                    {children}
                </main>
                <TenantFooter />
            </div>
        </PublicThemeProvider>
    );
}
