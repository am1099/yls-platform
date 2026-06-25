import { Head, Link } from '@inertiajs/react';
import { Clock3, Plus } from 'lucide-react';
import { AdminActionButton } from '@/components/admin/admin-action-button';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminConfirmButton } from '@/components/admin/admin-confirm-button';
import {
    AdminDataTable,
    AdminTableCell,
    AdminTableRow,
} from '@/components/admin/admin-data-table';
import { AdminFilterBar } from '@/components/admin/admin-filter-bar';
import { AdminPagination } from '@/components/admin/admin-pagination';
import type {
    PaginationLink,
    PaginationMeta,
} from '@/components/admin/admin-pagination';
import { AdminRowActions } from '@/components/admin/admin-row-actions';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { EmptyState } from '@/components/admin/empty-state';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';

type AvailabilityBlock = {
    id: number;
    yacht_name?: string | null;
    starts_at: string;
    ends_at: string;
    type: string;
    reason?: string | null;
    notes?: string | null;
};

type Props = {
    tenant: { name: string; slug: string };
    blocks: {
        data: AvailabilityBlock[];
        links: PaginationLink[];
        meta: PaginationMeta;
    };
    filters: {
        yacht_id?: string | null;
        type?: string | null;
    };
    yachts: Array<{ id: number; name: string }>;
    types: string[];
};

function formatDateTime(value: string): string {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

function label(value: string): string {
    return value.replaceAll('_', ' ');
}

export default function ClientAdminAvailabilityIndex({
    tenant,
    blocks,
    filters,
    yachts,
    types,
}: Props) {
    const base = `/client/${tenant.slug}`;

    return (
        <>
            <Head title={`${tenant.name} — Availability`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Availability' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Commercial"
                    title="Availability"
                    description="Block maintenance, unavailable periods, and private bookings before the full booking flow arrives."
                    actions={
                        <Button asChild>
                            <Link href={`${base}/availability/create`}>
                                <Plus className="me-2 size-4" aria-hidden />
                                New block
                            </Link>
                        </Button>
                    }
                />

                <AdminFilterBar action={`${base}/availability`}>
                    <select
                        name="yacht_id"
                        defaultValue={filters.yacht_id ?? 'all'}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="all">All yachts</option>
                        {yachts.map((yacht) => (
                            <option key={yacht.id} value={yacht.id}>
                                {yacht.name}
                            </option>
                        ))}
                    </select>
                    <select
                        name="type"
                        defaultValue={filters.type ?? 'all'}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="all">All block types</option>
                        {types.map((type) => (
                            <option key={type} value={type}>
                                {label(type)}
                            </option>
                        ))}
                    </select>
                </AdminFilterBar>

                {blocks.data.length === 0 ? (
                    <EmptyState
                        icon={Clock3}
                        title="No availability blocks"
                        description="Create blocks for maintenance, owner use, or private bookings."
                        action={
                            <Button asChild>
                                <Link href={`${base}/availability/create`}>
                                    Add first block
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <AdminDataTable
                            columns={[
                                'Yacht',
                                'Start',
                                'End',
                                'Type',
                                'Notes',
                                'Actions',
                            ]}
                        >
                            {blocks.data.map((block) => (
                                <AdminTableRow key={block.id}>
                                    <AdminTableCell>
                                        <p className="font-medium">
                                            {block.yacht_name ?? 'Yacht'}
                                        </p>
                                        {block.reason && (
                                            <p className="text-xs text-muted-foreground">
                                                {block.reason}
                                            </p>
                                        )}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {formatDateTime(block.starts_at)}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {formatDateTime(block.ends_at)}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <StatusBadge
                                            status={block.type}
                                            label={label(block.type)}
                                        />
                                    </AdminTableCell>
                                    <AdminTableCell className="max-w-sm">
                                        <p className="line-clamp-2 text-muted-foreground">
                                            {block.notes ?? 'No notes'}
                                        </p>
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <AdminRowActions>
                                            <AdminActionButton
                                                action="edit"
                                                href={`${base}/availability/${block.id}/edit`}
                                            >
                                                Edit
                                            </AdminActionButton>
                                            <AdminConfirmButton
                                                href={`${base}/availability/${block.id}`}
                                                message="Delete this availability block?"
                                                action="delete"
                                                variant="outline"
                                                size="sm"
                                            >
                                                Delete
                                            </AdminConfirmButton>
                                        </AdminRowActions>
                                    </AdminTableCell>
                                </AdminTableRow>
                            ))}
                        </AdminDataTable>
                        <AdminPagination
                            meta={blocks.meta}
                            links={blocks.links}
                        />
                    </>
                )}
            </div>
        </>
    );
}
