import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { fadeUpVariants, revealViewport, staggerContainer } from '@/lib/motion';
import { cn } from '@/lib/utils';

type ScrollRevealSectionProps = {
    children: ReactNode;
    className?: string;
    as?: 'section' | 'div';
    /** When true, children using `ScrollRevealItem` stagger in sequence. */
    stagger?: boolean;
    id?: string;
};

/**
 * Wraps a section and reveals it (or its `ScrollRevealItem` children) as it
 * scrolls into view. No-ops gracefully under reduced-motion.
 */
export function ScrollRevealSection({
    children,
    className,
    as = 'section',
    stagger = false,
    id,
}: ScrollRevealSectionProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return as === 'div' ? (
            <div className={className} id={id}>
                {children}
            </div>
        ) : (
            <section className={className} id={id}>
                {children}
            </section>
        );
    }

    const MotionTag = as === 'div' ? motion.div : motion.section;

    return (
        <MotionTag
            id={id}
            className={cn(className)}
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            variants={stagger ? staggerContainer() : fadeUpVariants}
        >
            {children}
        </MotionTag>
    );
}

/** Child item used inside a staggered `ScrollRevealSection`. */
export function ScrollRevealItem({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div className={cn(className)} variants={fadeUpVariants}>
            {children}
        </motion.div>
    );
}
