import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { motionTokens, revealViewport, staggerContainer } from '@/lib/motion';
import { cn } from '@/lib/utils';

type CinematicTextRevealProps = {
    text: string;
    className?: string;
    delay?: number;
};

const wordVariants = {
    hidden: { opacity: 0, y: 14, filter: 'blur(6px)' },
    visible: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: {
            duration: motionTokens.duration.slow,
            ease: motionTokens.ease.softOut,
        },
    },
};

/**
 * Body/lead copy that resolves word-by-word with a soft blur, for a
 * cinematic editorial feel. Plain text under reduced-motion.
 */
export function CinematicTextReveal({
    text,
    className,
    delay = 0,
}: CinematicTextRevealProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return <p className={className}>{text}</p>;
    }

    return (
        <motion.p
            className={cn(className)}
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            variants={staggerContainer(motionTokens.stagger.tight, delay)}
        >
            {text.split(' ').map((word, index) => (
                <motion.span
                    key={`${word}-${index}`}
                    className="inline-block"
                    variants={wordVariants}
                >
                    {word}
                    {'\u00A0'}
                </motion.span>
            ))}
        </motion.p>
    );
}
