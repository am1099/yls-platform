import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

export type PaginationMeta = {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number | null;
    to?: number | null;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type AdminPaginationProps = {
    meta: PaginationMeta;
    links: PaginationLink[];
};

export function AdminPagination({ meta, links }: AdminPaginationProps) {
    if (meta.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
                Showing {meta.from ?? 0}-{meta.to ?? 0} of {meta.total}
            </p>
            <div className="flex flex-wrap gap-2">
                {links.map((link, index) => (
                    <Button
                        key={`${link.label}-${index}`}
                        asChild={link.url !== null}
                        variant={link.active ? 'default' : 'outline'}
                        size="sm"
                        disabled={link.url === null}
                    >
                        {link.url ? (
                            <Link
                                href={link.url}
                                preserveScroll
                                preserveState
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        ) : (
                            <span
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        )}
                    </Button>
                ))}
            </div>
        </div>
    );
}
