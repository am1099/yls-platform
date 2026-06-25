import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { MarketingFooter } from '@/components/marketing/marketing-footer';
import { MarketingHeader } from '@/components/marketing/marketing-header';
import { isHeroPage } from '@/components/public/public-navbar';
import { cn } from '@/lib/utils';

type MarketingLayoutProps = {
    children: ReactNode;
    className?: string;
};

export default function MarketingLayout({
    children,
    className,
}: MarketingLayoutProps) {
    const { component } = usePage();
    const overHero = isHeroPage(component);

    return (
        <div className="public-surface flex min-h-svh flex-col bg-background text-foreground">
            <MarketingHeader />
            <main
                className={cn('flex-1', !overHero && 'pt-[4.5rem]', className)}
            >
                {children}
            </main>
            <MarketingFooter />
        </div>
    );
}
