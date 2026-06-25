import type { CinematicGalleryProps } from '@/components/motion/cinematic-gallery-types';
import { cn } from '@/lib/utils';

/**
 * Static, accessible fallback for the cinematic scroll gallery — used on
 * mobile, low-power, reduced-motion, and as the lazy-load placeholder.
 */
export function CinematicGalleryStatic({
    items,
    className,
}: CinematicGalleryProps) {
    return (
        <div
            className={cn(
                'flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden',
                className,
            )}
        >
            {items.map((item) => (
                <figure
                    key={item.id}
                    className="relative aspect-[3/4] w-[78%] shrink-0 snap-center overflow-hidden rounded-2xl bg-yls-navy sm:w-[46%] lg:w-[30%]"
                >
                    {item.imageUrl ? (
                        <img
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                            className="size-full object-cover"
                        />
                    ) : (
                        <div className="size-full bg-gradient-to-br from-yls-navy via-yls-teal/40 to-yls-gold/25" />
                    )}
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-yls-navy/85 to-transparent p-5 text-white">
                        <p className="font-display text-lg">{item.title}</p>
                        {item.caption && (
                            <p className="text-xs text-white/70">
                                {item.caption}
                            </p>
                        )}
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}
