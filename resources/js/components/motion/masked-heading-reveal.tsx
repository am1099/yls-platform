import { motion } from 'framer-motion';
import { createElement } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import {
    maskLineVariants,
    motionTokens,
    revealViewport,
    staggerContainer,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';

type MaskedHeadingRevealProps = {
    text: string;
    as?: HeadingTag;
    className?: string;
    typography?: 'display' | 'sans';
    trigger?: 'inView' | 'mount';
    delay?: number;
};

export function MaskedHeadingReveal({
    text,
    as: Tag = 'h2',
    className,
    typography = 'display',
    trigger = 'inView',
    delay = 0,
}: MaskedHeadingRevealProps) {
    const prefersReducedMotion = useReducedMotion();
    const words = text.split(' ');
    const fontClass = typography === 'display' ? 'font-display' : 'font-sans';

    if (prefersReducedMotion) {
        return createElement(
            Tag,
            { className: cn(fontClass, className) },
            text,
        );
    }

    const animationProps =
        trigger === 'inView'
            ? { whileInView: 'visible' as const, viewport: revealViewport }
            : { animate: 'visible' as const };

    return createElement(
        Tag,
        { className: cn(fontClass, className) },
        <motion.span
            className="inline"
            initial="hidden"
            variants={staggerContainer(motionTokens.stagger.normal, delay)}
            {...animationProps}
        >
            {words.map((word, index) => (
                <span
                    key={`${word}-${index}`}
                    className="relative inline-block overflow-hidden align-bottom"
                >
                    <motion.span
                        className="inline-block"
                        variants={maskLineVariants}
                    >
                        {word}
                    </motion.span>
                    {index < words.length - 1 ? '\u00A0' : ''}
                </span>
            ))}
        </motion.span>,
    );
}
