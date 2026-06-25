import {
    ScrollRevealItem,
    ScrollRevealSection,
} from '@/components/motion/scroll-reveal-section';
import { cn } from '@/lib/utils';

export type HowItWorksStep = {
    step: number;
    title: string;
    description: string;
};

type HowItWorksProps = {
    steps: HowItWorksStep[];
    className?: string;
};

/**
 * Editorial numbered process — oversized serif numerals on a connecting
 * hairline. Reads like a magazine walkthrough rather than three boxes.
 */
export function HowItWorks({ steps, className }: HowItWorksProps) {
    return (
        <ScrollRevealSection
            stagger
            className={cn(
                'relative grid gap-12 md:grid-cols-3 md:gap-8',
                className,
            )}
        >
            <span
                className="pointer-events-none absolute inset-x-0 top-8 hidden h-px bg-border md:block"
                aria-hidden
            />
            {steps.map((item) => (
                <ScrollRevealItem
                    key={item.step}
                    className="relative flex flex-col gap-4"
                >
                    <span className="relative flex size-16 items-center justify-center rounded-full border border-border bg-background font-display text-2xl text-yls-teal">
                        {String(item.step).padStart(2, '0')}
                    </span>
                    <h3 className="font-display text-2xl leading-tight font-normal text-foreground">
                        {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                    </p>
                </ScrollRevealItem>
            ))}
        </ScrollRevealSection>
    );
}
