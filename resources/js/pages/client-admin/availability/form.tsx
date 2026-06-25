import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import {
    AdminDateTimePicker,
    AdminFormActions,
    AdminFormField,
    AdminTextarea,
} from '@/components/admin/admin-form-controls';
import { AdminFormSection } from '@/components/admin/admin-form-section';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type YachtOption = { id: number; name: string };

type AvailabilityBlock = {
    id: number;
    yacht_id: number;
    starts_at: string;
    ends_at: string;
    type: string;
    reason?: string | null;
    notes?: string | null;
};

type Props = {
    tenant: { name: string; slug: string };
    block: AvailabilityBlock | null;
    yachts: YachtOption[];
};

type AvailabilityFormData = {
    yacht_id: string;
    starts_at: string;
    ends_at: string;
    type: string;
    reason: string;
    notes: string;
};

function toDateTimeLocal(value?: string | null): string {
    if (! value) {
        return '';
    }

    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60_000);

    return local.toISOString().slice(0, 16);
}

function error(errors: Partial<Record<string, string>>, key: string): string | undefined {
    return errors[key];
}

const typeStyles: Record<string, string> = {
    available: 'border-emerald-600/25 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300',
    unavailable: 'border-slate-600/25 bg-slate-500/10 text-slate-800 dark:text-slate-300',
    maintenance: 'border-amber-600/25 bg-amber-500/10 text-amber-800 dark:text-amber-300',
    private_booking: 'border-rose-600/25 bg-rose-600/10 text-rose-800 dark:text-rose-300',
};

function typeLabel(value: string): string {
    return value.replaceAll('_', ' ');
}

export default function ClientAdminAvailabilityForm({
    tenant,
    block,
    yachts,
}: Props) {
    const base = `/client/${tenant.slug}`;
    const isEditing = block !== null;
    const form = useForm<AvailabilityFormData>({
        yacht_id: block?.yacht_id ? String(block.yacht_id) : String(yachts[0]?.id ?? ''),
        starts_at: toDateTimeLocal(block?.starts_at),
        ends_at: toDateTimeLocal(block?.ends_at),
        type: block?.type ?? 'unavailable',
        reason: block?.reason ?? '',
        notes: block?.notes ?? '',
    });

    function submit(event: FormEvent): void {
        event.preventDefault();

        const transform = {
            ...form.data,
            yacht_id: Number(form.data.yacht_id),
        };

        if (isEditing) {
            form.transform(() => transform);
            form.put(`${base}/availability/${block.id}`);

            return;
        }

        form.transform(() => transform);
        form.post(`${base}/availability`);
    }

    return (
        <>
            <Head
                title={`${tenant.name} — ${isEditing ? 'Edit availability' : 'New availability block'}`}
            />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Availability', href: `${base}/availability` },
                        { label: isEditing ? 'Edit' : 'New' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Commercial"
                    title={isEditing ? 'Edit availability block' : 'New availability block'}
                    description="Reserve unavailable periods, maintenance windows, or private bookings for a yacht."
                />

                <form onSubmit={submit} className="space-y-6">
                    <AdminFormSection
                        title="Yacht and block type"
                        description="Create clear holds for maintenance, owner use, private bookings, or explicit availability windows."
                    >
                        <div className="grid gap-5 lg:grid-cols-2">
                    <AdminFormField label="Yacht" error={error(form.errors, 'yacht_id')}>
                        <Select
                            value={form.data.yacht_id}
                            onValueChange={(value) => form.setData('yacht_id', value)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select yacht" />
                            </SelectTrigger>
                            <SelectContent>
                                {yachts.map((yacht) => (
                                    <SelectItem key={yacht.id} value={String(yacht.id)}>
                                        {yacht.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </AdminFormField>

                    <AdminFormField label="Type">
                        <Select
                            value={form.data.type}
                            onValueChange={(value) => form.setData('type', value)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="available">Available</SelectItem>
                                <SelectItem value="unavailable">Unavailable</SelectItem>
                                <SelectItem value="maintenance">Maintenance</SelectItem>
                                <SelectItem value="private_booking">
                                    Private booking
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <Badge
                            variant="outline"
                            className={`mt-2 w-fit capitalize ${typeStyles[form.data.type]}`}
                        >
                            {typeLabel(form.data.type)}
                        </Badge>
                    </AdminFormField>
                        </div>
                    </AdminFormSection>

                    <AdminFormSection
                        title="Date and time"
                        description="Use YYYY-MM-DD and a 15-minute time interval. End must be after start."
                    >
                        <div className="grid gap-5 lg:grid-cols-2">
                    <AdminFormField
                        label="Starts at"
                        error={error(form.errors, 'starts_at')}
                    >
                        <AdminDateTimePicker
                            value={form.data.starts_at}
                            onChange={(value) => form.setData('starts_at', value)}
                        />
                    </AdminFormField>

                    <AdminFormField
                        label="Ends at"
                        error={error(form.errors, 'ends_at')}
                    >
                        <AdminDateTimePicker
                            value={form.data.ends_at}
                            onChange={(value) => form.setData('ends_at', value)}
                        />
                    </AdminFormField>
                        </div>
                    </AdminFormSection>

                    <AdminFormSection title="Operator notes">
                        <div className="grid gap-5 lg:grid-cols-2">
                    <AdminFormField label="Reason">
                        <input
                            value={form.data.reason}
                            onChange={(event) =>
                                form.setData('reason', event.target.value)
                            }
                            placeholder="Maintenance, owner use, private hold"
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
                        />
                    </AdminFormField>

                    <AdminFormField label="Notes" className="lg:col-span-2">
                        <AdminTextarea
                            value={form.data.notes}
                            onChange={(value) => form.setData('notes', value)}
                        />
                    </AdminFormField>
                        </div>
                    </AdminFormSection>

                    <AdminFormActions
                        cancelHref={`${base}/availability`}
                        processing={form.processing || yachts.length === 0}
                    >
                        {form.processing ? 'Saving...' : 'Save block'}
                    </AdminFormActions>
                </form>
            </div>
        </>
    );
}
