import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { motionTokens, revealViewport } from '@/lib/motion';
import { cn } from '@/lib/utils';

type FadeInProps = {
    children: ReactNode;
    className?: string;
    delay?: number;
    /** Reveal on mount (default) or when scrolled into view. */
    trigger?: 'mount' | 'inView';
};

export function FadeIn({
    children,
    className,
    delay = 0,
    trigger = 'mount',
}: FadeInProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return <div className={className}>{children}</div>;
    }

    const reveal =
        trigger === 'inView'
            ? { whileInView: { opacity: 1, y: 0 }, viewport: revealViewport }
            : { animate: { opacity: 1, y: 0 } };

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            transition={{
                duration: motionTokens.duration.slow,
                delay,
                ease: motionTokens.ease.luxury,
            }}
            className={cn(className)}
            {...reveal}
        >
            {children}
        </motion.div>
    );
}
