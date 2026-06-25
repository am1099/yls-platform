import { Head, Link } from '@inertiajs/react';
import { Edit, Plus, Power, Ticket, Trash2 } from 'lucide-react';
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

type Tariff = {
    id: number;
    yacht_name?: string | null;
    name: Record<string, string>;
    description?: Record<string, string> | null;
    price: string;
    currency: string;
    duration_hours?: number | null;
    included_services: string[];
    status: string;
    updated_at?: string | null;
};

type YachtOption = {
    id: number;
    name: string;
};

type Props = {
    tenant: { name: string; slug: string };
    tariffs: {
        data: Tariff[];
        links: PaginationLink[];
        meta: PaginationMeta;
    };
    filters: {
        search?: string | null;
        status?: string | null;
        yacht_id?: string | null;
    };
    yachts: YachtOption[];
};

function formatDate(value?: string | null): string {
    if (!value) {
        return 'Never';
    }

    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
        new Date(value),
    );
}

export default function ClientAdminTariffsIndex({
    tenant,
    tariffs,
    filters,
    yachts,
}: Props) {
    const base = `/client/${tenant.slug}`;

    return (
        <>
            <Head title={`${tenant.name} — Tariffs`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Tariffs' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Commercial"
                    title="Tariffs & packages"
                    description="Create tenant-wide packages or yacht-specific pricing before the booking flow arrives."
                    actions={
                        <Button asChild>
                            <Link href={`${base}/tariffs/create`}>
                                <Plus className="me-2 size-4" aria-hidden />
                                New tariff
                            </Link>
                        </Button>
                    }
                />

                <AdminFilterBar action={`${base}/tariffs`}>
                    <AdminSearchInput
                        defaultValue={filters.search}
                        placeholder="Search tariffs and descriptions..."
                    />
                    <select
                        name="status"
                        defaultValue={filters.status ?? 'all'}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="all">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                    <select
                        name="yacht_id"
                        defaultValue={filters.yacht_id ?? 'all'}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="all">All yachts</option>
                        <option value="">Tenant-wide</option>
                        {yachts.map((yacht) => (
                            <option key={yacht.id} value={yacht.id}>
                                {yacht.name}
                            </option>
                        ))}
                    </select>
                </AdminFilterBar>

                {tariffs.data.length === 0 ? (
                    <EmptyState
                        icon={Ticket}
                        title="No tariffs yet"
                        description="Add half-day, full-day, sunset, or bespoke packages for your fleet."
                        action={
                            <Button asChild>
                                <Link href={`${base}/tariffs/create`}>
                                    Add your first tariff
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <AdminDataTable
                            columns={[
                                'Name',
                                'Yacht',
                                'Duration',
                                'Base price',
                                'Status',
                                'Updated',
                                'Actions',
                            ]}
                        >
                            {tariffs.data.map((tariff) => (
                                <AdminTableRow key={tariff.id}>
                                    <AdminTableCell>
                                        <p className="font-medium">
                                            {tariff.name.en}
                                        </p>
                                        {tariff.description?.en && (
                                            <p className="mt-1 line-clamp-2 max-w-sm text-xs text-muted-foreground">
                                                {tariff.description.en}
                                            </p>
                                        )}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {tariff.yacht_name ??
                                            'Tenant-wide package'}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {tariff.duration_hours
                                            ? `${tariff.duration_hours} hours`
                                            : 'Flexible'}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {tariff.currency} {tariff.price}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <StatusBadge status={tariff.status} />
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {formatDate(tariff.updated_at)}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <AdminRowActions>
                                            <AdminActionButton
                                                action="edit"
                                                href={`${base}/tariffs/${tariff.id}/edit`}
                                            >
                                                <Edit className="me-2 size-4" />
                                                Edit
                                            </AdminActionButton>
                                            <AdminConfirmButton
                                                href={`${base}/tariffs/${tariff.id}/toggle-status`}
                                                method="patch"
                                                message={
                                                    tariff.status === 'active'
                                                        ? `Deactivate ${tariff.name.en}? It will be hidden from customer package selection.`
                                                        : `Activate ${tariff.name.en}? It will become selectable again.`
                                                }
                                                action={
                                                    tariff.status === 'active'
                                                        ? 'deactivate'
                                                        : 'activate'
                                                }
                                                variant="outline"
                                                size="sm"
                                            >
                                                <Power className="me-2 size-4" />
                                                {tariff.status === 'active'
                                                    ? 'Deactivate'
                                                    : 'Activate'}
                                            </AdminConfirmButton>
                                            <AdminConfirmButton
                                                href={`${base}/tariffs/${tariff.id}`}
                                                message={`Delete ${tariff.name.en}?`}
                                                action="delete"
                                                variant="outline"
                                                size="sm"
                                            >
                                                <Trash2 className="me-2 size-4" />
                                                Delete
                                            </AdminConfirmButton>
                                        </AdminRowActions>
                                    </AdminTableCell>
                                </AdminTableRow>
                            ))}
                        </AdminDataTable>
                        <AdminPagination
                            meta={tariffs.meta}
                            links={tariffs.links}
                        />
                    </>
                )}
            </div>
        </>
    );
}
