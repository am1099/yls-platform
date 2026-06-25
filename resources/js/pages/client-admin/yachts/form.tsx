import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminFileUploader } from '@/components/admin/admin-file-uploader';
import { AdminFormSection } from '@/components/admin/admin-form-section';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Yacht = {
    id: number;
    slug: string;
    name: Record<string, string>;
    description?: Record<string, string> | null;
    location_city: string;
    marina?: string | null;
    capacity: number;
    specs?: {
        length_m?: number | string | null;
        cabins?: number | string | null;
        crew?: number | string | null;
    };
    status: string;
    sort_order?: number;
};

type Props = {
    tenant: { name: string; slug: string };
    yacht: Yacht | null;
};

type YachtFormData = {
    name: { en: string };
    description: { en: string };
    slug: string;
    location_city: string;
    marina: string;
    capacity: string;
    specs: {
        length_m: string;
        cabins: string;
        crew: string;
    };
    status: string;
    sort_order: string;
    media_file: File | null;
};

function fieldError(
    errors: Partial<Record<string, string>>,
    key: string,
): string | undefined {
    return errors[key];
}

export default function ClientAdminYachtForm({ tenant, yacht }: Props) {
    const base = `/client/${tenant.slug}`;
    const isEditing = yacht !== null;
    const form = useForm<YachtFormData>({
        name: { en: yacht?.name.en ?? '' },
        description: { en: yacht?.description?.en ?? '' },
        slug: yacht?.slug ?? '',
        location_city: yacht?.location_city ?? 'Marbella',
        marina: yacht?.marina ?? '',
        capacity: String(yacht?.capacity ?? 8),
        specs: {
            length_m: String(yacht?.specs?.length_m ?? ''),
            cabins: String(yacht?.specs?.cabins ?? ''),
            crew: String(yacht?.specs?.crew ?? ''),
        },
        status: yacht?.status ?? 'draft',
        sort_order: String(yacht?.sort_order ?? 0),
        media_file: null,
    });

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (isEditing) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(`${base}/yachts/${yacht.id}`, {
                forceFormData: true,
            });

            return;
        }

        form.post(`${base}/yachts`, {
            forceFormData: true,
        });
    }

    return (
        <>
            <Head title={`${tenant.name} — ${isEditing ? 'Edit yacht' : 'New yacht'}`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Yachts', href: `${base}/yachts` },
                        { label: isEditing ? 'Edit' : 'New' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Fleet"
                    title={isEditing ? 'Edit yacht' : 'New yacht'}
                    description="Manage the yacht details used by public pages, booking requests, tariffs, and media galleries."
                />

                <form onSubmit={submit} className="space-y-6">
                    <AdminFormSection
                        title="Core details"
                        description="These fields appear in the admin fleet, public yacht pages, and booking request flow."
                    >
                        <div className="grid gap-5 lg:grid-cols-2">
                            <Field label="Name" error={fieldError(form.errors, 'name.en')}>
                                <Input
                                    value={form.data.name.en}
                                    onChange={(event) =>
                                        form.setData('name', {
                                            ...form.data.name,
                                            en: event.target.value,
                                        })
                                    }
                                    required
                                />
                            </Field>
                            <Field label="Slug" error={form.errors.slug}>
                                <Input
                                    dir="ltr"
                                    value={form.data.slug}
                                    onChange={(event) =>
                                        form.setData('slug', event.target.value)
                                    }
                                    required
                                />
                            </Field>
                            <Field
                                label="Location city"
                                error={form.errors.location_city}
                            >
                                <Input
                                    value={form.data.location_city}
                                    onChange={(event) =>
                                        form.setData(
                                            'location_city',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                            </Field>
                            <Field label="Marina" error={form.errors.marina}>
                                <Input
                                    value={form.data.marina}
                                    onChange={(event) =>
                                        form.setData('marina', event.target.value)
                                    }
                                />
                            </Field>
                            <Field label="Capacity" error={form.errors.capacity}>
                                <Input
                                    type="number"
                                    min="1"
                                    value={form.data.capacity}
                                    onChange={(event) =>
                                        form.setData(
                                            'capacity',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                            </Field>
                            <Field label="Status" error={form.errors.status}>
                                <select
                                    value={form.data.status}
                                    onChange={(event) =>
                                        form.setData('status', event.target.value)
                                    }
                                    className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                    <option value="archived">Archived</option>
                                </select>
                            </Field>
                            <div className="space-y-2 lg:col-span-2">
                                <Label>Description</Label>
                                <textarea
                                    value={form.data.description.en}
                                    onChange={(event) =>
                                        form.setData('description', {
                                            ...form.data.description,
                                            en: event.target.value,
                                        })
                                    }
                                    rows={5}
                                    className="flex min-h-[140px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                />
                            </div>
                        </div>
                    </AdminFormSection>

                    <AdminFormSection
                        title="Specs"
                        description="Keep specs structured so public cards and booking pages can reuse them later."
                    >
                        <div className="grid gap-5 sm:grid-cols-3">
                            <Field label="Length (m)">
                                <Input
                                    type="number"
                                    min="1"
                                    step="0.1"
                                    value={form.data.specs.length_m}
                                    onChange={(event) =>
                                        form.setData('specs', {
                                            ...form.data.specs,
                                            length_m: event.target.value,
                                        })
                                    }
                                />
                            </Field>
                            <Field label="Cabins">
                                <Input
                                    type="number"
                                    min="0"
                                    value={form.data.specs.cabins}
                                    onChange={(event) =>
                                        form.setData('specs', {
                                            ...form.data.specs,
                                            cabins: event.target.value,
                                        })
                                    }
                                />
                            </Field>
                            <Field label="Crew">
                                <Input
                                    type="number"
                                    min="0"
                                    value={form.data.specs.crew}
                                    onChange={(event) =>
                                        form.setData('specs', {
                                            ...form.data.specs,
                                            crew: event.target.value,
                                        })
                                    }
                                />
                            </Field>
                        </div>
                    </AdminFormSection>

                    <AdminFormSection
                        title="Yacht image"
                        description="Upload a hero/gallery image now so the yacht can appear properly on the public landing page. You can add more images from the yacht detail page later."
                    >
                        <AdminFileUploader
                            label="Yacht image"
                            value={form.data.media_file}
                            onChange={(file) => form.setData('media_file', file)}
                            error={form.errors.media_file}
                            acceptedFileTypes={[
                                'image/jpeg',
                                'image/png',
                                'image/webp',
                            ]}
                            helpText="JPEG, PNG, or WebP up to 50 MB."
                        />
                    </AdminFormSection>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button asChild variant="outline" type="button">
                            <Link
                                href={
                                    isEditing
                                        ? `${base}/yachts/${yacht.id}`
                                        : `${base}/yachts`
                                }
                            >
                                Cancel
                            </Link>
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Saving...' : 'Save yacht'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}
