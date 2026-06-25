import { Head, useForm } from '@inertiajs/react';
import { ImagePlus, Save, Star, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminConfirmButton } from '@/components/admin/admin-confirm-button';
import { AdminFileUploader } from '@/components/admin/admin-file-uploader';
import { AdminFilterBar } from '@/components/admin/admin-filter-bar';
import { AdminPagination } from '@/components/admin/admin-pagination';
import type {
    PaginationLink,
    PaginationMeta,
} from '@/components/admin/admin-pagination';
import { AdminSearchInput } from '@/components/admin/admin-search-input';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { EmptyState } from '@/components/admin/empty-state';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type MediaAsset = {
    id: number;
    type: string;
    url: string;
    alt?: Record<string, string> | null;
    caption?: string | null;
    yacht_id?: number | null;
    yacht_name?: string | null;
    mime_type?: string | null;
    size?: number | null;
    original_name?: string | null;
    sort_order: number;
    featured: boolean;
};

type YachtOption = {
    id: number;
    name: string;
};

type Props = {
    tenant: { name: string; slug: string };
    assets: {
        data: MediaAsset[];
        links: PaginationLink[];
        meta: PaginationMeta;
    };
    filters: {
        type?: string | null;
        yacht_id?: string | null;
        search?: string | null;
    };
    yachts: YachtOption[];
};

function bytes(value?: number | null): string {
    if (!value) {
        return 'Unknown size';
    }

    return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

type MediaAssetForm = {
    yacht_id: string;
    alt: { en: string };
    caption: string;
    sort_order: string;
    featured: boolean;
};

export default function ClientAdminMediaAssetsIndex({
    tenant,
    assets,
    filters,
    yachts,
}: Props) {
    const base = `/client/${tenant.slug}`;
    const form = useForm({
        file: null as File | null,
        yacht_id: '',
        alt: { en: '' },
        caption: '',
        redirect_to: `${base}/media-assets`,
    });

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        form.post(`${base}/media-assets`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <>
            <Head title={`${tenant.name} — Media library`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Media library' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Fleet"
                    title="Media library"
                    description="Upload, review, assign, and clean up tenant and yacht media. Files are stored locally now and ready for S3-style storage later."
                />

                <form
                    onSubmit={submit}
                    className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5 xl:grid-cols-[minmax(18rem,1fr)_minmax(12rem,14rem)_minmax(14rem,1fr)_minmax(14rem,1fr)_auto]"
                >
                    <AdminFileUploader
                        value={form.data.file}
                        onChange={(file) => form.setData('file', file)}
                        error={form.errors.file}
                    />
                    <div className="grid gap-2">
                        <Label>Yacht optional</Label>
                        <select
                            value={form.data.yacht_id}
                            onChange={(event) =>
                                form.setData('yacht_id', event.target.value)
                            }
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">Tenant-level</option>
                            {yachts.map((yacht) => (
                                <option key={yacht.id} value={yacht.id}>
                                    {yacht.name}
                                </option>
                            ))}
                        </select>
                        {form.errors.yacht_id && (
                            <p className="text-sm text-destructive">
                                {form.errors.yacht_id}
                            </p>
                        )}
                    </div>
                    <div className="grid gap-2">
                        <Label>Alt text</Label>
                        <Input
                            value={form.data.alt.en}
                            onChange={(event) =>
                                form.setData('alt', { en: event.target.value })
                            }
                            placeholder="Yacht stern at sunset"
                        />
                        {form.errors['alt.en'] && (
                            <p className="text-sm text-destructive">
                                {form.errors['alt.en']}
                            </p>
                        )}
                    </div>
                    <div className="grid gap-2">
                        <Label>Caption optional</Label>
                        <Input
                            value={form.data.caption}
                            onChange={(event) =>
                                form.setData('caption', event.target.value)
                            }
                            placeholder="Mediterranean swim stop"
                        />
                        {form.errors.caption && (
                            <p className="text-sm text-destructive">
                                {form.errors.caption}
                            </p>
                        )}
                    </div>
                    <Button
                        type="submit"
                        disabled={form.processing || form.data.file === null}
                        className="w-full xl:w-auto xl:self-end"
                    >
                        <ImagePlus className="me-2 size-4" />
                        Upload
                    </Button>
                </form>

                <AdminFilterBar action={`${base}/media-assets`}>
                    <AdminSearchInput
                        defaultValue={filters.search}
                        placeholder="Search filename, caption, alt text..."
                    />
                    <select
                        name="type"
                        defaultValue={filters.type ?? 'all'}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="all">All media</option>
                        <option value="image">Images</option>
                        <option value="video">Videos</option>
                    </select>
                    <select
                        name="yacht_id"
                        defaultValue={filters.yacht_id ?? 'all'}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="all">All yachts</option>
                        <option value="">Tenant-level only</option>
                        {yachts.map((yacht) => (
                            <option key={yacht.id} value={yacht.id}>
                                {yacht.name}
                            </option>
                        ))}
                    </select>
                </AdminFilterBar>

                {assets.data.length === 0 ? (
                    <EmptyState
                        icon={ImagePlus}
                        title="No media assets"
                        description="Upload images or short videos to use in yacht galleries and landing page sections."
                    />
                ) : (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {assets.data.map((asset) => (
                                <MediaAssetCard
                                    key={asset.id}
                                    base={base}
                                    asset={asset}
                                    yachts={yachts}
                                />
                            ))}
                        </div>
                        <AdminPagination
                            meta={assets.meta}
                            links={assets.links}
                        />
                    </>
                )}
            </div>
        </>
    );
}

function MediaAssetCard({
    base,
    asset,
    yachts,
}: {
    base: string;
    asset: MediaAsset;
    yachts: YachtOption[];
}) {
    const form = useForm<MediaAssetForm>({
        yacht_id: asset.yacht_id ? String(asset.yacht_id) : '',
        alt: { en: asset.alt?.en ?? '' },
        caption: asset.caption ?? '',
        sort_order: String(asset.sort_order ?? 0),
        featured: asset.featured,
    });

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        form.patch(`${base}/media-assets/${asset.id}`, {
            preserveScroll: true,
        });
    }

    return (
        <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="relative">
                {asset.type === 'image' ? (
                    <img
                        src={asset.url}
                        alt={asset.alt?.en ?? ''}
                        className="aspect-[4/3] w-full object-cover"
                    />
                ) : (
                    <video
                        src={asset.url}
                        controls
                        className="aspect-[4/3] w-full object-cover"
                    />
                )}
                {asset.featured && (
                    <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-yls-gold px-3 py-1 text-xs font-semibold text-yls-ink shadow-sm">
                        <Star className="me-1 size-3" aria-hidden />
                        Featured
                    </span>
                )}
            </div>
            <form onSubmit={submit} className="space-y-3 p-4">
                <div>
                    <p className="truncate text-sm font-medium">
                        {asset.original_name ?? 'Media'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {asset.yacht_name ?? 'Tenant-level media'} ·{' '}
                        {bytes(asset.size)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {asset.mime_type}
                    </p>
                </div>

                <div className="grid gap-2">
                    <Label>Assign to yacht</Label>
                    <select
                        value={form.data.yacht_id}
                        onChange={(event) =>
                            form.setData('yacht_id', event.target.value)
                        }
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="">Tenant-level</option>
                        {yachts.map((yacht) => (
                            <option key={yacht.id} value={yacht.id}>
                                {yacht.name}
                            </option>
                        ))}
                    </select>
                    {form.errors.yacht_id && (
                        <p className="text-sm text-destructive">
                            {form.errors.yacht_id}
                        </p>
                    )}
                </div>

                <div className="grid gap-2">
                    <Label>Alt text</Label>
                    <Input
                        value={form.data.alt.en}
                        onChange={(event) =>
                            form.setData('alt', { en: event.target.value })
                        }
                    />
                    {form.errors['alt.en'] && (
                        <p className="text-sm text-destructive">
                            {form.errors['alt.en']}
                        </p>
                    )}
                </div>

                <div className="grid gap-2">
                    <Label>Caption</Label>
                    <Input
                        value={form.data.caption}
                        onChange={(event) =>
                            form.setData('caption', event.target.value)
                        }
                    />
                    {form.errors.caption && (
                        <p className="text-sm text-destructive">
                            {form.errors.caption}
                        </p>
                    )}
                </div>

                <div className="grid gap-2">
                    <Label>Sort order</Label>
                    <Input
                        type="number"
                        min="0"
                        value={form.data.sort_order}
                        onChange={(event) =>
                            form.setData('sort_order', event.target.value)
                        }
                    />
                    {form.errors.sort_order && (
                        <p className="text-sm text-destructive">
                            {form.errors.sort_order}
                        </p>
                    )}
                </div>

                <label className="flex items-start gap-3 rounded-xl border border-border bg-background p-3 text-sm">
                    <Checkbox
                        checked={form.data.featured}
                        onCheckedChange={(checked) =>
                            form.setData('featured', checked === true)
                        }
                    />
                    <span>
                        <span className="font-medium">Featured image</span>
                        <span className="block text-xs text-muted-foreground">
                            Use first on public yacht cards and galleries.
                        </span>
                    </span>
                </label>

                <div className="flex flex-wrap gap-2">
                    <Button type="submit" size="sm" disabled={form.processing}>
                        <Save className="me-2 size-4" />
                        Save
                    </Button>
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
            </form>
        </article>
    );
}
