import { Link } from '@inertiajs/react';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UntitledDateTimePicker } from '@/components/ui/untitled-date-time-picker';
import { CURRENCIES, currencySymbol } from '@/lib/admin-options';
import { cn } from '@/lib/utils';

const adminInputClassName =
    'h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30';

export function AdminHelpText({ children }: { children: ReactNode }) {
    return <p className="text-xs leading-relaxed text-muted-foreground">{children}</p>;
}

export function AdminFormField({
    label,
    description,
    error,
    children,
    className,
}: {
    label: string;
    description?: ReactNode;
    error?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('grid gap-2', className)}>
            <Label>{label}</Label>
            {description && <AdminHelpText>{description}</AdminHelpText>}
            {children}
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

export function AdminTextarea({
    value,
    onChange,
    rows = 4,
    placeholder,
}: {
    value: string;
    onChange: (value: string) => void;
    rows?: number;
    placeholder?: string;
}) {
    return (
        <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={rows}
            placeholder={placeholder}
            className="flex min-h-[110px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
        />
    );
}

export function AdminCurrencySelect({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={adminInputClassName}
        >
            {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                    {currency.label}
                </option>
            ))}
        </select>
    );
}

function sanitizeMoney(value: string): string {
    return value
        .replace(/[^\d.]/g, '')
        .replace(/(\..*)\./g, '$1')
        .replace(/^0+(?=\d)/, '');
}

export function AdminMoneyInput({
    value,
    currency,
    onChange,
    placeholder = '0.00',
}: {
    value: string;
    currency: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    function blur(): void {
        if (value === '') {
            return;
        }

        const numericValue = Number(value);

        onChange(Number.isFinite(numericValue) ? numericValue.toFixed(2) : '');
    }

    return (
        <div className="flex h-11 overflow-hidden rounded-lg border border-input bg-background shadow-xs transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
            <span className="inline-flex min-w-12 items-center justify-center border-e border-input bg-muted/40 px-3 text-sm text-muted-foreground">
                {currencySymbol(currency)}
            </span>
            <input
                inputMode="decimal"
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(sanitizeMoney(event.target.value))}
                onBlur={blur}
                className="min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
        </div>
    );
}

export function AdminNumberInput({
    value,
    onChange,
    min = 1,
    suffix,
}: {
    value: string;
    onChange: (value: string) => void;
    min?: number;
    suffix?: string;
}) {
    return (
        <div className="relative">
            <Input
                inputMode="numeric"
                value={value}
                onChange={(event) =>
                    onChange(event.target.value.replace(/[^\d]/g, ''))
                }
                onBlur={() => {
                    if (value !== '' && Number(value) < min) {
                        onChange(String(min));
                    }
                }}
                className={cn('h-11 rounded-lg', suffix && 'pe-16')}
            />
            {suffix && (
                <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    {suffix}
                </span>
            )}
        </div>
    );
}

export function AdminSwitch({
    checked,
    onChange,
    checkedLabel,
    uncheckedLabel,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    checkedLabel: string;
    uncheckedLabel: string;
}) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={cn(
                'inline-flex w-fit cursor-pointer items-center gap-3 rounded-full border px-3 py-2 text-sm font-medium transition-all hover:animate-pulse hover:shadow-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30',
                checked
                    ? 'border-emerald-600/30 bg-emerald-600/10 text-emerald-800 hover:bg-emerald-600/15 dark:text-emerald-300'
                    : 'border-amber-600/30 bg-amber-500/10 text-amber-800 hover:bg-amber-500/15 dark:text-amber-300',
            )}
            aria-pressed={checked}
        >
            <span
                className={cn(
                    'size-4 rounded-full transition-colors',
                    checked ? 'bg-emerald-600' : 'bg-amber-600',
                )}
                aria-hidden
            />
            {checked ? checkedLabel : uncheckedLabel}
        </button>
    );
}

export function AdminDateTimePicker({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    return <UntitledDateTimePicker value={value} onChange={onChange} />;
}

export type MultiSelectOption = {
    value: string;
    label: string;
    description?: string;
};

export function AdminMultiSelect({
    options,
    value,
    onChange,
    emptyMessage,
}: {
    options: MultiSelectOption[];
    value: string[];
    onChange: (value: string[]) => void;
    emptyMessage: string;
}) {
    const [query, setQuery] = useState('');
    const selected = options.filter((option) => value.includes(option.value));
    const visible = options.filter((option) =>
        option.label.toLowerCase().includes(query.toLowerCase()),
    );

    function toggle(option: MultiSelectOption): void {
        onChange(
            value.includes(option.value)
                ? value.filter((item) => item !== option.value)
                : [...value, option.value],
        );
    }

    return (
        <div className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-xs">
            <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search services..."
                className="h-11 rounded-lg"
            />
            {selected.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {selected.map((option) => (
                        <Badge
                            key={option.value}
                            variant="secondary"
                            className="gap-2 rounded-full border border-yls-teal/20 bg-yls-teal/10 px-3 py-1 text-yls-ink"
                        >
                            {option.label}
                            <button
                                type="button"
                                onClick={() => toggle(option)}
                                className="rounded-full text-muted-foreground transition-colors hover:text-destructive"
                                aria-label={`Remove ${option.label}`}
                            >
                                <X className="size-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
            <div className="max-h-60 space-y-2 overflow-y-auto rounded-xl border border-border bg-muted/20 p-2">
                {visible.length === 0 ? (
                    <p className="p-3 text-sm text-muted-foreground">
                        {emptyMessage}
                    </p>
                ) : (
                    visible.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => toggle(option)}
                            className={cn(
                                'block w-full rounded-lg border px-3 py-3 text-start text-sm transition-all hover:border-yls-teal/30 hover:bg-background hover:shadow-xs',
                                value.includes(option.value)
                                    ? 'border-yls-teal/40 bg-yls-teal/10'
                                    : 'border-border bg-card',
                            )}
                        >
                            <span className="font-medium">{option.label}</span>
                            {option.description && (
                                <span className="block text-xs text-muted-foreground">
                                    {option.description}
                                </span>
                            )}
                        </button>
                    ))
                )}
            </div>
        </div>
    );
}

export function AdminFormActions({
    cancelHref,
    processing,
    children,
}: {
    cancelHref: string;
    processing: boolean;
    children: ReactNode;
}) {
    return (
        <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-3 border-t border-border bg-background/95 py-4 backdrop-blur sm:flex-row sm:justify-end">
            <Button asChild variant="outline" type="button">
                <Link href={cancelHref}>Cancel</Link>
            </Button>
            <Button type="submit" disabled={processing}>
                {children}
            </Button>
        </div>
    );
}
