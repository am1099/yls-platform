import {
    ScrollRevealItem,
    ScrollRevealSection,
} from '@/components/motion/scroll-reveal-section';
import { cn } from '@/lib/utils';

export type FeatureItem = {
    title: string;
    description: string;
    imageUrl: string;
};

type FeatureGridProps = {
    features: FeatureItem[];
    className?: string;
};

/**
 * Image-led feature cards. Each tile pairs distinct photography with an
 * indexed serif title — no repetitive icon boxes. Slow zoom + lift on hover.
 */
export function FeatureGrid({ features, className }: FeatureGridProps) {
    return (
        <ScrollRevealSection
            stagger
            className={cn(
                'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3',
                className,
            )}
        >
            {features.map((feature, index) => (
                <ScrollRevealItem key={feature.title}>
                    <article className="group h-full overflow-hidden rounded-2xl border border-border bg-card transition-all duration-500 ease-luxury hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(15,30,50,0.35)]">
                        <div className="aspect-[16/10] overflow-hidden">
                            <img
                                src={feature.imageUrl}
                                alt={feature.title}
                                loading="lazy"
                                className="size-full object-cover transition-transform duration-[1400ms] ease-luxury group-hover:scale-110"
                            />
                        </div>
                        <div className="space-y-3 p-7">
                            <span className="font-display text-sm text-yls-teal">
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            <h3 className="font-display text-2xl leading-tight font-normal text-foreground">
                                {feature.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {feature.description}
                            </p>
                        </div>
                    </article>
                </ScrollRevealItem>
            ))}
        </ScrollRevealSection>
    );
}
