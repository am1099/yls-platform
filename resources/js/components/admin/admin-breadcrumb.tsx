import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';
import { cn } from '@/lib/utils';

export type AdminBreadcrumbItem = {
    label: string;
    href?: string;
};

type AdminBreadcrumbProps = {
    items: AdminBreadcrumbItem[];
    className?: string;
};

/**
 * Tenant-aware breadcrumb trail for admin screens. Pass already-scoped hrefs
 * (e.g. `/client/{slug}/yachts`). The last item renders as the current page.
 */
export function AdminBreadcrumb({ items, className }: AdminBreadcrumbProps) {
    return (
        <nav
            aria-label="Breadcrumb"
            className={cn(
                'flex items-center gap-1.5 text-sm text-muted-foreground',
                className,
            )}
        >
            {items.map((item, index) => {
                const isLast = index === items.length - 1;

                return (
                    <Fragment key={`${item.label}-${index}`}>
                        {item.href && !isLast ? (
                            <Link
                                href={item.href}
                                className="transition-colors hover:text-foreground"
                            >
                                {item.label}
                            </Link>
                        ) : (
                            <span
                                className={cn(
                                    isLast && 'font-medium text-foreground',
                                )}
                                aria-current={isLast ? 'page' : undefined}
                            >
                                {item.label}
                            </span>
                        )}
                        {!isLast && (
                            <ChevronRight
                                className="size-3.5 rtl:rotate-180"
                                aria-hidden
                            />
                        )}
                    </Fragment>
                );
            })}
        </nav>
    );
}
