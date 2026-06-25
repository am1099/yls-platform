import { Check } from 'lucide-react';
import { PremiumCta } from '@/components/public/premium-cta';
import { cn } from '@/lib/utils';

export type PricingTier = {
    name: string;
    price: string;
    period?: string;
    description: string;
    features: string[];
    highlighted?: boolean;
    ctaLabel?: string;
    ctaHref?: string;
};

type PricingCardProps = {
    tier: PricingTier;
    className?: string;
};

/**
 * Premium pricing card. The recommended tier becomes a deep-ink card with a
 * champagne ribbon and gold CTA; the rest stay airy on the light surface.
 */
export function PricingCard({ tier, className }: PricingCardProps) {
    const highlighted = tier.highlighted;

    return (
        <div
            className={cn(
                'relative flex flex-col rounded-2xl border p-8 transition-all duration-500 ease-luxury',
                highlighted
                    ? 'surface-dark border-white/10 bg-yls-ink text-white shadow-[0_40px_80px_-40px_rgba(15,30,50,0.7)] lg:-translate-y-3'
                    : 'border-border bg-card hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(15,30,50,0.3)]',
                className,
            )}
        >
            {highlighted && (
                <span className="absolute start-8 -top-3 rounded-full bg-yls-gold px-4 py-1 text-xs font-semibold tracking-[0.14em] text-yls-ink uppercase">
                    Recommended
                </span>
            )}

            <div className="space-y-2">
                <h3
                    className={cn(
                        'font-display text-2xl font-normal',
                        highlighted ? 'text-white' : 'text-foreground',
                    )}
                >
                    {tier.name}
                </h3>
                <p
                    className={cn(
                        'text-sm',
                        highlighted ? 'text-white/60' : 'text-muted-foreground',
                    )}
                >
                    {tier.description}
                </p>
            </div>

            <div className="my-7 flex items-baseline gap-1.5">
                <span
                    className={cn(
                        'font-display text-5xl font-normal tracking-tight',
                        highlighted ? 'text-white' : 'text-foreground',
                    )}
                >
                    {tier.price}
                </span>
                {tier.period && (
                    <span
                        className={cn(
                            'text-sm',
                            highlighted
                                ? 'text-white/60'
                                : 'text-muted-foreground',
                        )}
                    >
                        {tier.period}
                    </span>
                )}
            </div>

            <ul className="mb-8 flex-1 space-y-3.5 text-sm">
                {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                        <Check
                            className={cn(
                                'mt-0.5 size-4 shrink-0',
                                highlighted ? 'text-yls-gold' : 'text-yls-teal',
                            )}
                            aria-hidden
                        />
                        <span
                            className={cn(
                                highlighted
                                    ? 'text-white/75'
                                    : 'text-muted-foreground',
                            )}
                        >
                            {feature}
                        </span>
                    </li>
                ))}
            </ul>

            <PremiumCta
                href={tier.ctaHref ?? '/request-demo'}
                tone={highlighted ? 'gold' : 'outline-dark'}
                className="w-full"
            >
                {tier.ctaLabel ?? 'Request a demo'}
            </PremiumCta>
        </div>
    );
}
