import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import {
    AdminCurrencySelect,
    AdminFormActions,
    AdminFormField,
    AdminHelpText,
    AdminMoneyInput,
    AdminNumberInput,
    AdminSwitch,
    AdminTextarea,
} from '@/components/admin/admin-form-controls';
import { AdminFormSection } from '@/components/admin/admin-form-section';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Service = {
    id: number;
    name: Record<string, string>;
    description?: Record<string, string> | null;
    price: string;
    currency: string;
    pricing_type: string;
    is_addon: boolean;
    status: string;
    sort_order?: number;
};

type Props = {
    tenant: { name: string; slug: string };
    service: Service | null;
};

type ServiceFormData = {
    name: { en: string };
    description: { en: string };
    price: string;
    currency: string;
    pricing_type: string;
    is_addon: boolean;
    status: string;
    sort_order: string;
};

function error(errors: Partial<Record<string, string>>, key: string): string | undefined {
    return errors[key];
}

export default function ClientAdminServiceForm({ tenant, service }: Props) {
    const base = `/client/${tenant.slug}`;
    const isEditing = service !== null;
    const form = useForm<ServiceFormData>({
        name: { en: service?.name.en ?? '' },
        description: { en: service?.description?.en ?? '' },
        price: service?.price ?? '',
        currency: service?.currency ?? 'EUR',
        pricing_type: service?.pricing_type ?? 'fixed',
        is_addon: service?.is_addon ?? true,
        status: service?.status ?? 'active',
        sort_order: String(service?.sort_order ?? 0),
    });

    function submit(event: FormEvent): void {
        event.preventDefault();

        if (isEditing) {
            form.put(`${base}/services/${service.id}`);

            return;
        }

        form.post(`${base}/services`);
    }

    return (
        <>
            <Head title={`${tenant.name} — ${isEditing ? 'Edit service' : 'New service'}`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Services', href: `${base}/services` },
                        { label: isEditing ? 'Edit' : 'New' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Commercial"
                    title={isEditing ? 'Edit service' : 'New service'}
                    description="Define add-ons and service items that can later be displayed publicly and attached to bookings."
                />

                <form onSubmit={submit} className="space-y-6">
                    <AdminFormSection
                        title="Service details"
                        description="Describe the add-on or service exactly as operators will recognise it."
                    >
                        <div className="grid gap-5 lg:grid-cols-2">
                    <AdminFormField
                        label="Name"
                        error={error(form.errors, 'name.en')}
                        className="lg:col-span-2"
                    >
                        <Input
                            id="name_en"
                            value={form.data.name.en}
                            onChange={(event) =>
                                form.setData('name', {
                                    ...form.data.name,
                                    en: event.target.value,
                                })
                            }
                            required
                        />
                    </AdminFormField>

                    <AdminFormField
                        label="Description"
                        error={error(form.errors, 'description.en')}
                        className="lg:col-span-2"
                    >
                        <AdminTextarea
                            value={form.data.description.en}
                            onChange={(value) =>
                                form.setData('description', {
                                    ...form.data.description,
                                    en: value,
                                })
                            }
                        />
                    </AdminFormField>
                        </div>
                    </AdminFormSection>

                    <AdminFormSection
                        title="Pricing"
                        description="Use custom quote when pricing should be discussed manually instead of shown as a fixed amount."
                    >
                        <div className="grid items-end gap-5 lg:grid-cols-3">
                    <AdminFormField label="Pricing type">
                        <Select
                            value={form.data.pricing_type}
                            onValueChange={(value) =>
                                form.setData('pricing_type', value)
                            }
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="fixed">Fixed</SelectItem>
                                <SelectItem value="per_person">Per person</SelectItem>
                                <SelectItem value="custom">Custom quote</SelectItem>
                            </SelectContent>
                        </Select>
                    </AdminFormField>

                    {form.data.pricing_type !== 'custom' && (
                        <AdminFormField label="Price" error={form.errors.price}>
                            <AdminMoneyInput
                                value={form.data.price}
                                currency={form.data.currency}
                                onChange={(value) => form.setData('price', value)}
                            />
                        </AdminFormField>
                    )}

                    <AdminFormField label="Currency" error={form.errors.currency}>
                        <AdminCurrencySelect
                            value={form.data.currency}
                            onChange={(value) => form.setData('currency', value)}
                        />
                    </AdminFormField>
                        </div>
                    </AdminFormSection>

                    <AdminFormSection title="Availability">
                        <div className="grid gap-5 lg:grid-cols-2">
                    <AdminFormField
                        label="Status"
                        description="Inactive services are hidden from customer-facing package selection."
                    >
                        <AdminSwitch
                            checked={form.data.status === 'active'}
                            onChange={(checked) =>
                                form.setData('status', checked ? 'active' : 'inactive')
                            }
                            checkedLabel="Active"
                            uncheckedLabel="Inactive"
                        />
                    </AdminFormField>

                    <label className="flex items-center gap-3 rounded-lg border border-border p-4">
                        <Checkbox
                            checked={form.data.is_addon}
                            onCheckedChange={(checked) =>
                                form.setData('is_addon', checked === true)
                            }
                        />
                        <span className="text-sm">Available as an add-on</span>
                    </label>
                        </div>
                    </AdminFormSection>

                    <details className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                        <summary className="cursor-pointer font-medium">
                            Advanced display settings
                        </summary>
                        <div className="mt-4 max-w-sm">
                            <AdminFormField
                                label="Sort order"
                                description="Controls display order on public pages. Lower numbers appear first."
                            >
                                <AdminNumberInput
                                    value={form.data.sort_order}
                                    min={0}
                                    onChange={(value) =>
                                        form.setData('sort_order', value)
                                    }
                                />
                            </AdminFormField>
                            <AdminHelpText>
                                Most operators can leave this as 0 until drag
                                and drop ordering is added.
                            </AdminHelpText>
                        </div>
                    </details>

                    <AdminFormActions
                        cancelHref={`${base}/services`}
                        processing={form.processing}
                    >
                        {form.processing ? 'Saving...' : 'Save service'}
                    </AdminFormActions>
                </form>
            </div>
        </>
    );
}
