import type { ComponentProps, ReactNode } from 'react';
import { PublicButton } from '@/components/public/theme/public-button';

type PremiumCtaProps = {
    href: ComponentProps<typeof PublicButton>['href'];
    children: ReactNode;
    tone?: 'gold' | 'teal' | 'ink' | 'outline-light' | 'outline-dark';
    size?: 'default' | 'lg';
    shape?: 'default' | 'pill';
    withArrow?: boolean;
    className?: string;
};

/**
 * Calm, confident call-to-action. No bounce — a slow arrow nudge and a soft
 * lift on hover. Pill shape reads most premium for public heroes.
 */
export function PremiumCta({
    href,
    children,
    tone = 'gold',
    size = 'lg',
    shape = 'pill',
    withArrow = true,
    className,
}: PremiumCtaProps) {
    const variant =
        tone === 'gold'
            ? 'primary'
            : tone === 'teal' || tone === 'ink'
              ? 'secondary'
              : tone === 'outline-light'
                ? 'inverse'
                : 'outline';

    return (
        <PublicButton
            href={href}
            variant={variant}
            size={size}
            shape={shape}
            withArrow={withArrow}
            className={className}
        >
            {children}
        </PublicButton>
    );
}
