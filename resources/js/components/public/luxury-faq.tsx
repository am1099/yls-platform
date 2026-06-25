import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { motionTokens } from '@/lib/motion';
import { cn } from '@/lib/utils';

type FaqItem = {
    question: string;
    answer: string;
};

type LuxuryFaqProps = {
    items: FaqItem[];
    className?: string;
};

/**
 * Editorial accordion — serif questions over hairline rules, no boxy card.
 * Token-driven so it sits on light or dark surfaces.
 */
export function LuxuryFaq({ items, className }: LuxuryFaqProps) {
    const [open, setOpen] = useState<number | null>(0);
    const prefersReducedMotion = useReducedMotion();

    return (
        <div className={cn('border-t border-public-border', className)}>
            {items.map((item, index) => {
                const isOpen = open === index;

                return (
                    <div
                        key={item.question}
                        className="border-b border-public-border"
                    >
                        <button
                            type="button"
                            onClick={() => setOpen(isOpen ? null : index)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between gap-6 py-6 text-start"
                        >
                            <span className="font-display text-xl font-normal text-current md:text-2xl">
                                {item.question}
                            </span>
                            <Plus
                                className={cn(
                                    'size-5 shrink-0 text-public-accent transition-transform duration-500 ease-luxury',
                                    isOpen && 'rotate-[135deg]',
                                )}
                                aria-hidden
                            />
                        </button>
                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div
                                    initial={
                                        prefersReducedMotion
                                            ? { opacity: 1 }
                                            : { height: 0, opacity: 0 }
                                    }
                                    animate={
                                        prefersReducedMotion
                                            ? { opacity: 1 }
                                            : { height: 'auto', opacity: 1 }
                                    }
                                    exit={
                                        prefersReducedMotion
                                            ? { opacity: 0 }
                                            : { height: 0, opacity: 0 }
                                    }
                                    transition={{
                                        duration: motionTokens.duration.normal,
                                        ease: motionTokens.ease.luxury,
                                    }}
                                    className="overflow-hidden"
                                >
                                    <p className="max-w-2xl pe-10 pb-6 text-base leading-relaxed text-[var(--public-current-muted,var(--public-muted-foreground))]">
                                        {item.answer}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}
