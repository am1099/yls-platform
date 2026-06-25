import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type AdminFormSectionProps = {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
};

export function AdminFormSection({
    title,
    description,
    children,
    className,
}: AdminFormSectionProps) {
    return (
        <section
            className={cn(
                'rounded-2xl border border-border bg-card p-6 shadow-sm',
                className,
            )}
        >
            <div className="mb-6 space-y-1">
                <h2 className="font-display text-2xl font-medium">{title}</h2>
                {description && (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {children}
        </section>
    );
}
