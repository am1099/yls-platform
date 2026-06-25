import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type AdminRowActionsProps = {
    children: ReactNode;
    className?: string;
};

export function AdminRowActions({ children, className }: AdminRowActionsProps) {
    return (
        <div className={cn('flex flex-wrap items-center gap-2', className)}>
            {children}
        </div>
    );
}
