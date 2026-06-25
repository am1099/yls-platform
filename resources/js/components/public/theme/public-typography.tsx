import { Link } from '@inertiajs/react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type TypographyProps<T extends keyof HTMLElementTagNameMap> =
    ComponentPropsWithoutRef<T> & {
        children: ReactNode;
    };

export function PublicEyebrow({
    className,
    children,
    ...props
}: TypographyProps<'span'>) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-3 eyebrow text-public-accent',
                className,
            )}
            {...props}
        >
            <span className="h-px w-8 bg-current/45" aria-hidden />
            {children}
        </span>
    );
}

export function PublicHeading({
    className,
    children,
    ...props
}: TypographyProps<'h2'>) {
    return (
        <h2
            className={cn(
                'font-display text-display-sm leading-tight font-normal text-pretty text-current md:text-display-md',
                className,
            )}
            {...props}
        >
            {children}
        </h2>
    );
}

export function PublicText({
    className,
    children,
    ...props
}: TypographyProps<'p'>) {
    return (
        <p
            className={cn(
                'text-base leading-relaxed text-current md:text-lg',
                className,
            )}
            {...props}
        >
            {children}
        </p>
    );
}

export function PublicMutedText({
    className,
    children,
    ...props
}: TypographyProps<'p'>) {
    return (
        <p
            className={cn(
                'text-base leading-relaxed text-[var(--public-current-muted,var(--public-muted-foreground))] md:text-lg',
                className,
            )}
            {...props}
        >
            {children}
        </p>
    );
}

export function PublicLink({
    className,
    children,
    ...props
}: ComponentPropsWithoutRef<typeof Link> & { children: ReactNode }) {
    return (
        <Link
            className={cn(
                'font-medium text-current underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-public-ring',
                className,
            )}
            {...props}
        >
            {children}
        </Link>
    );
}
