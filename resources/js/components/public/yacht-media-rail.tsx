import { cn } from '@/lib/utils';

type MediaItem = {
    id: string | number;
    url?: string;
    alt?: string;
};

type YachtMediaRailProps = {
    items: MediaItem[];
    className?: string;
};

/**
 * Horizontal, swipeable media rail for yacht galleries. Snap scrolling on
 * mobile; no horizontal page scroll leakage.
 */
export function YachtMediaRail({ items, className }: YachtMediaRailProps) {
    if (items.length === 0) {
        return null;
    }

    return (
        <div
            className={cn(
                'flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden',
                className,
            )}
        >
            {items.map((item) => (
                <figure
                    key={item.id}
                    className="relative aspect-[4/3] w-[78%] shrink-0 snap-center overflow-hidden rounded-2xl bg-secondary sm:w-[48%] lg:w-[32%]"
                >
                    {item.url ? (
                        <img
                            src={item.url}
                            alt={item.alt ?? ''}
                            loading="lazy"
                            className="size-full object-cover"
                        />
                    ) : (
                        <div className="size-full bg-gradient-to-br from-yls-sand via-secondary to-yls-teal/15" />
                    )}
                </figure>
            ))}
        </div>
    );
}
