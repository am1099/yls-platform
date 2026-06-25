import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type AdminActionVariant =
    | 'view'
    | 'edit'
    | 'activate'
    | 'deactivate'
    | 'delete'
    | 'archive'
    | 'publish'
    | 'unpublish';

export const adminActionClasses: Record<AdminActionVariant, string> = {
    view: 'border-border bg-background text-foreground hover:bg-muted',
    edit: 'border-border bg-background text-foreground hover:bg-muted',
    activate:
        'border-emerald-600/25 bg-emerald-600/10 text-emerald-800 hover:bg-emerald-600/15 dark:text-emerald-300',
    publish:
        'border-emerald-600/25 bg-emerald-600/10 text-emerald-800 hover:bg-emerald-600/15 dark:text-emerald-300',
    deactivate:
        'border-amber-600/25 bg-amber-500/10 text-amber-800 hover:bg-amber-500/15 dark:text-amber-300',
    unpublish:
        'border-amber-600/25 bg-amber-500/10 text-amber-800 hover:bg-amber-500/15 dark:text-amber-300',
    archive:
        'border-amber-700/25 bg-amber-600/10 text-amber-900 hover:bg-amber-600/15 dark:text-amber-300',
    delete: 'border-rose-600/25 bg-rose-600/10 text-rose-800 hover:bg-rose-600/15 dark:text-rose-300',
};

type AdminActionButtonProps = ComponentProps<typeof Button> & {
    action: AdminActionVariant;
    href?: string;
    children: ReactNode;
};

export function AdminActionButton({
    action,
    href,
    className,
    children,
    ...props
}: AdminActionButtonProps) {
    const buttonClassName = cn(adminActionClasses[action], className);

    if (href) {
        return (
            <Button
                asChild
                variant="outline"
                size="sm"
                className={buttonClassName}
                {...props}
            >
                <Link href={href}>{children}</Link>
            </Button>
        );
    }

    return (
        <Button
            variant="outline"
            size="sm"
            className={buttonClassName}
            {...props}
        >
            {children}
        </Button>
    );
}
