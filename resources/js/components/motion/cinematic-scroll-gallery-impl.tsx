import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';
import type { CinematicGalleryProps } from '@/components/motion/cinematic-gallery-types';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP/ScrollTrigger pinned horizontal gallery — a cinematic, scrubbed scroll
 * scene for the public landing page only. Lazy-loaded; never used in admin or
 * booking flows. This is the heavy implementation behind `CinematicScrollGallery`.
 */
export default function CinematicScrollGalleryImpl({
    items,
    className,
}: CinematicGalleryProps) {
    const sectionRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const section = sectionRef.current;
        const track = trackRef.current;

        if (!section || !track) {
            return;
        }

        const ctx = gsap.context(() => {
            const getDistance = () =>
                Math.max(track.scrollWidth - window.innerWidth, 0);

            gsap.to(track, {
                x: () => -getDistance(),
                ease: 'none',
                scrollTrigger: {
                    trigger: section,
                    start: 'top top',
                    end: () => `+=${getDistance()}`,
                    scrub: 1,
                    pin: true,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                },
            });
        }, section);

        return () => ctx.revert();
    }, [items.length]);

    return (
        <div ref={sectionRef} className={cn('overflow-hidden', className)}>
            <div
                ref={trackRef}
                className="flex gap-6 px-[6vw] will-change-transform"
            >
                {items.map((item, index) => (
                    <figure
                        key={item.id}
                        className="relative aspect-[3/4] w-[60vw] shrink-0 overflow-hidden rounded-[1.5rem] bg-yls-navy md:w-[34vw] lg:w-[26vw]"
                    >
                        {item.imageUrl ? (
                            <img
                                src={item.imageUrl}
                                alt={item.title}
                                className="size-full object-cover"
                            />
                        ) : (
                            <div className="size-full bg-gradient-to-br from-yls-navy via-yls-teal/40 to-yls-gold/25" />
                        )}
                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-yls-navy/85 to-transparent p-6 text-white">
                            <span className="text-xs tracking-[0.2em] text-yls-gold uppercase">
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            <p className="font-display text-2xl">
                                {item.title}
                            </p>
                            {item.caption && (
                                <p className="text-sm text-white/70">
                                    {item.caption}
                                </p>
                            )}
                        </figcaption>
                    </figure>
                ))}
            </div>
        </div>
    );
}
