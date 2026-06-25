import { Link } from '@inertiajs/react';
import { ArrowUpRight, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

type LuxuryYachtCardProps = {
    name: string;
    slug: string;
    location?: string | null;
    capacity?: number | null;
    length?: string | null;
    priceFrom?: string | null;
    imageUrl?: string | null;
    className?: string;
};

/**
 * Editorial yacht card — image-led with a slow zoom, an ink scrim, a serif
 * name and a champagne hover accent. Reads like a charter brochure tile.
 */
export function LuxuryYachtCard({
    name,
    slug,
    location,
    capacity,
    length,
    priceFrom,
    imageUrl,
    className,
}: LuxuryYachtCardProps) {
    return (
        <Link
            href={`/yachts/${slug}`}
            className={cn(
                'group relative block overflow-hidden rounded-2xl bg-public-surface-dark text-public-surface-dark-foreground',
                className,
            )}
        >
            <div className="relative aspect-[4/5] overflow-hidden">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={name}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-[1400ms] ease-luxury group-hover:scale-110"
                    />
                ) : (
                    <div className="size-full bg-gradient-to-br from-public-surface-dark via-public-secondary/45 to-public-primary/35" />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[var(--public-image-overlay-from)] via-[var(--public-image-overlay-via)] to-[var(--public-image-overlay-to)]" />

                {priceFrom && (
                    <div className="absolute end-4 top-4 rounded-full bg-public-surface-dark/70 px-3 py-1 text-xs font-medium text-public-surface-dark-foreground backdrop-blur-md">
                        From {priceFrom}
                    </div>
                )}

                <div className="absolute inset-x-0 bottom-0 p-6 text-public-hero-foreground">
                    {location && (
                        <p className="mb-1.5 eyebrow text-public-primary">
                            {location}
                        </p>
                    )}
                    <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                            <h3 className="truncate font-display text-2xl leading-tight font-normal">
                                {name}
                            </h3>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-public-hero-muted-foreground">
                                {capacity && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Users
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                        {capacity} guests
                                    </span>
                                )}
                                {length && <span>{length}</span>}
                            </div>
                        </div>
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-public-hero-foreground/30 bg-public-surface-dark/35 backdrop-blur transition-all duration-300 group-hover:border-public-primary group-hover:bg-public-primary group-hover:text-public-primary-foreground">
                            <ArrowUpRight
                                className="size-4 transition-transform duration-300 group-hover:rotate-45 rtl:rotate-90"
                                aria-hidden
                            />
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
