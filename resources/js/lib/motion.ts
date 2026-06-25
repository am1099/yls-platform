import type { Variants } from 'framer-motion';

type Bezier = [number, number, number, number];

/**
 * Shared luxury motion language tokens.
 * Use these instead of ad-hoc durations/easings so motion stays consistent
 * and premium across the public site and admin.
 */
export const motionTokens = {
    duration: {
        fast: 0.25,
        normal: 0.45,
        slow: 0.8,
        cinematic: 1.2,
    },
    ease: {
        luxury: [0.22, 1, 0.36, 1] as Bezier,
        slowInOut: [0.77, 0, 0.175, 1] as Bezier,
        softOut: [0.16, 1, 0.3, 1] as Bezier,
    },
    stagger: {
        tight: 0.04,
        normal: 0.08,
        slow: 0.14,
    },
} as const;

/** Default viewport config for scroll-triggered reveals. */
export const revealViewport = {
    once: true,
    margin: '0px 0px -12% 0px',
} as const;

export const fadeUpVariants: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: motionTokens.duration.slow,
            ease: motionTokens.ease.luxury,
        },
    },
};

export const fadeVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            duration: motionTokens.duration.normal,
            ease: motionTokens.ease.softOut,
        },
    },
};

export function staggerContainer(
    stagger: number = motionTokens.stagger.normal,
    delayChildren = 0,
): Variants {
    return {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: stagger,
                delayChildren,
            },
        },
    };
}

/** Inner element of a masked text reveal (parent must clip overflow). */
export const maskLineVariants: Variants = {
    hidden: { y: '110%' },
    visible: {
        y: '0%',
        transition: {
            duration: motionTokens.duration.slow,
            ease: motionTokens.ease.luxury,
        },
    },
};

/** Soft cinematic reveal: rise + fade + subtle de-blur. */
export const blurUpVariants: Variants = {
    hidden: { opacity: 0, y: 26, filter: 'blur(8px)' },
    visible: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: {
            duration: motionTokens.duration.cinematic,
            ease: motionTokens.ease.luxury,
        },
    },
};

/** Image clip-reveal: scales down from a slight zoom as it enters. */
export const imageRevealVariants: Variants = {
    hidden: { scale: 1.12, opacity: 0 },
    visible: {
        scale: 1,
        opacity: 1,
        transition: {
            duration: motionTokens.duration.cinematic,
            ease: motionTokens.ease.luxury,
        },
    },
};

/** Curtain/clip wrapper that wipes upward to expose its child. */
export const clipRevealVariants: Variants = {
    hidden: { clipPath: 'inset(100% 0 0 0)' },
    visible: {
        clipPath: 'inset(0% 0 0 0)',
        transition: {
            duration: motionTokens.duration.cinematic,
            ease: motionTokens.ease.slowInOut,
        },
    },
};
