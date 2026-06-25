import { motion } from 'framer-motion';
import { CinematicTextReveal } from '@/components/motion/cinematic-text-reveal';
import { MaskedHeadingReveal } from '@/components/motion/masked-heading-reveal';
import { PublicEyebrow } from '@/components/public/theme/public-typography';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { motionTokens, revealViewport } from '@/lib/motion';
import { cn } from '@/lib/utils';

type EditorialSectionIntroProps = {
    eyebrow?: string;
    heading: string;
    description?: string;
    align?: 'start' | 'center';
    /** `light` = force light text on dark bg. Omit to inherit section tokens. */
    tone?: 'dark' | 'light';
    size?: 'md' | 'lg';
    className?: string;
};

/**
 * Premium editorial section header: a hairline-ruled eyebrow, a masked
 * display-serif heading, and a refined lead line. The anchor of every section.
 */
export function EditorialSectionIntro({
    eyebrow,
    heading,
    description,
    align = 'start',
    tone,
    size = 'md',
    className,
}: EditorialSectionIntroProps) {
    const prefersReducedMotion = useReducedMotion();
    const isLight = tone === 'light';

    return (
        <div
            className={cn(
                'flex max-w-2xl flex-col gap-5',
                align === 'center' && 'mx-auto items-center text-center',
                className,
            )}
        >
            {eyebrow && (
                <motion.span
                    initial={
                        prefersReducedMotion ? undefined : { opacity: 0, y: 8 }
                    }
                    whileInView={
                        prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
                    }
                    viewport={revealViewport}
                    transition={{
                        duration: motionTokens.duration.normal,
                        ease: motionTokens.ease.softOut,
                    }}
                    className="contents"
                >
                    <PublicEyebrow
                        className={isLight ? 'text-public-primary' : undefined}
                    >
                        {eyebrow}
                    </PublicEyebrow>
                </motion.span>
            )}

            <MaskedHeadingReveal
                text={heading}
                as="h2"
                typography="display"
                className={cn(
                    'font-normal text-pretty',
                    size === 'lg'
                        ? 'text-display-md md:text-display-lg'
                        : 'text-display-sm md:text-display-md',
                    isLight ? 'text-current' : 'text-current',
                )}
            />

            {description && (
                <CinematicTextReveal
                    text={description}
                    className={cn(
                        'max-w-xl text-base leading-relaxed md:text-lg',
                        align === 'center' && 'mx-auto',
                        'text-[var(--public-current-muted,var(--public-muted-foreground))]',
                    )}
                />
            )}
        </div>
    );
}
