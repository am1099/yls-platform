import { ImageRevealFrame } from '@/components/motion/image-reveal-frame';
import { EditorialSectionIntro } from '@/components/public/editorial-section-intro';
import { PremiumCta } from '@/components/public/premium-cta';
import { cn } from '@/lib/utils';

type SplitImage = {
    src: string;
    alt: string;
};

type DestinationSplitSectionProps = {
    eyebrow?: string;
    heading: string;
    description?: string;
    body?: string[];
    primaryImage: SplitImage;
    /** Optional smaller inset image for an asymmetric, layered composition. */
    insetImage?: SplitImage;
    cta?: { label: string; href: string };
    /** Place the imagery on the start or end side (alternate down the page). */
    mediaSide?: 'start' | 'end';
    tone?: 'dark' | 'light';
    className?: string;
};

/**
 * Asymmetric editorial split: layered imagery on one side, copy on the other.
 * Alternate `mediaSide` down a page for rhythm.
 */
export function DestinationSplitSection({
    eyebrow,
    heading,
    description,
    body,
    primaryImage,
    insetImage,
    cta,
    mediaSide = 'end',
    tone = 'dark',
    className,
}: DestinationSplitSectionProps) {
    return (
        <div
            className={cn(
                'grid items-center gap-10 lg:grid-cols-2 lg:gap-16',
                className,
            )}
        >
            <div
                className={cn(
                    'flex flex-col gap-6',
                    mediaSide === 'start' ? 'lg:order-2' : 'lg:order-1',
                )}
            >
                <EditorialSectionIntro
                    eyebrow={eyebrow}
                    heading={heading}
                    description={description}
                    tone={tone}
                />
                {body && body.length > 0 && (
                    <div
                        className={cn(
                            'space-y-4 text-base leading-relaxed',
                            'text-[var(--public-current-muted,var(--public-muted-foreground))]',
                        )}
                    >
                        {body.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    </div>
                )}
                {cta && (
                    <div className="pt-2">
                        <PremiumCta
                            href={cta.href}
                            tone={tone === 'light' ? 'gold' : 'outline-dark'}
                        >
                            {cta.label}
                        </PremiumCta>
                    </div>
                )}
            </div>

            <div
                className={cn(
                    'relative',
                    mediaSide === 'start' ? 'lg:order-1' : 'lg:order-2',
                )}
            >
                <ImageRevealFrame
                    src={primaryImage.src}
                    alt={primaryImage.alt}
                    aspect="aspect-[4/5]"
                    kenBurns
                    className="shadow-[0_40px_80px_-40px_rgba(15,30,50,0.55)]"
                />
                {insetImage && (
                    <div className="absolute -bottom-8 hidden w-2/5 sm:block ltr:-start-8 rtl:-end-8">
                        <ImageRevealFrame
                            src={insetImage.src}
                            alt={insetImage.alt}
                            aspect="aspect-square"
                            rounded="rounded-xl"
                            className="border-4 border-background shadow-2xl"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
