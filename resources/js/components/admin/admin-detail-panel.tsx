import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type AdminDetailPanelProps = {
    title?: string;
    children: ReactNode;
    className?: string;
};

export function AdminDetailPanel({
    title,
    children,
    className,
}: AdminDetailPanelProps) {
    return (
        <section
            className={cn(
                'rounded-2xl border border-border bg-card p-6 shadow-sm',
                className,
            )}
        >
            {title && <h2 className="mb-5 font-display text-2xl">{title}</h2>}
            {children}
        </section>
    );
}
