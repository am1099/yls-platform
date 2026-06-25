import { CinematicTextReveal } from '@/components/motion/cinematic-text-reveal';
import { MaskedHeadingReveal } from '@/components/motion/masked-heading-reveal';
import { PremiumCta } from '@/components/public/premium-cta';
import { demoMedia } from '@/lib/demo-media';
import { cn } from '@/lib/utils';

type CtaBandProps = {
    eyebrow?: string;
    heading?: string;
    description?: string;
    ctaLabel?: string;
    ctaHref?: string;
    backgroundImageUrl?: string;
    className?: string;
};

/**
 * Cinematic full-bleed closing CTA — dark imagery, deep scrim, a masked serif
 * headline and a single confident gold action. The premium page close.
 */
export function CtaBand({
    eyebrow = 'Get started',
    heading = 'Ready to elevate your charter business?',
    description = 'Request a personalised demo and see how Yacht Leisure Services transforms your guest experience — from first impression to deposit.',
    ctaLabel = 'Request a demo',
    ctaHref = '/request-demo',
    backgroundImageUrl = demoMedia.scenes.sunset,
    className,
}: CtaBandProps) {
    return (
        <section
            className={cn(
                'surface-dark relative isolate overflow-hidden bg-yls-ink text-white',
                className,
            )}
        >
            <img
                src={backgroundImageUrl}
                alt=""
                loading="lazy"
                className="absolute inset-0 -z-10 size-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-yls-ink via-yls-ink/80 to-yls-ink/60" />

            <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 py-28 text-center sm:px-6 lg:px-8">
                <span className="inline-flex items-center gap-3 eyebrow text-yls-champagne">
                    <span
                        className="h-px w-8 bg-yls-champagne/50"
                        aria-hidden
                    />
                    {eyebrow}
                    <span
                        className="h-px w-8 bg-yls-champagne/50"
                        aria-hidden
                    />
                </span>
                <MaskedHeadingReveal
                    text={heading}
                    as="h2"
                    typography="display"
                    className="text-display-sm font-normal text-pretty md:text-display-lg"
                />
                <CinematicTextReveal
                    text={description}
                    className="max-w-xl text-base leading-relaxed text-white/75 md:text-lg"
                />
                <div className="pt-2">
                    <PremiumCta href={ctaHref} tone="gold">
                        {ctaLabel}
                    </PremiumCta>
                </div>
            </div>
        </section>
    );
}
