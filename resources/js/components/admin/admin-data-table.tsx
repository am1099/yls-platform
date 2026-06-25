import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type AdminDataTableProps = {
    columns: string[];
    children: ReactNode;
    className?: string;
};

export function AdminDataTable({
    columns,
    children,
    className,
}: AdminDataTableProps) {
    return (
        <div
            className={cn(
                'overflow-hidden rounded-2xl border border-border bg-card shadow-sm',
                className,
            )}
        >
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-sm">
                    <thead className="bg-muted/50 text-xs tracking-[0.14em] text-muted-foreground uppercase">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column}
                                    scope="col"
                                    className="px-4 py-3 text-start font-medium"
                                >
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">{children}</tbody>
                </table>
            </div>
        </div>
    );
}

type AdminTableRowProps = {
    children: ReactNode;
};

export function AdminTableRow({ children }: AdminTableRowProps) {
    return <tr className="transition-colors hover:bg-muted/35">{children}</tr>;
}

type AdminTableCellProps = {
    children: ReactNode;
    className?: string;
};

export function AdminTableCell({ children, className }: AdminTableCellProps) {
    return <td className={cn('px-4 py-4 align-top', className)}>{children}</td>;
}
