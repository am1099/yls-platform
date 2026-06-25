import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type CrudPageHeaderProps = {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
    className?: string;
};

/** Consistent admin page header with title, description, and action slot. */
export function CrudPageHeader({
    eyebrow,
    title,
    description,
    actions,
    className,
}: CrudPageHeaderProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between',
                className,
            )}
        >
            <div className="space-y-1.5">
                {eyebrow && (
                    <p className="text-xs font-semibold tracking-[0.2em] text-yls-teal uppercase">
                        {eyebrow}
                    </p>
                )}
                <h1 className="font-display text-2xl font-light sm:text-3xl">
                    {title}
                </h1>
                {description && (
                    <p className="max-w-2xl text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex shrink-0 items-center gap-2">
                    {actions}
                </div>
            )}
        </div>
    );
}
