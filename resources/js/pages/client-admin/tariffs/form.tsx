import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminFileUploader } from '@/components/admin/admin-file-uploader';
import {
    AdminCurrencySelect,
    AdminFormActions,
    AdminFormField,
    AdminHelpText,
    AdminMoneyInput,
    AdminMultiSelect,
    AdminNumberInput,
    AdminSwitch,
    AdminTextarea,
} from '@/components/admin/admin-form-controls';
import { AdminFormSection } from '@/components/admin/admin-form-section';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type YachtOption = { id: number; name: string };
type ServiceOption = {
    id: number;
    name: string;
    price: string;
    currency: string;
    pricing_type: string;
};

type Tariff = {
    id: number;
    yacht_id?: number | null;
    name: Record<string, string>;
    description?: Record<string, string> | null;
    price: string;
    currency: string;
    duration_hours?: number | null;
    included_services: string[];
    included_service_ids?: number[];
    image_url?: string | null;
    status: string;
    sort_order?: number;
};

type Props = {
    tenant: { name: string; slug: string };
    tariff: Tariff | null;
    yachts: YachtOption[];
    services: ServiceOption[];
};

type TariffFormData = {
    yacht_id: string;
    name: { en: string };
    description: { en: string };
    price: string;
    currency: string;
    duration_hours: string;
    included_service_ids: string[];
    card_image: File | null;
    status: string;
    sort_order: string;
};

function error(errors: Partial<Record<string, string>>, key: string): string | undefined {
    return errors[key];
}

const durationOptions = [
    { value: '', label: 'Flexible / custom' },
    { value: '2', label: '2 hours' },
    { value: '3', label: '3 hours' },
    { value: '4', label: '4 hours' },
    { value: '5', label: '5 hours' },
    { value: '8', label: '8 hours / full day' },
];

export default function ClientAdminTariffForm({
    tenant,
    tariff,
    yachts,
    services,
}: Props) {
    const base = `/client/${tenant.slug}`;
    const isEditing = tariff !== null;
    const form = useForm<TariffFormData>({
        yacht_id: tariff?.yacht_id ? String(tariff.yacht_id) : 'tenant-wide',
        name: { en: tariff?.name.en ?? '' },
        description: { en: tariff?.description?.en ?? '' },
        price: tariff?.price ?? '',
        currency: tariff?.currency ?? 'EUR',
        duration_hours: tariff?.duration_hours ? String(tariff.duration_hours) : '',
        included_service_ids:
            tariff?.included_service_ids?.map((id) => String(id)) ?? [],
        card_image: null,
        status: tariff?.status ?? 'active',
        sort_order: String(tariff?.sort_order ?? 0),
    });

    function submit(event: FormEvent): void {
        event.preventDefault();

        const transform = {
            ...form.data,
            yacht_id:
                form.data.yacht_id === 'tenant-wide' ? null : Number(form.data.yacht_id),
            duration_hours: form.data.duration_hours || null,
            included_service_ids: form.data.included_service_ids.map((id) =>
                Number(id),
            ),
        };

        if (isEditing) {
            form.transform(() => ({ ...transform, _method: 'put' }));
            form.post(`${base}/tariffs/${tariff.id}`, {
                forceFormData: true,
            });

            return;
        }

        form.transform(() => transform);
        form.post(`${base}/tariffs`, {
            forceFormData: true,
        });
    }

    return (
        <>
            <Head title={`${tenant.name} — ${isEditing ? 'Edit tariff' : 'New tariff'}`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Tariffs', href: `${base}/tariffs` },
                        { label: isEditing ? 'Edit' : 'New' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Commercial"
                    title={isEditing ? 'Edit tariff' : 'New tariff'}
                    description="Define packages that can be displayed publicly and selected by guests in a later booking phase."
                />

                <form onSubmit={submit} className="space-y-6">
                    <AdminFormSection
                        title="Package scope"
                        description="Choose whether this package applies to all yachts or one specific yacht."
                    >
                    <AdminFormField label="Yacht scope">
                        <Select
                            value={form.data.yacht_id}
                            onValueChange={(value) => form.setData('yacht_id', value)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="tenant-wide">
                                    Tenant-wide package
                                </SelectItem>
                                {yachts.map((yacht) => (
                                    <SelectItem key={yacht.id} value={String(yacht.id)}>
                                        {yacht.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </AdminFormField>
                    </AdminFormSection>

                    <AdminFormSection title="Package details">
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

                    <AdminFormField label="Description" className="lg:col-span-2">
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

                    <AdminFormSection title="Pricing and duration">
                        <div className="grid items-end gap-5 lg:grid-cols-3">
                    <AdminFormField label="Base price" error={form.errors.price}>
                        <AdminMoneyInput
                            value={form.data.price}
                            currency={form.data.currency}
                            onChange={(value) => form.setData('price', value)}
                        />
                    </AdminFormField>

                    <AdminFormField label="Currency" error={form.errors.currency}>
                        <AdminCurrencySelect
                            value={form.data.currency}
                            onChange={(value) => form.setData('currency', value)}
                        />
                    </AdminFormField>

                    <AdminFormField label="Duration">
                        <select
                            value={form.data.duration_hours}
                            onChange={(event) =>
                                form.setData('duration_hours', event.target.value)
                            }
                            className="h-11 rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
                        >
                            {durationOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </AdminFormField>
                        </div>
                        <AdminHelpText>
                            Choose a common duration or leave flexible for
                            bespoke packages.
                        </AdminHelpText>
                    </AdminFormSection>

                    <AdminFormSection
                        title="Card image"
                        description="Optional image used on public package cards and the package detail page."
                    >
                        {tariff?.image_url && (
                            <img
                                src={tariff.image_url}
                                alt={tariff.name.en}
                                className="mb-4 aspect-video w-full max-w-xl rounded-2xl object-cover"
                            />
                        )}
                        <AdminFileUploader
                            label="Package image"
                            value={form.data.card_image}
                            onChange={(file) => form.setData('card_image', file)}
                            error={form.errors.card_image}
                            acceptedFileTypes={[
                                'image/jpeg',
                                'image/png',
                                'image/webp',
                            ]}
                            helpText="JPEG, PNG, or WebP up to 50 MB."
                        />
                    </AdminFormSection>

                    <AdminFormSection
                        title="Included services"
                        description="Select existing active tenant services. This replaces free-text lines so packages remain consistent."
                    >
                        <AdminMultiSelect
                            options={services.map((service) => ({
                                value: String(service.id),
                                label: service.name,
                                description: `${service.currency} ${service.price} · ${service.pricing_type.replace('_', ' ')}`,
                            }))}
                            value={form.data.included_service_ids}
                            onChange={(value) =>
                                form.setData('included_service_ids', value)
                            }
                            emptyMessage="No active services yet. Create services first."
                        />
                        {form.errors.included_service_ids && (
                            <p className="mt-2 text-sm text-destructive">
                                {form.errors.included_service_ids}
                            </p>
                        )}
                        <Link
                            href={`${base}/services/create`}
                            className="mt-3 inline-flex text-sm font-medium text-yls-teal hover:underline"
                        >
                            Create a new service
                        </Link>
                    </AdminFormSection>

                    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm font-medium">Package status</p>
                            <p className="text-xs text-muted-foreground">
                                Inactive packages are hidden from customer-facing
                                package selection.
                            </p>
                        </div>
                            <AdminSwitch
                                checked={form.data.status === 'active'}
                                onChange={(checked) =>
                                    form.setData(
                                        'status',
                                        checked ? 'active' : 'inactive',
                                    )
                                }
                                checkedLabel="Active"
                                uncheckedLabel="Inactive"
                            />
                    </div>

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
                        cancelHref={`${base}/tariffs`}
                        processing={form.processing}
                    >
                        {form.processing ? 'Saving...' : 'Save tariff'}
                    </AdminFormActions>
                </form>
            </div>
        </>
    );
}
