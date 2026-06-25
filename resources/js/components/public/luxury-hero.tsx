import { motion } from 'framer-motion';
import type { ComponentProps } from 'react';
import { CinematicTextReveal } from '@/components/motion/cinematic-text-reveal';
import { MaskedHeadingReveal } from '@/components/motion/masked-heading-reveal';
import { PremiumCta } from '@/components/public/premium-cta';
import { PublicSection } from '@/components/public/theme/public-section';
import { PublicEyebrow } from '@/components/public/theme/public-typography';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { motionTokens } from '@/lib/motion';
import { cn } from '@/lib/utils';

type CtaConfig = {
    label: string;
    href: ComponentProps<typeof PremiumCta>['href'];
};

type HeroMeta = {
    label: string;
    value: string;
};

type LuxuryHeroProps = {
    eyebrow?: string;
    title: string;
    subtitle?: string;
    primaryCta?: CtaConfig;
    secondaryCta?: CtaConfig;
    backgroundImageUrl: string;
    /** Optional editorial meta strip along the bottom (e.g. location · fleet). */
    meta?: HeroMeta[];
    /** `tall` = full-height cinematic; `compact` = shorter inner-page hero. */
    height?: 'tall' | 'compact';
    align?: 'start' | 'center';
    className?: string;
};

/**
 * Cinematic full-bleed hero. Layered scrim for legibility + atmosphere,
 * masked editorial heading, soft-reveal lead, confident CTAs, and a quiet
 * scroll cue. Mobile-first and reduced-motion safe.
 */
export function LuxuryHero({
    eyebrow,
    title,
    subtitle,
    primaryCta,
    secondaryCta,
    backgroundImageUrl,
    meta,
    height = 'tall',
    align = 'start',
    className,
}: LuxuryHeroProps) {
    const prefersReducedMotion = useReducedMotion();
    const centered = align === 'center';

    return (
        <PublicSection
            surface="image"
            className={cn(
                'relative isolate overflow-hidden bg-public-hero-background text-public-hero-foreground',
                height === 'tall'
                    ? 'min-h-[92svh]'
                    : 'min-h-[58svh] md:min-h-[64svh]',
                className,
            )}
        >
            <img
                src={backgroundImageUrl}
                alt=""
                fetchPriority="high"
                decoding="async"
                className={cn(
                    'absolute inset-0 -z-10 size-full object-cover object-center',
                    !prefersReducedMotion &&
                        'motion-safe:animate-[hero-ken-burns_26s_ease-out_infinite_alternate]',
                )}
            />
            {/* Cinematic scrim: deep ink anchor at the base, airy at the top */}
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--public-image-overlay-from)] via-[var(--public-image-overlay-via)] to-[var(--public-image-overlay-to)]" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[var(--public-image-overlay-from)] via-transparent to-transparent" />

            <div
                className={cn(
                    'relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-6 lg:px-8',
                    height === 'tall'
                        ? 'min-h-[92svh] pt-28 pb-16 md:pb-20'
                        : 'min-h-[58svh] py-24 md:min-h-[64svh]',
                    centered
                        ? 'items-center justify-center text-center'
                        : 'justify-end',
                )}
            >
                <div
                    className={cn(
                        'flex flex-col gap-6',
                        centered ? 'max-w-3xl items-center' : 'max-w-3xl',
                    )}
                >
                    {eyebrow && (
                        <motion.div
                            initial={
                                prefersReducedMotion
                                    ? undefined
                                    : { opacity: 0, y: 10 }
                            }
                            animate={
                                prefersReducedMotion
                                    ? undefined
                                    : { opacity: 1, y: 0 }
                            }
                            transition={{
                                duration: motionTokens.duration.slow,
                                ease: motionTokens.ease.softOut,
                                delay: 0.1,
                            }}
                            className={cn(centered && 'flex justify-center')}
                        >
                            <PublicEyebrow className="text-public-primary">
                                {eyebrow}
                            </PublicEyebrow>
                        </motion.div>
                    )}

                    <MaskedHeadingReveal
                        text={title}
                        as="h1"
                        trigger="mount"
                        typography="display"
                        className="text-display-md leading-[1.0] font-normal text-pretty sm:text-display-lg lg:text-display-xl"
                    />

                    {subtitle && (
                        <CinematicTextReveal
                            text={subtitle}
                            className={cn(
                                'max-w-xl text-base leading-relaxed text-public-hero-muted-foreground md:text-lg',
                                centered && 'mx-auto',
                            )}
                        />
                    )}

                    {(primaryCta || secondaryCta) && (
                        <motion.div
                            initial={
                                prefersReducedMotion
                                    ? undefined
                                    : { opacity: 0, y: 14 }
                            }
                            animate={
                                prefersReducedMotion
                                    ? undefined
                                    : { opacity: 1, y: 0 }
                            }
                            transition={{
                                duration: motionTokens.duration.slow,
                                ease: motionTokens.ease.luxury,
                                delay: 0.5,
                            }}
                            className={cn(
                                'flex flex-col gap-3 pt-2 sm:flex-row',
                                centered && 'justify-center',
                            )}
                        >
                            {primaryCta && (
                                <PremiumCta href={primaryCta.href} tone="gold">
                                    {primaryCta.label}
                                </PremiumCta>
                            )}
                            {secondaryCta && (
                                <PremiumCta
                                    href={secondaryCta.href}
                                    tone="outline-light"
                                    withArrow={false}
                                >
                                    {secondaryCta.label}
                                </PremiumCta>
                            )}
                        </motion.div>
                    )}
                </div>

                {meta && meta.length > 0 && !centered && (
                    <motion.dl
                        initial={
                            prefersReducedMotion ? undefined : { opacity: 0 }
                        }
                        animate={
                            prefersReducedMotion ? undefined : { opacity: 1 }
                        }
                        transition={{
                            duration: motionTokens.duration.slow,
                            delay: 0.8,
                        }}
                        className="mt-12 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-6 border-t border-current/20 pt-8 sm:grid-cols-4"
                    >
                        {meta.map((item) => (
                            <div
                                key={item.label}
                                className="flex flex-col gap-1"
                            >
                                <dd className="font-display text-2xl font-normal text-current md:text-3xl">
                                    {item.value}
                                </dd>
                                <dt className="text-xs tracking-[0.18em] text-public-hero-muted-foreground uppercase">
                                    {item.label}
                                </dt>
                            </div>
                        ))}
                    </motion.dl>
                )}
            </div>
        </PublicSection>
    );
}
