import { router } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';
import type { AdminActionVariant } from '@/components/admin/admin-action-button';
import { AdminConfirmDialog } from '@/components/admin/admin-confirm-dialog';
import type { Button } from '@/components/ui/button';

type AdminConfirmButtonProps = ComponentProps<typeof Button> & {
    href: string;
    message: string;
    method?: 'delete' | 'post' | 'patch';
    action?: AdminActionVariant;
    children: ReactNode;
};

export function AdminConfirmButton({
    href,
    message,
    method = 'delete',
    action,
    className,
    children,
    disabled,
    ...props
}: AdminConfirmButtonProps) {
    function confirm(): void {
        router[method](href, {}, { preserveScroll: true });
    }

    return (
        <AdminConfirmDialog
            description={message}
            confirmLabel="Confirm"
            action={action}
            className={className}
            disabled={disabled}
            onConfirm={confirm}
            {...props}
        >
            {children}
        </AdminConfirmDialog>
    );
}
