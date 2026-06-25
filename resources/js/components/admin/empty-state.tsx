import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
    icon?: LucideIcon;
    title: string;
    description?: string;
    /** Single primary CTA, per UI rules. */
    action?: ReactNode;
    className?: string;
};

/** Calm empty state with a single clear call-to-action. */
export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border/80 bg-secondary/20 px-6 py-16 text-center',
                className,
            )}
        >
            {Icon && (
                <span className="flex size-12 items-center justify-center rounded-full bg-yls-teal/10 text-yls-teal">
                    <Icon className="size-6" aria-hidden />
                </span>
            )}
            <div className="space-y-1.5">
                <h3 className="font-display text-xl font-medium">{title}</h3>
                {description && (
                    <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {action}
        </div>
    );
}
