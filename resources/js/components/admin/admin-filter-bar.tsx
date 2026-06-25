import { router } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type AdminFilterBarProps = {
    action: string;
    children: ReactNode;
    className?: string;
};

export function AdminFilterBar({
    action,
    children,
    className,
}: AdminFilterBarProps) {
    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const params = Object.fromEntries(
            [...formData.entries()].filter(([, value]) => value !== ''),
        );

        router.get(action, params, {
            preserveScroll: true,
            preserveState: true,
        });
    }

    return (
        <form
            action={action}
            method="get"
            onSubmit={submit}
            className={cn(
                'flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm md:flex-row md:items-center',
                className,
            )}
        >
            {children}
            <div className="flex gap-2 md:ms-auto">
                <Button type="submit" size="sm">
                    Apply
                </Button>
                <Button asChild variant="outline" size="sm">
                    <a href={action}>Reset</a>
                </Button>
            </div>
        </form>
    );
}
