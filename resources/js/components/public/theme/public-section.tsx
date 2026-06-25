import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PublicSurface = 'page' | 'surface' | 'muted' | 'dark' | 'card' | 'image';

type PublicSectionProps = ComponentPropsWithoutRef<'section'> & {
    as?: 'section' | 'footer';
    surface?: PublicSurface;
    children: ReactNode;
};

const surfaceClasses: Record<PublicSurface, string> = {
    page: 'bg-public-page text-public-page-foreground [--public-current-muted:var(--public-muted-foreground)]',
    surface:
        'bg-public-surface text-public-surface-foreground [--public-current-muted:var(--public-muted-foreground)]',
    muted: 'bg-public-surface-muted text-public-surface-muted-foreground [--public-current-muted:var(--public-surface-muted-foreground)]',
    dark: 'bg-public-surface-dark text-public-surface-dark-foreground [--public-current-muted:var(--public-hero-muted-foreground)]',
    card: 'bg-public-card text-public-card-foreground [--public-current-muted:var(--public-muted-foreground)]',
    image: 'text-public-hero-foreground [--public-current-muted:var(--public-hero-muted-foreground)]',
};

export function PublicSection({
    as: Component = 'section',
    surface = 'surface',
    className,
    children,
    ...props
}: PublicSectionProps) {
    const sectionClassName = cn(surfaceClasses[surface], className);

    if (Component === 'footer') {
        return (
            <footer className={sectionClassName} {...props}>
                {children}
            </footer>
        );
    }

    return (
        <section className={sectionClassName} {...props}>
            {children}
        </section>
    );
}
