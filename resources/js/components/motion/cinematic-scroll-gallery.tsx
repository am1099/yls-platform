import { lazy, Suspense, useEffect, useState } from 'react';
import { CinematicGalleryStatic } from '@/components/motion/cinematic-gallery-static';
import type { CinematicGalleryProps } from '@/components/motion/cinematic-gallery-types';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const CinematicScrollGalleryImpl = lazy(
    () => import('@/components/motion/cinematic-scroll-gallery-impl'),
);

/**
 * Public-only cinematic gallery.
 *
 * - Reduced-motion or below `lg`: renders the static, swipeable fallback.
 * - Desktop + motion allowed: lazy-loads the GSAP/ScrollTrigger pinned scene.
 *
 * GSAP is never bundled for users who get the static experience.
 */
export function CinematicScrollGallery(props: CinematicGalleryProps) {
    const prefersReducedMotion = useReducedMotion();
    const [enableCinematic, setEnableCinematic] = useState(false);

    useEffect(() => {
        const query = window.matchMedia('(min-width: 1024px)');
        const update = () =>
            setEnableCinematic(query.matches && !prefersReducedMotion);

        update();
        query.addEventListener('change', update);

        return () => query.removeEventListener('change', update);
    }, [prefersReducedMotion]);

    if (!enableCinematic) {
        return <CinematicGalleryStatic {...props} />;
    }

    return (
        <Suspense fallback={<CinematicGalleryStatic {...props} />}>
            <CinematicScrollGalleryImpl {...props} />
        </Suspense>
    );
}
