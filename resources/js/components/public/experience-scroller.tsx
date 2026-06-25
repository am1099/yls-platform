import {
    ScrollRevealItem,
    ScrollRevealSection,
} from '@/components/motion/scroll-reveal-section';
import { cn } from '@/lib/utils';

export type ExperienceItem = {
    id: string | number;
    title: string;
    description?: string;
    imageUrl: string;
    meta?: string;
};

type ExperienceScrollerProps = {
    items: ExperienceItem[];
    className?: string;
};

/**
 * Horizontal, swipeable rail of experience cards — image-led with an ink
 * scrim and editorial captions. Snap-scrolls on mobile, sits in a row on
 * desktop. Distinct imagery per card.
 */
export function ExperienceScroller({
    items,
    className,
}: ExperienceScrollerProps) {
    return (
        <ScrollRevealSection
            stagger
            as="div"
            className={cn(
                'flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto ps-5 pe-5 pb-4 sm:ps-6 sm:pe-6 lg:ps-8 lg:pe-8 [&::-webkit-scrollbar]:hidden',
                className,
            )}
        >
            {items.map((item) => (
                <ScrollRevealItem
                    key={item.id}
                    className="group relative w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]"
                >
                    <figure className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-public-surface-dark">
                        <img
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                            className="size-full object-cover transition-transform duration-[1400ms] ease-luxury group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[var(--public-image-overlay-from)] via-[var(--public-image-overlay-via)] to-[var(--public-image-overlay-to)]" />
                        <figcaption className="absolute inset-x-0 bottom-0 p-6 text-public-hero-foreground">
                            {item.meta && (
                                <p className="mb-2 eyebrow text-public-primary">
                                    {item.meta}
                                </p>
                            )}
                            <h3 className="font-display text-2xl leading-tight font-normal">
                                {item.title}
                            </h3>
                            {item.description && (
                                <p className="mt-2 max-w-xs text-sm leading-relaxed text-public-hero-muted-foreground">
                                    {item.description}
                                </p>
                            )}
                        </figcaption>
                    </figure>
                </ScrollRevealItem>
            ))}
        </ScrollRevealSection>
    );
}
