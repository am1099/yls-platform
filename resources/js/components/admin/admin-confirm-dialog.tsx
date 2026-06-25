import { useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import type { AdminActionVariant } from '@/components/admin/admin-action-button';
import { adminActionClasses } from '@/components/admin/admin-action-button';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

type AdminConfirmDialogProps = Omit<
    ComponentProps<typeof Button>,
    'onClick'
> & {
    title?: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    action?: AdminActionVariant;
    onConfirm: () => void;
    children: ReactNode;
};

export function AdminConfirmDialog({
    title = 'Confirm action',
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    action,
    variant,
    size,
    className,
    disabled,
    onConfirm,
    children,
    ...props
}: AdminConfirmDialogProps) {
    const [open, setOpen] = useState(false);

    function confirm(): void {
        onConfirm();
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant={variant}
                    size={size}
                    disabled={disabled}
                    className={cn(
                        action && adminActionClasses[action],
                        className,
                    )}
                    {...props}
                >
                    {children}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            {cancelLabel}
                        </Button>
                    </DialogClose>
                    <Button type="button" onClick={confirm}>
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
