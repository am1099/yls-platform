import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminConfirmDialog } from '@/components/admin/admin-confirm-dialog';
import { AdminDetailPanel } from '@/components/admin/admin-detail-panel';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Tenant = {
    name: string;
    slug: string;
};

type Booking = {
    id: number;
    reference: string;
    status: string;
    customer_name: string;
    customer_email: string;
    customer_phone?: string | null;
    booking_date?: string | null;
    starts_at?: string | null;
    ends_at?: string | null;
    party_size: number;
    estimated_total: string;
    deposit_amount?: string | null;
    currency: string;
    customer_message?: string | null;
    admin_note?: string | null;
    approved_at?: string | null;
    rejected_at?: string | null;
    status_changed_at?: string | null;
    yacht?: {
        name?: Record<string, string> | null;
        slug?: string | null;
        capacity?: number | null;
        marina?: string | null;
    } | null;
    tariff?: {
        name: Record<string, string>;
        duration_hours?: number | null;
        price: string;
        currency: string;
    } | null;
    addons: Array<{
        name: string;
        unit_price: string;
        quantity: number;
        total: string;
        currency: string;
    }>;
};

type Props = {
    tenant: Tenant;
    booking: Booking;
};

function localized(value?: Record<string, string> | null): string {
    return value?.en ?? '';
}

function money(amount: string | number, currency: string): string {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(Number(amount));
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

export default function ClientAdminBookingsShow({ tenant, booking }: Props) {
    const base = `/client/${tenant.slug}`;
    const canTransition = booking.status === 'pending_review';
    const approveForm = useForm({
        deposit_amount: booking.deposit_amount ?? '',
        admin_note: booking.admin_note ?? '',
    });
    const rejectForm = useForm({
        admin_note: booking.admin_note ?? '',
    });

    function approve(): void {
        approveForm.post(`${base}/bookings/${booking.id}/approve`, {
            preserveScroll: true,
        });
    }

    function reject(): void {
        rejectForm.post(`${base}/bookings/${booking.id}/reject`, {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={`${tenant.name} — ${booking.reference}`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Bookings', href: `${base}/bookings` },
                        { label: booking.reference },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Booking review"
                    title={booking.reference}
                    description="Review the request, check the selected package, then approve or reject. Payments are handled in a later phase."
                    actions={
                        <Button asChild variant="outline">
                            <Link href={`${base}/bookings`}>
                                <ArrowLeft className="me-2 size-4" />
                                Back to bookings
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
                    <div className="space-y-6">
                        <AdminDetailPanel>
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <StatusBadge status={booking.status} />
                                    <h2 className="mt-4 font-display text-3xl">
                                        {localized(booking.yacht?.name)}
                                    </h2>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {booking.yacht?.marina ?? 'Marina'} ·{' '}
                                        {localized(booking.tariff?.name)}
                                    </p>
                                </div>
                                <p className="font-display text-3xl">
                                    {money(
                                        booking.estimated_total,
                                        booking.currency,
                                    )}
                                </p>
                            </div>

                            <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <Detail
                                    label="When"
                                    value={formatDate(booking.starts_at)}
                                />
                                <Detail
                                    label="Guests"
                                    value={`${booking.party_size}`}
                                />
                                <Detail
                                    label="Customer"
                                    value={booking.customer_name}
                                />
                                <Detail
                                    label="Email"
                                    value={booking.customer_email}
                                />
                            </dl>
                        </AdminDetailPanel>

                        <AdminDetailPanel title="Package and add-ons">
                            <div className="mt-5 space-y-3">
                                {booking.tariff && (
                                    <LineItem
                                        label={localized(booking.tariff.name)}
                                        meta={`${booking.tariff.duration_hours ?? 4} hours`}
                                        value={money(
                                            booking.tariff.price,
                                            booking.tariff.currency,
                                        )}
                                    />
                                )}
                                {booking.addons.map((addon) => (
                                    <LineItem
                                        key={addon.name}
                                        label={addon.name}
                                        meta={`Qty ${addon.quantity}`}
                                        value={money(
                                            addon.total,
                                            addon.currency,
                                        )}
                                    />
                                ))}
                            </div>
                        </AdminDetailPanel>

                        {(booking.customer_message || booking.admin_note) && (
                            <AdminDetailPanel title="Notes">
                                {booking.customer_message && (
                                    <Note
                                        title="Customer message"
                                        body={booking.customer_message}
                                    />
                                )}
                                {booking.admin_note && (
                                    <Note
                                        title="Internal note"
                                        body={booking.admin_note}
                                    />
                                )}
                            </AdminDetailPanel>
                        )}
                    </div>

                    <aside className="space-y-4">
                        <AdminDetailPanel title="Approve request" className="p-5">
                            <p className="mt-2 text-sm text-muted-foreground">
                                Stores a deposit amount placeholder only. Stripe
                                and payment links are Phase 6.
                            </p>
                            <div className="mt-5 space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="deposit_amount">
                                        Deposit placeholder
                                    </Label>
                                    <Input
                                        id="deposit_amount"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={approveForm.data.deposit_amount}
                                        disabled={!canTransition}
                                        onChange={(event) =>
                                            approveForm.setData(
                                                'deposit_amount',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {approveForm.errors.deposit_amount && (
                                        <p className="text-sm text-destructive">
                                            {approveForm.errors.deposit_amount}
                                        </p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="approve_note">
                                        Internal note optional
                                    </Label>
                                    <textarea
                                        id="approve_note"
                                        rows={4}
                                        value={approveForm.data.admin_note}
                                        disabled={!canTransition}
                                        onChange={(event) =>
                                            approveForm.setData(
                                                'admin_note',
                                                event.target.value,
                                            )
                                        }
                                        className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                </div>
                                <AdminConfirmDialog
                                    description="Approve this booking request and move it to approved pending deposit?"
                                    confirmLabel="Approve request"
                                    onConfirm={approve}
                                    disabled={!canTransition || approveForm.processing}
                                    className="w-full"
                                >
                                    <CheckCircle2 className="me-2 size-4" />
                                    Approve
                                </AdminConfirmDialog>
                            </div>
                        </AdminDetailPanel>

                        <AdminDetailPanel title="Reject request" className="p-5">
                            <div className="mt-5 space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="reject_note">
                                        Internal note required
                                    </Label>
                                    <textarea
                                        id="reject_note"
                                        rows={4}
                                        value={rejectForm.data.admin_note}
                                        disabled={!canTransition}
                                        onChange={(event) =>
                                            rejectForm.setData(
                                                'admin_note',
                                                event.target.value,
                                            )
                                        }
                                        className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    {rejectForm.errors.admin_note && (
                                        <p className="text-sm text-destructive">
                                            {rejectForm.errors.admin_note}
                                        </p>
                                    )}
                                </div>
                                <AdminConfirmDialog
                                    description="Reject this booking request? The customer will see the rejected status on the public status page."
                                    confirmLabel="Reject request"
                                    action="delete"
                                    variant="outline"
                                    onConfirm={reject}
                                    disabled={!canTransition || rejectForm.processing}
                                    className="w-full"
                                >
                                    <XCircle className="me-2 size-4" />
                                    Reject
                                </AdminConfirmDialog>
                            </div>
                        </AdminDetailPanel>
                    </aside>
                </div>
            </div>
        </>
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-border bg-background px-4 py-3">
            <dt className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="mt-1 font-medium">{value}</dd>
        </div>
    );
}

function LineItem({
    label,
    meta,
    value,
}: {
    label: string;
    meta: string;
    value: string;
}) {
    return (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3">
            <div>
                <p className="font-medium">{label}</p>
                <p className="text-sm text-muted-foreground">{meta}</p>
            </div>
            <p className="font-medium">{value}</p>
        </div>
    );
}

function Note({ title, body }: { title: string; body: string }) {
    return (
        <div className="mt-4 rounded-xl border border-border bg-background p-4">
            <p className="text-sm font-medium">{title}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {body}
            </p>
        </div>
    );
}
