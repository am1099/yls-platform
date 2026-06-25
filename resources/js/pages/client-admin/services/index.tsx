import { Head, Link } from '@inertiajs/react';
import { ConciergeBell, Edit, Plus, Power, Trash2 } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Service = {
    id: number;
    name: Record<string, string>;
    description?: Record<string, string> | null;
    price: string;
    currency: string;
    pricing_type: string;
    is_addon: boolean;
    status: string;
    updated_at?: string | null;
};

type Props = {
    tenant: { name: string; slug: string };
    services: {
        data: Service[];
        links: PaginationLink[];
        meta: PaginationMeta;
    };
    filters: {
        search?: string | null;
        status?: string | null;
        pricing_type?: string | null;
    };
};

const pricingLabels: Record<string, string> = {
    fixed: 'Fixed',
    per_person: 'Per person',
    custom: 'Custom',
};

function formatDate(value?: string | null): string {
    if (!value) {
        return 'Never';
    }

    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
        new Date(value),
    );
}

export default function ClientAdminServicesIndex({
    tenant,
    services,
    filters,
}: Props) {
    const base = `/client/${tenant.slug}`;

    return (
        <>
            <Head title={`${tenant.name} — Services`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Services' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Commercial"
                    title="Services & add-ons"
                    description="Manage optional extras and included service items before bookings go live."
                    actions={
                        <Button asChild>
                            <Link href={`${base}/services/create`}>
                                <Plus className="me-2 size-4" aria-hidden />
                                New service
                            </Link>
                        </Button>
                    }
                />

                <AdminFilterBar action={`${base}/services`}>
                    <AdminSearchInput
                        defaultValue={filters.search}
                        placeholder="Search services and descriptions..."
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
                        name="pricing_type"
                        defaultValue={filters.pricing_type ?? 'all'}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="all">All pricing</option>
                        <option value="fixed">Fixed</option>
                        <option value="per_person">Per person</option>
                        <option value="custom">Custom</option>
                    </select>
                </AdminFilterBar>

                {services.data.length === 0 ? (
                    <EmptyState
                        icon={ConciergeBell}
                        title="No services yet"
                        description="Create add-ons such as catering, champagne, water toys, or photography."
                        action={
                            <Button asChild>
                                <Link href={`${base}/services/create`}>
                                    Add your first service
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <AdminDataTable
                            columns={[
                                'Name',
                                'Description',
                                'Pricing',
                                'Price',
                                'Status',
                                'Updated',
                                'Actions',
                            ]}
                        >
                            {services.data.map((service) => (
                                <AdminTableRow key={service.id}>
                                    <AdminTableCell>
                                        <div className="space-y-1">
                                            <p className="font-medium">
                                                {service.name.en}
                                            </p>
                                        </div>
                                        <Badge variant="outline">
                                            {service.is_addon
                                                ? 'Add-on'
                                                : 'Included'}
                                        </Badge>
                                    </AdminTableCell>
                                    <AdminTableCell className="max-w-sm">
                                        {service.description?.en && (
                                            <p className="line-clamp-2 text-sm text-muted-foreground">
                                                {service.description.en}
                                            </p>
                                        )}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {pricingLabels[service.pricing_type] ??
                                            service.pricing_type}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {service.currency} {service.price}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <StatusBadge status={service.status} />
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {formatDate(service.updated_at)}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <AdminRowActions>
                                            <AdminActionButton
                                                action="edit"
                                                href={`${base}/services/${service.id}/edit`}
                                            >
                                                <Edit className="me-2 size-4" />
                                                Edit
                                            </AdminActionButton>
                                            <AdminConfirmButton
                                                href={`${base}/services/${service.id}/toggle-status`}
                                                method="patch"
                                                message={
                                                    service.status === 'active'
                                                        ? `Deactivate ${service.name.en}? It will be hidden from package selection.`
                                                        : `Activate ${service.name.en}? It will become selectable again.`
                                                }
                                                action={
                                                    service.status === 'active'
                                                        ? 'deactivate'
                                                        : 'activate'
                                                }
                                                variant="outline"
                                                size="sm"
                                            >
                                                <Power className="me-2 size-4" />
                                                {service.status === 'active'
                                                    ? 'Deactivate'
                                                    : 'Activate'}
                                            </AdminConfirmButton>
                                            <AdminConfirmButton
                                                href={`${base}/services/${service.id}`}
                                                message={`Delete ${service.name.en}?`}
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
                            meta={services.meta}
                            links={services.links}
                        />
                    </>
                )}
            </div>
        </>
    );
}
