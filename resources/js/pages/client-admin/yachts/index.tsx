import { Head, Link } from '@inertiajs/react';
import { Edit, Eye, ExternalLink, Plus, Ship, Trash2 } from 'lucide-react';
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
import { AdminSearchInput } from '@/components/admin/admin-search-input';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { EmptyState } from '@/components/admin/empty-state';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';

type Yacht = {
    id: number;
    slug: string;
    name: string;
    location_city: string;
    marina?: string | null;
    capacity: number;
    status: string;
    media_count: number;
    bookings_count: number;
    updated_at?: string | null;
};

type Props = {
    tenant: {
        name: string;
        slug: string;
        public_url: string;
    };
    yachts: {
        data: Yacht[];
        links: PaginationLink[];
        meta: PaginationMeta;
    };
    filters: {
        search?: string | null;
        status?: string | null;
    };
    statuses: string[];
};

function formatDate(value?: string | null): string {
    if (!value) {
        return 'Never';
    }

    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
        new Date(value),
    );
}

export default function ClientAdminYachtsIndex({
    tenant,
    yachts,
    filters,
    statuses,
}: Props) {
    const base = `/client/${tenant.slug}`;

    return (
        <>
            <Head title={`${tenant.name} — Yachts`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Yachts' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Fleet"
                    title="Yachts"
                    description="Manage fleet records, publishing status, media coverage, public previews, and operational readiness."
                    actions={
                        <Button asChild>
                            <Link href={`${base}/yachts/create`}>
                                <Plus className="me-2 size-4" aria-hidden />
                                Add yacht
                            </Link>
                        </Button>
                    }
                />

                <AdminFilterBar action={`${base}/yachts`}>
                    <AdminSearchInput
                        defaultValue={filters.search}
                        placeholder="Search yachts, marinas, locations..."
                    />
                    <select
                        name="status"
                        defaultValue={filters.status ?? 'all'}
                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm md:w-44"
                    >
                        <option value="all">All statuses</option>
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                    </select>
                </AdminFilterBar>

                {yachts.data.length === 0 ? (
                    <EmptyState
                        icon={Ship}
                        title="No yachts yet"
                        description="Add the first yacht in your fleet, then attach media and publish it when ready."
                        action={
                            <Button asChild>
                                <Link href={`${base}/yachts/create`}>
                                    Add your first yacht
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <AdminDataTable
                            columns={[
                                'Yacht',
                                'Status',
                                'Location',
                                'Capacity',
                                'Media',
                                'Bookings',
                                'Updated',
                                'Actions',
                            ]}
                        >
                            {yachts.data.map((yacht) => (
                                <AdminTableRow key={yacht.id}>
                                    <AdminTableCell>
                                        <div>
                                            <p className="font-medium">
                                                {yacht.name}
                                            </p>
                                            <p
                                                className="text-xs text-muted-foreground"
                                                dir="ltr"
                                            >
                                                {yacht.slug}
                                            </p>
                                        </div>
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <StatusBadge status={yacht.status} />
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <p>{yacht.marina ?? 'No marina'}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {yacht.location_city}
                                        </p>
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {yacht.capacity} guests
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {yacht.media_count}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {yacht.bookings_count}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {formatDate(yacht.updated_at)}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <AdminRowActions>
                                            <AdminActionButton
                                                action="view"
                                                href={`${base}/yachts/${yacht.id}`}
                                            >
                                                <Eye className="me-2 size-4" />
                                                View
                                            </AdminActionButton>
                                            <AdminActionButton
                                                action="edit"
                                                href={`${base}/yachts/${yacht.id}/edit`}
                                            >
                                                <Edit className="me-2 size-4" />
                                                Edit
                                            </AdminActionButton>
                                            {yacht.status === 'published' && (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <a
                                                        href={`${tenant.public_url}/yachts/${yacht.slug}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        <ExternalLink className="me-2 size-4" />
                                                        Preview
                                                    </a>
                                                </Button>
                                            )}
                                            <AdminConfirmButton
                                                href={`${base}/yachts/${yacht.id}`}
                                                message={`Archive or delete ${yacht.name}? If this yacht has bookings it will be archived instead of deleted.`}
                                                action="archive"
                                                variant="outline"
                                                size="sm"
                                            >
                                                <Trash2 className="me-2 size-4" />
                                                Archive
                                            </AdminConfirmButton>
                                        </AdminRowActions>
                                    </AdminTableCell>
                                </AdminTableRow>
                            ))}
                        </AdminDataTable>
                        <AdminPagination
                            meta={yachts.meta}
                            links={yachts.links}
                        />
                    </>
                )}
            </div>
        </>
    );
}
