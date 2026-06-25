import { Head, Link, useForm } from '@inertiajs/react';
import { Edit, ExternalLink, ImagePlus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminConfirmButton } from '@/components/admin/admin-confirm-button';
import { AdminDetailPanel } from '@/components/admin/admin-detail-panel';
import { AdminFileUploader } from '@/components/admin/admin-file-uploader';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { StatusBadge } from '@/components/admin/status-badge';
import { FadeIn } from '@/components/motion/fade-in';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    tenant: {
        name: string;
        slug: string;
        public_url: string;
    };
    yacht: {
        id: number;
        slug: string;
        name: Record<string, string>;
        description?: Record<string, string> | null;
        location_city: string;
        marina?: string | null;
        capacity: number;
        specs: Record<string, string | number | null>;
        status: string;
        updated_at?: string | null;
        media: MediaAsset[];
    };
    tariffs: Array<{
        id: number;
        name: Record<string, string>;
        price: string;
        currency: string;
        status: string;
    }>;
    bookings_count: number;
};

type MediaAsset = {
    id: number;
    type: string;
    url: string;
    alt?: Record<string, string> | null;
    caption?: string | null;
    featured: boolean;
    sort_order: number;
    original_name?: string | null;
    mime_type?: string | null;
    size?: number | null;
};

export default function ClientAdminYachtShow({
    tenant,
    yacht,
    tariffs,
    bookings_count,
}: Props) {
    const base = `/client/${tenant.slug}`;
    const uploadForm = useForm({
        yacht_id: yacht.id,
        file: null as File | null,
        alt: { en: '' },
        caption: '',
        redirect_to: `${base}/yachts/${yacht.id}`,
    });

    function upload(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        uploadForm.post(`${base}/media-assets`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => uploadForm.reset('file', 'alt', 'caption'),
        });
    }

    return (
        <>
            <Head title={yacht.name.en} />

            <FadeIn className="space-y-6">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Yachts', href: `${base}/yachts` },
                        { label: yacht.name.en },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Fleet"
                    title={yacht.name.en}
                    description="Manage public readiness, core specs, yacht media, and related commercial setup."
                    actions={
                        <>
                            {yacht.status === 'published' && (
                                <Button asChild variant="outline">
                                    <a
                                        href={`${tenant.public_url}/yachts/${yacht.slug}`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <ExternalLink className="me-2 size-4" />
                                        Preview public page
                                    </a>
                                </Button>
                            )}
                            <Button asChild>
                                <Link href={`${base}/yachts/${yacht.id}/edit`}>
                                    <Edit className="me-2 size-4" />
                                    Edit yacht
                                </Link>
                            </Button>
                        </>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
                    <div className="space-y-6">
                        <AdminDetailPanel title="Overview">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <Detail label="Status">
                                    <StatusBadge status={yacht.status} />
                                </Detail>
                                <Detail label="Marina">
                                    {yacht.marina ?? 'Not set'}
                                </Detail>
                                <Detail label="Location">
                                    {yacht.location_city}
                                </Detail>
                                <Detail label="Capacity">
                                    {yacht.capacity} guests
                                </Detail>
                            </div>
                            {yacht.description?.en && (
                                <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                                    {yacht.description.en}
                                </p>
                            )}
                        </AdminDetailPanel>

                        <AdminDetailPanel title="Media gallery">
                            <form
                                onSubmit={upload}
                                className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-dashed border-border p-4 sm:p-5 lg:grid-cols-[minmax(18rem,1fr)_minmax(14rem,1fr)] xl:grid-cols-[minmax(18rem,1fr)_minmax(14rem,1fr)_auto]"
                            >
                                <div className="grid min-w-0 gap-2">
                                    <AdminFileUploader
                                        label="Image or video"
                                        value={uploadForm.data.file}
                                        onChange={(file) =>
                                            uploadForm.setData('file', file)
                                        }
                                        error={uploadForm.errors.file}
                                    />
                                    {uploadForm.errors.yacht_id && (
                                        <p className="text-sm text-destructive">
                                            {uploadForm.errors.yacht_id}
                                        </p>
                                    )}
                                </div>
                                <div className="grid min-w-0 gap-2">
                                    <Label>Alt text</Label>
                                    <Input
                                        value={uploadForm.data.alt.en}
                                        onChange={(event) =>
                                            uploadForm.setData('alt', {
                                                en: event.target.value,
                                            })
                                        }
                                        placeholder="Sun deck at anchor"
                                    />
                                    {uploadForm.errors['alt.en'] && (
                                        <p className="text-sm text-destructive">
                                            {uploadForm.errors['alt.en']}
                                        </p>
                                    )}
                                </div>
                                <Button
                                    type="submit"
                                    disabled={
                                        uploadForm.processing ||
                                        uploadForm.data.file === null
                                    }
                                    className="w-full xl:w-auto xl:self-end"
                                >
                                    <ImagePlus className="me-2 size-4" />
                                    Upload
                                </Button>
                            </form>

                            {yacht.media.length === 0 ? (
                                <p className="rounded-xl bg-muted p-5 text-sm text-muted-foreground">
                                    No yacht media yet. Upload gallery images to
                                    make the public yacht page feel complete.
                                </p>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {yacht.media.map((asset) => (
                                        <article
                                            key={asset.id}
                                            className="overflow-hidden rounded-2xl border border-border bg-background"
                                        >
                                            {asset.type === 'image' ? (
                                                <img
                                                    src={asset.url}
                                                    alt={asset.alt?.en ?? ''}
                                                    className="aspect-[4/3] w-full object-cover"
                                                />
                                            ) : (
                                                <video
                                                    src={asset.url}
                                                    className="aspect-[4/3] w-full object-cover"
                                                    controls
                                                />
                                            )}
                                            <div className="space-y-2 p-4">
                                                <p className="truncate text-sm font-medium">
                                                    {asset.original_name ??
                                                        'Media asset'}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {asset.mime_type}
                                                </p>
                                                <AdminConfirmButton
                                                    href={`${base}/media-assets/${asset.id}`}
                                                    message="Delete this media asset?"
                                                    action="delete"
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <Trash2 className="me-2 size-4" />
                                                    Delete
                                                </AdminConfirmButton>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </AdminDetailPanel>
                    </div>

                    <aside className="space-y-6">
                        <AdminDetailPanel title="Specs">
                            <div className="space-y-3">
                                {Object.entries(yacht.specs ?? {}).length ===
                                0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        No specs have been added yet.
                                    </p>
                                ) : (
                                    Object.entries(yacht.specs).map(
                                        ([key, value]) => (
                                            <div
                                                key={key}
                                                className="flex justify-between gap-4 border-b border-border pb-2 text-sm last:border-0"
                                            >
                                                <span className="capitalize text-muted-foreground">
                                                    {key.replaceAll('_', ' ')}
                                                </span>
                                                <span>{value}</span>
                                            </div>
                                        ),
                                    )
                                )}
                            </div>
                        </AdminDetailPanel>

                        <AdminDetailPanel title="Commercial links">
                            <div className="space-y-3">
                                <p className="text-sm text-muted-foreground">
                                    {bookings_count} booking request
                                    {bookings_count === 1 ? '' : 's'} linked to
                                    this yacht.
                                </p>
                                {tariffs.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        No yacht-specific tariffs yet.
                                    </p>
                                ) : (
                                    tariffs.map((tariff) => (
                                        <div
                                            key={tariff.id}
                                            className="rounded-xl border border-border p-3 text-sm"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <span>
                                                    {tariff.name.en}
                                                </span>
                                                <StatusBadge
                                                    status={tariff.status}
                                                />
                                            </div>
                                            <p className="mt-1 text-muted-foreground">
                                                {tariff.currency} {tariff.price}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </AdminDetailPanel>
                    </aside>
                </div>
            </FadeIn>
        </>
    );
}

function Detail({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-xl border border-border bg-background px-4 py-3">
            <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                {label}
            </p>
            <div className="mt-1 font-medium">{children}</div>
        </div>
    );
}
