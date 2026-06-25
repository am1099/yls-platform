import { PricingCard } from '@/components/marketing/pricing-card';
import type { PricingTier } from '@/components/marketing/pricing-card';
import {
    ScrollRevealItem,
    ScrollRevealSection,
} from '@/components/motion/scroll-reveal-section';
import { cn } from '@/lib/utils';

type PricingTableProps = {
    tiers: PricingTier[];
    className?: string;
};

export function PricingTable({ tiers, className }: PricingTableProps) {
    return (
        <ScrollRevealSection
            stagger
            className={cn(
                'grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch',
                className,
            )}
        >
            {tiers.map((tier) => (
                <ScrollRevealItem key={tier.name} className="flex">
                    <PricingCard tier={tier} className="w-full" />
                </ScrollRevealItem>
            ))}
        </ScrollRevealSection>
    );
}
