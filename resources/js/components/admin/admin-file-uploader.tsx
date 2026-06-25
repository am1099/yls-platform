import { FileVideo, ImageIcon, UploadCloud, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const DEFAULT_ACCEPTED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/webm',
];

type AdminFileUploaderProps = {
    label?: string;
    value: File | null;
    onChange: (file: File | null) => void;
    error?: string;
    helpText?: string;
    acceptedFileTypes?: string[];
    maxFileSize?: string;
    disabled?: boolean;
    className?: string;
};

function parseMaxBytes(maxFileSize: string): number {
    const match = /^([\d.]+)\s*(kb|mb|gb)?$/i.exec(maxFileSize.trim());

    if (!match) {
        return 50 * 1024 * 1024;
    }

    const amount = Number.parseFloat(match[1]);
    const unit = (match[2] ?? 'mb').toLowerCase();
    const multiplier =
        unit === 'gb'
            ? 1024 * 1024 * 1024
            : unit === 'kb'
              ? 1024
              : 1024 * 1024;

    return Math.round(amount * multiplier);
}

function formatBytes(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(0)} KB`;
    }

    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function shortTypeHint(acceptedFileTypes: string[]): string {
    const labels = acceptedFileTypes
        .map((type) => type.split('/')[1]?.toUpperCase())
        .filter(Boolean);

    return [...new Set(labels)].join(', ');
}

export function AdminFileUploader({
    label = 'File',
    value,
    onChange,
    error,
    helpText,
    acceptedFileTypes = DEFAULT_ACCEPTED_TYPES,
    maxFileSize = '50MB',
    disabled = false,
    className,
}: AdminFileUploaderProps) {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    const maxBytes = parseMaxBytes(maxFileSize);
    const typeHint = shortTypeHint(acceptedFileTypes);

    const previewUrl = useMemo(
        () =>
            value && value.type.startsWith('image/')
                ? URL.createObjectURL(value)
                : null,
        [value],
    );

    useEffect(() => {
        if (!previewUrl) {
            return undefined;
        }

        return () => URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    function validateAndSet(file: File | null): void {
        if (!file) {
            setLocalError(null);
            onChange(null);

            return;
        }

        if (acceptedFileTypes.length > 0 && !acceptedFileTypes.includes(file.type)) {
            setLocalError(`Upload a ${typeHint} file.`);
            onChange(null);

            return;
        }

        if (file.size > maxBytes) {
            setLocalError(`This file is larger than ${formatBytes(maxBytes)}.`);
            onChange(null);

            return;
        }

        setLocalError(null);
        onChange(file);
    }

    function openPicker(): void {
        if (!disabled) {
            inputRef.current?.click();
        }
    }

    const shownError = error ?? localError;

    return (
        <div className={cn('grid min-w-0 gap-2', className)}>
            <Label htmlFor={inputId}>{label}</Label>

            <input
                ref={inputRef}
                id={inputId}
                type="file"
                className="sr-only"
                accept={acceptedFileTypes.join(',')}
                disabled={disabled}
                onChange={(event) => {
                    validateAndSet(event.target.files?.[0] ?? null);
                    event.target.value = '';
                }}
            />

            {value ? (
                <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs sm:flex-row sm:items-center">
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt={value.name}
                            className="size-12 shrink-0 rounded-xl object-cover"
                        />
                    ) : (
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-yls-teal/10 text-yls-teal">
                            {value.type.startsWith('video/') ? (
                                <FileVideo className="size-5" />
                            ) : (
                                <ImageIcon className="size-5" />
                            )}
                        </span>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                            {value.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {formatBytes(value.size)}
                        </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 sm:ms-auto">
                        <button
                            type="button"
                            onClick={openPicker}
                            disabled={disabled}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-yls-teal transition-colors hover:bg-yls-teal/10 disabled:opacity-50"
                        >
                            Replace
                        </button>
                        <button
                            type="button"
                            onClick={() => validateAndSet(null)}
                            disabled={disabled}
                            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                            aria-label="Remove file"
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                </div>
            ) : (
                <div
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    aria-disabled={disabled}
                    onClick={openPicker}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            openPicker();
                        }
                    }}
                    onDragOver={(event) => {
                        event.preventDefault();

                        if (!disabled) {
                            setIsDragging(true);
                        }
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(event) => {
                        event.preventDefault();
                        setIsDragging(false);

                        if (!disabled) {
                            validateAndSet(event.dataTransfer.files?.[0] ?? null);
                        }
                    }}
                    className={cn(
                        'flex min-h-44 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-4 py-6 text-center transition-all sm:px-6 sm:py-7',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yls-teal/40',
                        disabled
                            ? 'cursor-not-allowed opacity-60'
                            : 'cursor-pointer hover:border-yls-teal/40 hover:bg-yls-teal/[0.03]',
                        isDragging &&
                            'border-yls-teal bg-yls-teal/[0.06] ring-2 ring-yls-teal/30',
                    )}
                >
                    <span className="flex size-11 items-center justify-center rounded-full border border-border bg-background text-yls-teal shadow-xs">
                        <UploadCloud className="size-5" />
                    </span>
                    <div className="max-w-xs space-y-0.5">
                        <p className="text-sm text-foreground">
                            <span className="font-semibold text-yls-teal">
                                Click to upload
                            </span>{' '}
                            or drag and drop
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {typeHint} (max. {formatBytes(maxBytes)})
                        </p>
                    </div>
                </div>
            )}

            {helpText && !shownError && (
                <p className="text-xs text-muted-foreground">{helpText}</p>
            )}
            {shownError && <p className="text-sm text-destructive">{shownError}</p>}
        </div>
    );
}
