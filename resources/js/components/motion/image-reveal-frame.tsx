import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import {
    clipRevealVariants,
    imageRevealVariants,
    revealViewport,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

type ImageRevealFrameProps = {
    src: string;
    alt: string;
    /** Tailwind aspect ratio class, e.g. `aspect-[4/5]`. */
    aspect?: string;
    className?: string;
    imgClassName?: string;
    /** Slow continuous zoom (ken-burns) once revealed. */
    kenBurns?: boolean;
    priority?: boolean;
    rounded?: string;
    children?: React.ReactNode;
};

/**
 * Editorial image frame: a curtain clip-reveal exposes the image while it
 * settles from a slight zoom. Degrades to a plain image under reduced-motion.
 */
export function ImageRevealFrame({
    src,
    alt,
    aspect = 'aspect-[4/5]',
    className,
    imgClassName,
    kenBurns = false,
    priority = false,
    rounded = 'rounded-2xl',
    children,
}: ImageRevealFrameProps) {
    const prefersReducedMotion = useReducedMotion();

    const image = (
        <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            {...(priority ? { fetchPriority: 'high' as const } : {})}
            className={cn(
                'size-full object-cover',
                kenBurns &&
                    !prefersReducedMotion &&
                    'motion-safe:animate-[hero-ken-burns_22s_ease-out_infinite_alternate]',
                imgClassName,
            )}
        />
    );

    if (prefersReducedMotion) {
        return (
            <div
                className={cn(
                    'relative overflow-hidden',
                    rounded,
                    aspect,
                    className,
                )}
            >
                {image}
                {children}
            </div>
        );
    }

    return (
        <motion.div
            className={cn(
                'relative overflow-hidden',
                rounded,
                aspect,
                className,
            )}
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            variants={clipRevealVariants}
        >
            <motion.div className="size-full" variants={imageRevealVariants}>
                {image}
            </motion.div>
            {children}
        </motion.div>
    );
}
