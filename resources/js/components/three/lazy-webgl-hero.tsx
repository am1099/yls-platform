import { lazy, Suspense, useEffect, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';

const HeroOrbScene = lazy(() => import('@/components/three/hero-orb-scene'));

type LazyWebglHeroProps = {
    className?: string;
};

function StaticFallback({ className }: LazyWebglHeroProps) {
    return (
        <div
            className={cn(
                'size-full bg-[radial-gradient(circle_at_50%_45%,rgba(212,175,55,0.35),transparent_60%),linear-gradient(to_bottom_right,rgba(15,118,110,0.35),transparent)]',
                className,
            )}
            aria-hidden
        />
    );
}

function supportsWebgl(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    try {
        const canvas = document.createElement('canvas');

        return Boolean(
            window.WebGLRenderingContext &&
            (canvas.getContext('webgl') ||
                canvas.getContext('experimental-webgl')),
        );
    } catch {
        return false;
    }
}

/**
 * Carefully isolated 3D hero accent.
 *
 * Renders the WebGL orb only when: not reduced-motion, on `md+` screens, and
 * WebGL is available. Otherwise shows a static gradient fallback. The Three.js
 * bundle is code-split and only loaded when actually used.
 */
export function LazyWebglHero({ className }: LazyWebglHeroProps) {
    const prefersReducedMotion = useReducedMotion();
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        const query = window.matchMedia('(min-width: 768px)');
        const update = () =>
            setEnabled(
                query.matches && !prefersReducedMotion && supportsWebgl(),
            );

        update();
        query.addEventListener('change', update);

        return () => query.removeEventListener('change', update);
    }, [prefersReducedMotion]);

    if (!enabled) {
        return <StaticFallback className={className} />;
    }

    return (
        <div className={cn('size-full', className)}>
            <Suspense fallback={<StaticFallback />}>
                <HeroOrbScene animate={!prefersReducedMotion} />
            </Suspense>
        </div>
    );
}
