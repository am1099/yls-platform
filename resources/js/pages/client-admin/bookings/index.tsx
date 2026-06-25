import { Head, Link, router } from '@inertiajs/react';
import { CalendarDays, Clock3, Eye } from 'lucide-react';
import { AdminActionButton } from '@/components/admin/admin-action-button';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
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
import { AdminSearchInput } from '@/components/admin/admin-search-input';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { EmptyState } from '@/components/admin/empty-state';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';

type Props = {
    tenant: {
        name: string;
        slug: string;
    };
    bookings: {
        data: Booking[];
        links: PaginationLink[];
        meta: PaginationMeta;
    };
    filters: {
        status?: string | null;
        search?: string | null;
    };
    statuses: string[];
};

type Booking = {
    id: number;
    reference: string;
    status: string;
    customer_name: string;
    customer_email: string;
    booking_date?: string | null;
    starts_at?: string | null;
    ends_at?: string | null;
    party_size: number;
    estimated_total: string;
    currency: string;
    created_at?: string | null;
    yacht_name?: string | null;
    tariff_name?: string | null;
};

function label(value: string): string {
    return value.replaceAll('_', ' ');
}

function formatDate(value?: string | null): string {
    if (!value) {
        return 'Pending';
    }

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: value.includes('T') ? 'short' : undefined,
    }).format(new Date(value));
}

function money(amount: string, currency: string): string {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(Number(amount));
}

export default function ClientAdminBookingsIndex({
    tenant,
    bookings,
    filters,
    statuses,
}: Props) {
    const base = `/client/${tenant.slug}`;

    function filter(status: string | null): void {
        router.get(
            `${base}/bookings`,
            status ? { status } : {},
            { preserveScroll: true, preserveState: true },
        );
    }

    return (
        <>
            <Head title={`${tenant.name} — Bookings`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Bookings' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Bookings"
                    title="Booking requests"
                    description="Review customer charter requests, approve valid holds, reject unavailable slots, and keep operator notes."
                    actions={
                        <Button asChild variant="outline">
                            <Link href={`${base}/availability`}>
                                <Clock3 className="me-2 size-4" aria-hidden />
                                Manage availability
                            </Link>
                        </Button>
                    }
                />

                <AdminFilterBar action={`${base}/bookings`}>
                    <AdminSearchInput
                        defaultValue={filters.search}
                        placeholder="Search reference, customer, email..."
                    />
                    {filters.status && (
                        <input
                            type="hidden"
                            name="status"
                            value={filters.status}
                        />
                    )}
                </AdminFilterBar>

                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        variant={!filters.status ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => filter(null)}
                    >
                        All
                    </Button>
                    {statuses.map((status) => (
                        <Button
                            key={status}
                            type="button"
                            variant={
                                filters.status === status
                                    ? 'default'
                                    : 'outline'
                            }
                            size="sm"
                            className="capitalize"
                            onClick={() => filter(status)}
                        >
                            {label(status)}
                        </Button>
                    ))}
                </div>

                {bookings.data.length === 0 ? (
                    <EmptyState
                        icon={CalendarDays}
                        title="No booking requests yet"
                        description="New customer requests will appear here once guests submit the public booking form."
                    />
                ) : (
                    <>
                        <AdminDataTable
                            columns={[
                                'Reference',
                                'Customer',
                                'Yacht',
                                'Date',
                                'Guests',
                                'Estimate',
                                'Status',
                                'Actions',
                            ]}
                        >
                            {bookings.data.map((booking) => (
                                <AdminTableRow key={booking.id}>
                                    <AdminTableCell>
                                        <p className="font-display text-lg">
                                            {booking.reference}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Requested {formatDate(booking.created_at)}
                                        </p>
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <p className="font-medium">
                                            {booking.customer_name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {booking.customer_email}
                                        </p>
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {booking.yacht_name ?? 'Yacht'}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {formatDate(booking.starts_at)}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {booking.party_size}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {money(
                                            booking.estimated_total,
                                            booking.currency,
                                        )}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <StatusBadge status={booking.status} />
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <AdminActionButton
                                            action="view"
                                            href={`${base}/bookings/${booking.id}`}
                                        >
                                            <Eye
                                                className="me-2 size-4"
                                                aria-hidden
                                            />
                                            Review
                                        </AdminActionButton>
                                    </AdminTableCell>
                                </AdminTableRow>
                            ))}
                        </AdminDataTable>
                        <AdminPagination
                            meta={bookings.meta}
                            links={bookings.links}
                        />
                    </>
                )}
            </div>
        </>
    );
}
