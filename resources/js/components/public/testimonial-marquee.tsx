import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';

type Testimonial = {
    quote: string;
    author: string;
    detail?: string;
};

type TestimonialMarqueeProps = {
    testimonials: Testimonial[];
    className?: string;
};

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
    return (
        <figure className="flex w-[340px] shrink-0 flex-col gap-6 rounded-2xl border border-public-border bg-public-card p-8 text-public-card-foreground">
            <span
                className="font-display text-5xl leading-none text-public-primary"
                aria-hidden
            >
                &ldquo;
            </span>
            <blockquote className="font-display text-xl leading-snug font-normal text-current">
                {testimonial.quote}
            </blockquote>
            <figcaption className="mt-auto border-t border-public-border pt-4">
                <p className="text-sm font-medium text-current">
                    {testimonial.author}
                </p>
                {testimonial.detail && (
                    <p className="text-xs tracking-[0.14em] text-public-muted-foreground uppercase">
                        {testimonial.detail}
                    </p>
                )}
            </figcaption>
        </figure>
    );
}

/**
 * Slow, continuous marquee of editorial testimonial cards. Falls back to a
 * swipeable rail under reduced motion.
 */
export function TestimonialMarquee({
    testimonials,
    className,
}: TestimonialMarqueeProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return (
            <div
                className={cn(
                    'flex [scrollbar-width:none] gap-6 overflow-x-auto px-5 pb-2 sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden',
                    className,
                )}
            >
                {testimonials.map((testimonial) => (
                    <TestimonialCard
                        key={testimonial.author}
                        testimonial={testimonial}
                    />
                ))}
            </div>
        );
    }

    const loop = [...testimonials, ...testimonials];

    return (
        <div
            className={cn(
                'group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]',
                className,
            )}
        >
            <motion.div
                className="flex gap-6"
                animate={{ x: ['0%', '-50%'] }}
                transition={{
                    duration: 42,
                    ease: 'linear',
                    repeat: Infinity,
                }}
            >
                {loop.map((testimonial, index) => (
                    <TestimonialCard
                        key={`${testimonial.author}-${index}`}
                        testimonial={testimonial}
                    />
                ))}
            </motion.div>
        </div>
    );
}
