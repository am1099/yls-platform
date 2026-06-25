import { Head } from '@inertiajs/react';
import { FadeIn } from '@/components/motion/fade-in';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
import { YlsLogo } from '@/components/yls-logo';

type Props = {
    tenant: {
        name: string;
        slug: string;
    };
};

export default function TenantMaintenance({ tenant }: Props) {
    return (
        <>
            <Head title={`${tenant.name} — Maintenance`} />

            <PublicThemeProvider>
                <div className="flex min-h-[70vh] items-center justify-center bg-public-surface-dark px-4 py-16 text-public-surface-dark-foreground">
                    <FadeIn className="max-w-md space-y-6 text-center">
                        <div className="flex justify-center">
                            <YlsLogo variant="light" />
                        </div>
                        <div className="space-y-3">
                            <h1 className="text-2xl font-light">
                                Temporarily unavailable
                            </h1>
                            <p className="text-sm leading-relaxed text-public-hero-muted-foreground">
                                {tenant.name} is currently offline for
                                maintenance. Please check back soon or contact
                                our team for assistance.
                            </p>
                        </div>
                    </FadeIn>
                </div>
            </PublicThemeProvider>
        </>
    );
}
