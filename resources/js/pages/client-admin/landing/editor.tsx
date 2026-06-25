import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    Eye,
    Globe2,
    GripVertical,
    Plus,
    Save,
    Send,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminConfirmDialog } from '@/components/admin/admin-confirm-dialog';
import { AdminFileUploader } from '@/components/admin/admin-file-uploader';
import { CrudPageHeader } from '@/components/admin/crud-page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

type Tenant = {
    name: string;
    slug: string;
    branding: {
        palette?: string;
    };
};

type LocalizedText = Record<string, string>;

type LandingSettings = {
    media_type?: 'image' | 'video';
    background_media_id?: number | null;
    primary_media_id?: number | null;
    inset_media_id?: number | null;
    map_media_id?: number | null;
    cta_label?: LocalizedText;
    cta_href?: string;
    secondary_cta_label?: LocalizedText;
    secondary_cta_href?: string;
    media_side?: 'start' | 'end';
    overlay_strength?: number;
    selected_service_ids?: number[];
    selected_tariff_ids?: number[];
    testimonials?: Array<{
        quote: LocalizedText;
        author: string;
        detail?: string;
    }>;
    faqs?: Array<{
        question: LocalizedText;
        answer: LocalizedText;
    }>;
};

type MediaAsset = {
    id: number;
    type: 'image' | 'video';
    url: string;
    alt?: LocalizedText | null;
    original_name?: string | null;
};

type Palette = {
    name: string;
    primary: string;
    secondary: string;
    accent: string;
    surface: string;
    muted: string;
};

type CatalogueOption = {
    id: number;
    name: LocalizedText;
};

type PageSection = {
    id: number;
    type: string;
    sort_order: number;
    enabled: boolean;
    status: 'draft' | 'published';
    content: Record<string, LocalizedText>;
    settings: LandingSettings;
};

type PageData = {
    id: number;
    slug: string;
    title: LocalizedText;
    status: 'draft' | 'published';
    sections: PageSection[];
};

type Props = {
    errors?: Record<string, string>;
    tenant: Tenant;
    page: PageData;
    locales: string[];
    rtl_locales: string[];
    palettes: Record<string, Palette>;
    media_assets: MediaAsset[];
    services: CatalogueOption[];
    tariffs: CatalogueOption[];
    preview_url: string;
};

type EditorFormData = {
    page: {
        title: LocalizedText;
        status: 'draft' | 'published';
    };
    branding: {
        palette: string;
    };
    sections: PageSection[];
};

const sectionLabels: Record<string, string> = {
    hero: 'Hero',
    yacht_carousel: 'Yacht carousel',
    destination: 'Destination',
    sailing_map_intro: 'Sailing map intro',
    amenities: 'Amenities',
    addons: 'Add-ons',
    tariffs: 'Tariffs',
    testimonials: 'Testimonials',
    faq: 'FAQ',
    contact_cta: 'Contact CTA',
};

const editableFields = ['eyebrow', 'title', 'description'] as const;

function labelFor(sectionType: string): string {
    return sectionLabels[sectionType] ?? sectionType.replaceAll('_', ' ');
}

function fieldValue(
    section: PageSection,
    field: (typeof editableFields)[number],
    locale: string,
): string {
    return section.content[field]?.[locale] ?? '';
}

function localizedSettingValue(
    values: LocalizedText | undefined,
    locale: string,
): string {
    return values?.[locale] ?? '';
}

function optionLabel(option: CatalogueOption, locale: string): string {
    return option.name[locale] ?? option.name.en ?? `#${option.id}`;
}

function hasId(values: number[] | undefined, id: number): boolean {
    return values?.includes(id) ?? false;
}

export default function LandingEditor({
    errors = {},
    tenant,
    page,
    locales,
    rtl_locales,
    palettes,
    media_assets,
    services,
    tariffs,
    preview_url,
}: Props) {
    const base = `/client/${tenant.slug}`;
    const [activeLocale, setActiveLocale] = useState(locales[0] ?? 'en');
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploadAlt, setUploadAlt] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const form = useForm<EditorFormData>({
        page: {
            title: page.title,
            status: page.status,
        },
        branding: {
            palette: tenant.branding.palette ?? 'deep_mediterranean',
        },
        sections: page.sections,
    });

    function updateSection(
        index: number,
        updater: (section: PageSection) => PageSection,
    ): void {
        form.setData(
            'sections',
            form.data.sections.map((section, sectionIndex) =>
                sectionIndex === index ? updater(section) : section,
            ),
        );
    }

    function updateContent(
        index: number,
        field: (typeof editableFields)[number],
        value: string,
    ): void {
        updateSection(index, (section) => ({
            ...section,
            content: {
                ...section.content,
                [field]: {
                    ...(section.content[field] ?? {}),
                    [activeLocale]: value,
                },
            },
        }));
    }

    function updateSetting<K extends keyof LandingSettings>(
        index: number,
        key: K,
        value: LandingSettings[K],
    ): void {
        updateSection(index, (section) => ({
            ...section,
            settings: {
                ...section.settings,
                [key]: value,
            },
        }));
    }

    function updateLocalizedSetting(
        index: number,
        key: 'cta_label' | 'secondary_cta_label',
        value: string,
    ): void {
        updateSection(index, (section) => ({
            ...section,
            settings: {
                ...section.settings,
                [key]: {
                    ...(section.settings[key] ?? {}),
                    [activeLocale]: value,
                },
            },
        }));
    }

    function reorderSections(nextSections: PageSection[]): void {
        form.setData(
            'sections',
            nextSections.map((section, index) => ({
                ...section,
                sort_order: index + 1,
            })),
        );
    }

    function moveSection(index: number, direction: -1 | 1): void {
        const nextIndex = index + direction;

        if (nextIndex < 0 || nextIndex >= form.data.sections.length) {
            return;
        }

        const nextSections = [...form.data.sections];
        const [section] = nextSections.splice(index, 1);

        nextSections.splice(nextIndex, 0, section);
        reorderSections(nextSections);
    }

    function dropSection(index: number): void {
        if (draggedIndex === null || draggedIndex === index) {
            setDraggedIndex(null);

            return;
        }

        const nextSections = [...form.data.sections];
        const [section] = nextSections.splice(draggedIndex, 1);

        nextSections.splice(index, 0, section);
        reorderSections(nextSections);
        setDraggedIndex(null);
    }

    function toggleId(values: number[] | undefined, id: number): number[] {
        if (values?.includes(id)) {
            return values.filter((value) => value !== id);
        }

        return [...(values ?? []), id];
    }

    function mediaById(id?: number | null): MediaAsset | undefined {
        return media_assets.find((asset) => asset.id === id);
    }

    function mediaLabel(asset: MediaAsset): string {
        return asset.original_name ?? `${asset.type} #${asset.id}`;
    }

    function uploadMedia(event?: { preventDefault: () => void }): void {
        event?.preventDefault();

        if (!uploadFile) {
            return;
        }

        const data = new FormData();
        data.append('file', uploadFile);
        data.append('alt[en]', uploadAlt);
        data.append('redirect_to', `${base}/landing`);
        setIsUploading(true);

        router.post(`${base}/media-assets`, data, {
            forceFormData: true,
            preserveScroll: true,
            onFinish: () => setIsUploading(false),
            onSuccess: () => {
                setUploadFile(null);
                setUploadAlt('');
            },
        });
    }

    function deleteMedia(asset: MediaAsset): void {
        router.delete(`${base}/media-assets/${asset.id}`, {
            preserveScroll: true,
        });
    }

    function submit(event: FormEvent): void {
        event.preventDefault();
        form.patch(`${base}/landing`, { preserveScroll: true });
    }

    function publish(): void {
        router.post(`${base}/landing/publish`, {}, { preserveScroll: true });
    }

    return (
        <>
            <Head title={`${tenant.name} — Landing page editor`} />

            <div className="space-y-8">
                <AdminBreadcrumb
                    items={[
                        { label: 'Client admin', href: base },
                        { label: 'Landing page' },
                    ]}
                />

                <CrudPageHeader
                    eyebrow="Guided CMS"
                    title="Landing page editor"
                    description="Edit fixed luxury landing sections per language, preview draft content, and publish the public tenant homepage."
                    actions={
                        <div className="flex flex-wrap gap-2">
                            <Button asChild variant="outline">
                                <Link href={preview_url}>
                                    <Eye className="me-2 size-4" aria-hidden />
                                    Preview draft
                                </Link>
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={publish}
                            >
                                <Send className="me-2 size-4" aria-hidden />
                                Publish
                            </Button>
                        </div>
                    }
                />

                <form onSubmit={submit} className="space-y-6">
                    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <h2 className="font-display text-2xl font-medium">
                                    Page settings
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    The editor is intentionally structured: no
                                    free-form builder blocks, only approved
                                    homepage sections.
                                </p>
                            </div>
                            <Badge variant="outline" className="capitalize">
                                {form.data.page.status}
                            </Badge>
                        </div>

                        <div className="mt-6 grid gap-5 lg:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="page_title">
                                    Page title ({activeLocale})
                                </Label>
                                <Input
                                    id="page_title"
                                    value={
                                        form.data.page.title[activeLocale] ?? ''
                                    }
                                    onChange={(event) =>
                                        form.setData('page', {
                                            ...form.data.page,
                                            title: {
                                                ...form.data.page.title,
                                                [activeLocale]:
                                                    event.target.value,
                                            },
                                        })
                                    }
                                    required={activeLocale === 'en'}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select
                                    value={form.data.page.status}
                                    onValueChange={(value) =>
                                        form.setData('page', {
                                            ...form.data.page,
                                            status: value as
                                                | 'draft'
                                                | 'published',
                                        })
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">
                                            Draft
                                        </SelectItem>
                                        <SelectItem value="published">
                                            Published
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <h2 className="font-display text-2xl font-medium">
                                    Premium palette
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Choose a controlled luxury colour system for
                                    the tenant landing page.
                                </p>
                            </div>
                            <Badge variant="outline">
                                {palettes[form.data.branding.palette]?.name ??
                                    'Palette'}
                            </Badge>
                        </div>
                        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                            {Object.entries(palettes).map(([key, palette]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() =>
                                        form.setData('branding', {
                                            palette: key,
                                        })
                                    }
                                    className={cn(
                                        'rounded-2xl border p-4 text-left transition-colors',
                                        form.data.branding.palette === key
                                            ? 'border-primary bg-primary/5'
                                            : 'border-border hover:border-primary/50',
                                    )}
                                >
                                    <span className="font-medium">
                                        {palette.name}
                                    </span>
                                    <span className="mt-3 flex gap-2">
                                        {[
                                            palette.primary,
                                            palette.secondary,
                                            palette.accent,
                                            palette.surface,
                                        ].map((colour) => (
                                            <span
                                                key={colour}
                                                className="size-7 rounded-full border border-black/10"
                                                style={{
                                                    backgroundColor: colour,
                                                }}
                                            />
                                        ))}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <h2 className="font-display text-2xl font-medium">
                                    Media library
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Upload premium section images. Hero sections
                                    may also use MP4/WebM video.
                                </p>
                            </div>
                            <div className="grid w-full min-w-0 gap-3 sm:max-w-md lg:w-96">
                                <AdminFileUploader
                                    label="Image or video"
                                    value={uploadFile}
                                    onChange={setUploadFile}
                                    error={
                                        typeof errors.file === 'string'
                                            ? errors.file
                                            : undefined
                                    }
                                />
                                <Input
                                    value={uploadAlt}
                                    onChange={(event) =>
                                        setUploadAlt(event.target.value)
                                    }
                                    placeholder="Alt text"
                                />
                                <Button
                                    type="button"
                                    onClick={() => uploadMedia()}
                                    disabled={!uploadFile || isUploading}
                                >
                                    <Upload
                                        className="me-2 size-4"
                                        aria-hidden
                                    />
                                    {isUploading
                                        ? 'Uploading...'
                                        : 'Upload media'}
                                </Button>
                            </div>
                        </div>
                        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {media_assets.map((asset) => (
                                <article
                                    key={asset.id}
                                    className="overflow-hidden rounded-2xl border border-border bg-background"
                                >
                                    <div className="aspect-video bg-muted">
                                        {asset.type === 'video' ? (
                                            <video
                                                src={asset.url}
                                                className="size-full object-cover"
                                                muted
                                            />
                                        ) : (
                                            <img
                                                src={asset.url}
                                                alt={asset.alt?.en ?? ''}
                                                className="size-full object-cover"
                                                loading="lazy"
                                            />
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between gap-2 p-3 text-xs">
                                        <span className="truncate">
                                            {asset.original_name ??
                                                `${asset.type} #${asset.id}`}
                                        </span>
                                        <AdminConfirmDialog
                                            description="Delete this media asset from the tenant library?"
                                            confirmLabel="Delete media"
                                            action="delete"
                                            variant="ghost"
                                            size="icon"
                                            onConfirm={() => deleteMedia(asset)}
                                            aria-label="Delete media"
                                        >
                                            <Trash2
                                                className="size-4"
                                                aria-hidden
                                            />
                                        </AdminConfirmDialog>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex flex-wrap items-center gap-2">
                            <Globe2
                                className="me-1 size-4 text-muted-foreground"
                                aria-hidden
                            />
                            {locales.map((locale) => (
                                <button
                                    key={locale}
                                    type="button"
                                    onClick={() => setActiveLocale(locale)}
                                    className={cn(
                                        'rounded-full border px-4 py-2 text-sm font-medium uppercase transition-colors',
                                        activeLocale === locale
                                            ? 'border-yls-teal bg-yls-teal text-white'
                                            : 'border-border bg-background text-muted-foreground hover:border-yls-teal/50 hover:text-foreground',
                                    )}
                                >
                                    {locale}
                                    {rtl_locales.includes(locale) && (
                                        <span className="ms-2 text-xs normal-case">
                                            RTL
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4">
                        {form.data.sections.map((section, index) => (
                            <article
                                key={section.id}
                                draggable
                                onDragStart={() => setDraggedIndex(index)}
                                onDragOver={(event) => event.preventDefault()}
                                onDrop={() => dropSection(index)}
                                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                            >
                                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="font-display text-2xl font-medium capitalize">
                                                {labelFor(section.type)}
                                            </h2>
                                            <Badge
                                                variant={
                                                    section.status ===
                                                    'published'
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                                className="capitalize"
                                            >
                                                {section.status}
                                            </Badge>
                                        </div>
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            Section type:{' '}
                                            <code>{section.type}</code>
                                            <span className="ms-3 inline-flex items-center gap-1">
                                                <GripVertical
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                                Position {index + 1}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() =>
                                                moveSection(index, -1)
                                            }
                                            disabled={index === 0}
                                            aria-label="Move section up"
                                        >
                                            <ArrowUp
                                                className="size-4"
                                                aria-hidden
                                            />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() =>
                                                moveSection(index, 1)
                                            }
                                            disabled={
                                                index ===
                                                form.data.sections.length - 1
                                            }
                                            aria-label="Move section down"
                                        >
                                            <ArrowDown
                                                className="size-4"
                                                aria-hidden
                                            />
                                        </Button>
                                        <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                                            <Checkbox
                                                checked={section.enabled}
                                                onCheckedChange={(checked) =>
                                                    updateSection(
                                                        index,
                                                        (item) => ({
                                                            ...item,
                                                            enabled:
                                                                checked ===
                                                                true,
                                                        }),
                                                    )
                                                }
                                            />
                                            Enabled
                                        </label>
                                    </div>
                                </div>

                                <div
                                    className={cn(
                                        'mt-6 grid gap-5 lg:grid-cols-2',
                                        rtl_locales.includes(activeLocale) &&
                                            'text-right',
                                    )}
                                    dir={
                                        rtl_locales.includes(activeLocale)
                                            ? 'rtl'
                                            : 'ltr'
                                    }
                                >
                                    {editableFields.map((field) => (
                                        <div
                                            key={field}
                                            className={cn(
                                                'space-y-2',
                                                field === 'description' &&
                                                    'lg:col-span-2',
                                            )}
                                        >
                                            <Label
                                                htmlFor={`${section.id}_${field}_${activeLocale}`}
                                                className="capitalize"
                                            >
                                                {field} ({activeLocale})
                                            </Label>
                                            {field === 'description' ? (
                                                <textarea
                                                    id={`${section.id}_${field}_${activeLocale}`}
                                                    rows={4}
                                                    value={fieldValue(
                                                        section,
                                                        field,
                                                        activeLocale,
                                                    )}
                                                    onChange={(event) =>
                                                        updateContent(
                                                            index,
                                                            field,
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="flex min-h-[110px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                                />
                                            ) : (
                                                <Input
                                                    id={`${section.id}_${field}_${activeLocale}`}
                                                    value={fieldValue(
                                                        section,
                                                        field,
                                                        activeLocale,
                                                    )}
                                                    onChange={(event) =>
                                                        updateContent(
                                                            index,
                                                            field,
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-6 space-y-5 border-t border-border pt-6">
                                    {(section.type === 'hero' ||
                                        section.type === 'contact_cta') && (
                                        <div className="grid gap-4 lg:grid-cols-3">
                                            {section.type === 'hero' && (
                                                <div className="space-y-2">
                                                    <Label>
                                                        Hero media type
                                                    </Label>
                                                    <Select
                                                        value={
                                                            section.settings
                                                                .media_type ??
                                                            'image'
                                                        }
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            updateSetting(
                                                                index,
                                                                'media_type',
                                                                value as
                                                                    | 'image'
                                                                    | 'video',
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="image">
                                                                Image
                                                            </SelectItem>
                                                            <SelectItem value="video">
                                                                Video
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            )}
                                            <div className="space-y-2">
                                                <Label>Background media</Label>
                                                <Select
                                                    value={String(
                                                        section.settings
                                                            .background_media_id ??
                                                            '__none',
                                                    )}
                                                    onValueChange={(value) =>
                                                        updateSetting(
                                                            index,
                                                            'background_media_id',
                                                            value !== '__none'
                                                                ? Number(value)
                                                                : null,
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Use demo fallback" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="__none">
                                                            Use demo fallback
                                                        </SelectItem>
                                                        {media_assets
                                                            .filter((asset) =>
                                                                section.type ===
                                                                    'hero' &&
                                                                section.settings
                                                                    .media_type ===
                                                                    'video'
                                                                    ? asset.type ===
                                                                      'video'
                                                                    : asset.type ===
                                                                      'image',
                                                            )
                                                            .map((asset) => (
                                                                <SelectItem
                                                                    key={
                                                                        asset.id
                                                                    }
                                                                    value={String(
                                                                        asset.id,
                                                                    )}
                                                                    textValue={mediaLabel(
                                                                        asset,
                                                                    )}
                                                                >
                                                                    <MediaOptionLabel
                                                                        asset={
                                                                            asset
                                                                        }
                                                                        label={mediaLabel(
                                                                            asset,
                                                                        )}
                                                                    />
                                                                </SelectItem>
                                                            ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            {mediaById(
                                                section.settings
                                                    .background_media_id,
                                            ) && (
                                                <div className="overflow-hidden rounded-xl border border-border">
                                                    {mediaById(
                                                        section.settings
                                                            .background_media_id,
                                                    )?.type === 'video' ? (
                                                        <video
                                                            src={
                                                                mediaById(
                                                                    section
                                                                        .settings
                                                                        .background_media_id,
                                                                )?.url
                                                            }
                                                            className="aspect-video w-full object-cover"
                                                            muted
                                                        />
                                                    ) : (
                                                        <img
                                                            src={
                                                                mediaById(
                                                                    section
                                                                        .settings
                                                                        .background_media_id,
                                                                )?.url
                                                            }
                                                            alt=""
                                                            className="aspect-video w-full object-cover"
                                                        />
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {section.type === 'destination' && (
                                        <div className="grid gap-4 lg:grid-cols-3">
                                            {[
                                                [
                                                    'primary_media_id',
                                                    'Primary image',
                                                ],
                                                [
                                                    'inset_media_id',
                                                    'Inset image',
                                                ],
                                            ].map(([key, label]) => (
                                                <div
                                                    key={key}
                                                    className="space-y-2"
                                                >
                                                    <Label>{label}</Label>
                                                    <Select
                                                        value={String(
                                                            section.settings[
                                                                key as keyof LandingSettings
                                                            ] ?? '__none',
                                                        )}
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            updateSetting(
                                                                index,
                                                                key as keyof LandingSettings,
                                                                (value !==
                                                                '__none'
                                                                    ? Number(
                                                                          value,
                                                                      )
                                                                    : null) as never,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Use demo fallback" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="__none">
                                                                Use demo
                                                                fallback
                                                            </SelectItem>
                                                            {media_assets
                                                                .filter(
                                                                    (asset) =>
                                                                        asset.type ===
                                                                        'image',
                                                                )
                                                                .map(
                                                                    (asset) => (
                                                                        <SelectItem
                                                                            key={
                                                                                asset.id
                                                                            }
                                                                            value={String(
                                                                                asset.id,
                                                                            )}
                                                                            textValue={mediaLabel(
                                                                                asset,
                                                                            )}
                                                                        >
                                                                            <MediaOptionLabel
                                                                                asset={
                                                                                    asset
                                                                                }
                                                                                label={mediaLabel(
                                                                                    asset,
                                                                                )}
                                                                            />
                                                                        </SelectItem>
                                                                    ),
                                                                )}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            ))}
                                            <div className="space-y-2">
                                                <Label>Media side</Label>
                                                <Select
                                                    value={
                                                        section.settings
                                                            .media_side ??
                                                        'start'
                                                    }
                                                    onValueChange={(value) =>
                                                        updateSetting(
                                                            index,
                                                            'media_side',
                                                            value as
                                                                | 'start'
                                                                | 'end',
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="start">
                                                            Start
                                                        </SelectItem>
                                                        <SelectItem value="end">
                                                            End
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    )}

                                    {section.type === 'sailing_map_intro' && (
                                        <div className="space-y-2">
                                            <Label>Map / route image</Label>
                                            <Select
                                                value={String(
                                                    section.settings
                                                        .map_media_id ??
                                                        '__none',
                                                )}
                                                onValueChange={(value) =>
                                                    updateSetting(
                                                        index,
                                                        'map_media_id',
                                                        value !== '__none'
                                                            ? Number(value)
                                                            : null,
                                                    )
                                                }
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Use demo fallback" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="__none">
                                                        Use demo fallback
                                                    </SelectItem>
                                                    {media_assets
                                                        .filter(
                                                            (asset) =>
                                                                asset.type ===
                                                                'image',
                                                        )
                                                        .map((asset) => (
                                                            <SelectItem
                                                                key={asset.id}
                                                                value={String(
                                                                    asset.id,
                                                                )}
                                                                textValue={mediaLabel(
                                                                    asset,
                                                                )}
                                                            >
                                                                <MediaOptionLabel
                                                                    asset={
                                                                        asset
                                                                    }
                                                                    label={mediaLabel(
                                                                        asset,
                                                                    )}
                                                                />
                                                            </SelectItem>
                                                        ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    {(section.type === 'amenities' ||
                                        section.type === 'addons') && (
                                        <div className="space-y-3">
                                            <Label>Services to feature</Label>
                                            <div className="grid gap-2 md:grid-cols-2">
                                                {services.map((service) => (
                                                    <label
                                                        key={service.id}
                                                        className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm"
                                                    >
                                                        <Checkbox
                                                            checked={hasId(
                                                                section.settings
                                                                    .selected_service_ids,
                                                                service.id,
                                                            )}
                                                            onCheckedChange={() =>
                                                                updateSetting(
                                                                    index,
                                                                    'selected_service_ids',
                                                                    toggleId(
                                                                        section
                                                                            .settings
                                                                            .selected_service_ids,
                                                                        service.id,
                                                                    ),
                                                                )
                                                            }
                                                        />
                                                        {optionLabel(
                                                            service,
                                                            activeLocale,
                                                        )}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {section.type === 'tariffs' && (
                                        <div className="space-y-3">
                                            <Label>Tariffs to feature</Label>
                                            <div className="grid gap-2 md:grid-cols-2">
                                                {tariffs.map((tariff) => (
                                                    <label
                                                        key={tariff.id}
                                                        className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm"
                                                    >
                                                        <Checkbox
                                                            checked={hasId(
                                                                section.settings
                                                                    .selected_tariff_ids,
                                                                tariff.id,
                                                            )}
                                                            onCheckedChange={() =>
                                                                updateSetting(
                                                                    index,
                                                                    'selected_tariff_ids',
                                                                    toggleId(
                                                                        section
                                                                            .settings
                                                                            .selected_tariff_ids,
                                                                        tariff.id,
                                                                    ),
                                                                )
                                                            }
                                                        />
                                                        {optionLabel(
                                                            tariff,
                                                            activeLocale,
                                                        )}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {section.type === 'testimonials' && (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between gap-4">
                                                <Label>Testimonials</Label>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() =>
                                                        updateSetting(
                                                            index,
                                                            'testimonials',
                                                            [
                                                                ...(section
                                                                    .settings
                                                                    .testimonials ??
                                                                    []),
                                                                {
                                                                    quote: {
                                                                        [activeLocale]:
                                                                            '',
                                                                    },
                                                                    author: '',
                                                                    detail: '',
                                                                },
                                                            ],
                                                        )
                                                    }
                                                >
                                                    <Plus
                                                        className="me-2 size-4"
                                                        aria-hidden
                                                    />
                                                    Add testimonial
                                                </Button>
                                            </div>
                                            {(
                                                section.settings.testimonials ??
                                                []
                                            ).map(
                                                (
                                                    testimonial,
                                                    testimonialIndex,
                                                ) => (
                                                    <div
                                                        key={testimonialIndex}
                                                        className="grid gap-3 rounded-xl border border-border p-4 lg:grid-cols-2"
                                                    >
                                                        <textarea
                                                            value={localizedSettingValue(
                                                                testimonial.quote,
                                                                activeLocale,
                                                            )}
                                                            onChange={(
                                                                event,
                                                            ) => {
                                                                const testimonials =
                                                                    [
                                                                        ...(section
                                                                            .settings
                                                                            .testimonials ??
                                                                            []),
                                                                    ];
                                                                testimonials[
                                                                    testimonialIndex
                                                                ] = {
                                                                    ...testimonial,
                                                                    quote: {
                                                                        ...testimonial.quote,
                                                                        [activeLocale]:
                                                                            event
                                                                                .target
                                                                                .value,
                                                                    },
                                                                };
                                                                updateSetting(
                                                                    index,
                                                                    'testimonials',
                                                                    testimonials,
                                                                );
                                                            }}
                                                            rows={3}
                                                            placeholder={`Quote (${activeLocale})`}
                                                            className="rounded-md border border-input bg-background px-3 py-2 text-sm lg:col-span-2"
                                                        />
                                                        <Input
                                                            value={
                                                                testimonial.author
                                                            }
                                                            onChange={(
                                                                event,
                                                            ) => {
                                                                const testimonials =
                                                                    [
                                                                        ...(section
                                                                            .settings
                                                                            .testimonials ??
                                                                            []),
                                                                    ];
                                                                testimonials[
                                                                    testimonialIndex
                                                                ] = {
                                                                    ...testimonial,
                                                                    author: event
                                                                        .target
                                                                        .value,
                                                                };
                                                                updateSetting(
                                                                    index,
                                                                    'testimonials',
                                                                    testimonials,
                                                                );
                                                            }}
                                                            placeholder="Author"
                                                        />
                                                        <div className="flex gap-2">
                                                            <Input
                                                                value={
                                                                    testimonial.detail ??
                                                                    ''
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) => {
                                                                    const testimonials =
                                                                        [
                                                                            ...(section
                                                                                .settings
                                                                                .testimonials ??
                                                                                []),
                                                                        ];
                                                                    testimonials[
                                                                        testimonialIndex
                                                                    ] = {
                                                                        ...testimonial,
                                                                        detail: event
                                                                            .target
                                                                            .value,
                                                                    };
                                                                    updateSetting(
                                                                        index,
                                                                        'testimonials',
                                                                        testimonials,
                                                                    );
                                                                }}
                                                                placeholder="Detail"
                                                            />
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    updateSetting(
                                                                        index,
                                                                        'testimonials',
                                                                        (
                                                                            section
                                                                                .settings
                                                                                .testimonials ??
                                                                            []
                                                                        ).filter(
                                                                            (
                                                                                _,
                                                                                itemIndex,
                                                                            ) =>
                                                                                itemIndex !==
                                                                                testimonialIndex,
                                                                        ),
                                                                    )
                                                                }
                                                            >
                                                                <X
                                                                    className="size-4"
                                                                    aria-hidden
                                                                />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    )}

                                    {section.type === 'faq' && (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between gap-4">
                                                <Label>FAQ questions</Label>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() =>
                                                        updateSetting(
                                                            index,
                                                            'faqs',
                                                            [
                                                                ...(section
                                                                    .settings
                                                                    .faqs ??
                                                                    []),
                                                                {
                                                                    question: {
                                                                        [activeLocale]:
                                                                            '',
                                                                    },
                                                                    answer: {
                                                                        [activeLocale]:
                                                                            '',
                                                                    },
                                                                },
                                                            ],
                                                        )
                                                    }
                                                >
                                                    <Plus
                                                        className="me-2 size-4"
                                                        aria-hidden
                                                    />
                                                    Add question
                                                </Button>
                                            </div>
                                            {(section.settings.faqs ?? []).map(
                                                (faq, faqIndex) => (
                                                    <div
                                                        key={faqIndex}
                                                        className="grid gap-3 rounded-xl border border-border p-4"
                                                    >
                                                        <Input
                                                            value={localizedSettingValue(
                                                                faq.question,
                                                                activeLocale,
                                                            )}
                                                            onChange={(
                                                                event,
                                                            ) => {
                                                                const faqs = [
                                                                    ...(section
                                                                        .settings
                                                                        .faqs ??
                                                                        []),
                                                                ];
                                                                faqs[faqIndex] =
                                                                    {
                                                                        ...faq,
                                                                        question:
                                                                            {
                                                                                ...faq.question,
                                                                                [activeLocale]:
                                                                                    event
                                                                                        .target
                                                                                        .value,
                                                                            },
                                                                    };
                                                                updateSetting(
                                                                    index,
                                                                    'faqs',
                                                                    faqs,
                                                                );
                                                            }}
                                                            placeholder={`Question (${activeLocale})`}
                                                        />
                                                        <textarea
                                                            value={localizedSettingValue(
                                                                faq.answer,
                                                                activeLocale,
                                                            )}
                                                            onChange={(
                                                                event,
                                                            ) => {
                                                                const faqs = [
                                                                    ...(section
                                                                        .settings
                                                                        .faqs ??
                                                                        []),
                                                                ];
                                                                faqs[faqIndex] =
                                                                    {
                                                                        ...faq,
                                                                        answer: {
                                                                            ...faq.answer,
                                                                            [activeLocale]:
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    };
                                                                updateSetting(
                                                                    index,
                                                                    'faqs',
                                                                    faqs,
                                                                );
                                                            }}
                                                            rows={3}
                                                            placeholder={`Answer (${activeLocale})`}
                                                            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                updateSetting(
                                                                    index,
                                                                    'faqs',
                                                                    (
                                                                        section
                                                                            .settings
                                                                            .faqs ??
                                                                        []
                                                                    ).filter(
                                                                        (
                                                                            _,
                                                                            itemIndex,
                                                                        ) =>
                                                                            itemIndex !==
                                                                            faqIndex,
                                                                    ),
                                                                )
                                                            }
                                                        >
                                                            <Trash2
                                                                className="me-2 size-4"
                                                                aria-hidden
                                                            />
                                                            Remove question
                                                        </Button>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    )}

                                    {(section.type === 'hero' ||
                                        section.type === 'contact_cta') && (
                                        <div className="grid gap-4 lg:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label>
                                                    Primary CTA ({activeLocale})
                                                </Label>
                                                <Input
                                                    value={localizedSettingValue(
                                                        section.settings
                                                            .cta_label,
                                                        activeLocale,
                                                    )}
                                                    onChange={(event) =>
                                                        updateLocalizedSetting(
                                                            index,
                                                            'cta_label',
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Primary CTA link</Label>
                                                <Input
                                                    value={
                                                        section.settings
                                                            .cta_href ?? ''
                                                    }
                                                    onChange={(event) =>
                                                        updateSetting(
                                                            index,
                                                            'cta_href',
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </section>

                    <div className="sticky bottom-4 z-10 flex justify-end">
                        <Button
                            type="submit"
                            size="lg"
                            disabled={form.processing}
                            className="shadow-xl"
                        >
                            <Save className="me-2 size-4" aria-hidden />
                            {form.processing ? 'Saving...' : 'Save draft'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

function MediaOptionLabel({
    asset,
    label,
}: {
    asset: MediaAsset;
    label: string;
}) {
    return (
        <span className="flex min-w-0 items-center gap-2">
            {asset.type === 'image' ? (
                <img
                    src={asset.url}
                    alt=""
                    className="size-8 shrink-0 rounded-md border border-border object-cover"
                    loading="lazy"
                />
            ) : (
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-[10px] font-medium text-muted-foreground uppercase">
                    Vid
                </span>
            )}
            <span className="truncate">{label}</span>
        </span>
    );
}
