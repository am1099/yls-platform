import { Head, Link } from '@inertiajs/react';
import { CalendarDays, Mail, Phone, Users } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Customer = {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    locale?: string | null;
    bookings_count: number;
    updated_at?: string | null;
};

type Props = {
    tenant: { name: string; slug: string };
    customers: {
        data: Customer[];
        links: PaginationLink[];
        meta: PaginationMeta;
    };
    filters: {
        search?: string | null;
    };
};

function formatDate(value?: string | null): string {
    if (!value) {
        return 'Never';
    }

    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
        new Date(value),
    );
}

export default function ClientAdminCustomersIndex({
    tenant,
    customers,
    filters,
}: Props) {
    const base = `/client/${tenant.slug}`;

    return (
        <>
            <Head title={`${tenant.name} — Customers`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Customers' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Operations"
                    title="Customers"
                    description="Review customer records generated from public booking requests. Full CRM tools arrive later; this list keeps current operations searchable."
                    actions={
                        <Button asChild variant="outline">
                            <Link href={`${base}/bookings`}>
                                <CalendarDays className="me-2 size-4" />
                                View bookings
                            </Link>
                        </Button>
                    }
                />

                <AdminFilterBar action={`${base}/customers`}>
                    <AdminSearchInput
                        defaultValue={filters.search}
                        placeholder="Search name, email, phone..."
                    />
                </AdminFilterBar>

                {customers.data.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="No customers yet"
                        description="Customer records are created automatically when guests submit booking requests."
                        action={
                            <Button asChild variant="outline">
                                <Link href={`${base}/bookings`}>
                                    Review booking requests
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <AdminDataTable
                            columns={[
                                'Customer',
                                'Email',
                                'Phone',
                                'Locale',
                                'Bookings',
                                'Updated',
                            ]}
                        >
                            {customers.data.map((customer) => (
                                <AdminTableRow key={customer.id}>
                                    <AdminTableCell>
                                        <p className="font-medium">
                                            {customer.name}
                                        </p>
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <span className="inline-flex items-center gap-2">
                                            <Mail className="size-4 text-muted-foreground" />
                                            {customer.email}
                                        </span>
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {customer.phone ? (
                                            <span
                                                className="inline-flex items-center gap-2"
                                                dir="ltr"
                                            >
                                                <Phone className="size-4 text-muted-foreground" />
                                                {customer.phone}
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                Not provided
                                            </span>
                                        )}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        <Badge variant="outline">
                                            {customer.locale ?? 'en'}
                                        </Badge>
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {customer.bookings_count}
                                    </AdminTableCell>
                                    <AdminTableCell>
                                        {formatDate(customer.updated_at)}
                                    </AdminTableCell>
                                </AdminTableRow>
                            ))}
                        </AdminDataTable>
                        <AdminPagination
                            meta={customers.meta}
                            links={customers.links}
                        />
                    </>
                )}
            </div>
        </>
    );
}
