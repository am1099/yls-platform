import { cn } from '@/lib/utils';

type YlsLogoProps = {
    className?: string;
    showWordmark?: boolean;
    variant?: 'default' | 'light';
};

/**
 * Editorial monogram + serif wordmark. `light` variant for dark/transparent
 * surfaces (over hero imagery), `default` for light surfaces.
 */
export function YlsLogo({
    className,
    showWordmark = true,
    variant = 'default',
}: YlsLogoProps) {
    const isLight = variant === 'light';

    return (
        <div className={cn('flex items-center gap-3', className)}>
            <span
                className={cn(
                    'flex size-9 items-center justify-center rounded-full border font-display text-base leading-none',
                    isLight
                        ? 'border-current/30 text-current'
                        : 'border-current/15 text-current',
                )}
                aria-hidden
            >
                Y
            </span>
            {showWordmark && (
                <span className="leading-none">
                    <span
                        className={cn(
                            'block font-display text-lg font-medium tracking-tight',
                            'text-current',
                        )}
                    >
                        Yacht Leisure
                    </span>
                    <span
                        className={cn(
                            'mt-0.5 block text-[0.6rem] font-semibold tracking-[0.32em] uppercase',
                            isLight
                                ? 'text-public-hero-muted-foreground'
                                : 'text-public-nav-muted-foreground',
                        )}
                    >
                        Services
                    </span>
                </span>
            )}
        </div>
    );
}
