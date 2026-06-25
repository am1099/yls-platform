import { usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const locales = [
    { code: 'en', label: 'English', flag: 'gb' },
    { code: 'es', label: 'Español', flag: 'es' },
    { code: 'ru', label: 'Русский', flag: 'ru' },
    { code: 'ar', label: 'العربية', flag: 'sa' },
    { code: 'fr', label: 'Français', flag: 'fr' },
] as const;

const localeCodes: string[] = locales.map((item) => item.code);

type LanguageSwitcherProps = {
    variant?: 'default' | 'ghost' | 'public';
    className?: string;
};

export function LanguageSwitcher({
    variant = 'default',
    className,
}: LanguageSwitcherProps) {
    const { locale } = usePage().props as { locale: string };
    const active = locales.find((item) => item.code === locale) ?? locales[0];

    function localizedHref(nextLocale: string): string {
        if (typeof window === 'undefined') {
            return nextLocale === 'en' ? '/' : `/${nextLocale}`;
        }

        const segments = window.location.pathname
            .split('/')
            .filter((segment) => segment.length > 0);
        const queryAndHash = `${window.location.search}${window.location.hash}`;

        if (segments.length > 0 && localeCodes.includes(segments[0])) {
            segments.shift();
        }

        if (nextLocale !== 'en') {
            segments.unshift(nextLocale);
        }

        return `/${segments.join('/')}${queryAndHash}`;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant={variant === 'public' ? 'ghost' : 'outline'}
                    size="icon"
                    className={cn(
                        'size-10 rounded-full text-base shadow-sm',
                        variant === 'public' &&
                            'border border-white/25 bg-black/20 text-white hover:bg-white/15 hover:text-white',
                        variant !== 'public' &&
                            'border-public-border bg-public-surface text-public-surface-foreground hover:bg-public-surface-muted hover:text-public-surface-foreground',
                        className,
                    )}
                    aria-label={`Select language. Current language: ${active.label}`}
                >
                    <FlagIcon code={active.flag} />
                    <span className="sr-only">{active.label}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
                {locales.map((item) => (
                    <DropdownMenuItem
                        key={item.code}
                        disabled={item.code === locale}
                        className={cn(item.code === locale && 'font-medium')}
                        asChild={item.code !== locale}
                    >
                        {item.code === locale ? (
                            <span className="flex w-full items-center gap-2">
                                <FlagIcon code={item.flag} />
                                <span>{item.label}</span>
                                <span className="ms-auto text-xs text-muted-foreground">
                                    Active
                                </span>
                            </span>
                        ) : (
                            <a
                                href={localizedHref(item.code)}
                                className="flex w-full items-center gap-2"
                            >
                                <FlagIcon code={item.flag} />
                                <span>{item.label}</span>
                            </a>
                        )}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function FlagIcon({ code }: { code: (typeof locales)[number]['flag'] }) {
    const className = 'h-4 w-6 overflow-hidden rounded-[3px] shadow-sm ring-1 ring-black/10';

    if (code === 'es') {
        return (
            <svg viewBox="0 0 24 18" className={className} aria-hidden>
                <path fill="#AA151B" d="M0 0h24v18H0z" />
                <path fill="#F1BF00" d="M0 4.5h24v9H0z" />
            </svg>
        );
    }

    if (code === 'ru') {
        return (
            <svg viewBox="0 0 24 18" className={className} aria-hidden>
                <path fill="#fff" d="M0 0h24v6H0z" />
                <path fill="#0039A6" d="M0 6h24v6H0z" />
                <path fill="#D52B1E" d="M0 12h24v6H0z" />
            </svg>
        );
    }

    if (code === 'sa') {
        return (
            <svg viewBox="0 0 24 18" className={className} aria-hidden>
                <path fill="#006C35" d="M0 0h24v18H0z" />
                <path
                    fill="#fff"
                    d="M5 8.5h14v1H5zM8 11h8.5c.9 0 1.7-.4 2.2-1l.8.7c-.7.8-1.7 1.3-3 1.3H8z"
                />
            </svg>
        );
    }

    if (code === 'fr') {
        return (
            <svg viewBox="0 0 24 18" className={className} aria-hidden>
                <path fill="#0055A4" d="M0 0h8v18H0z" />
                <path fill="#fff" d="M8 0h8v18H8z" />
                <path fill="#EF4135" d="M16 0h8v18h-8z" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 18" className={className} aria-hidden>
            <path fill="#012169" d="M0 0h24v18H0z" />
            <path stroke="#fff" strokeWidth="3" d="m0 0 24 18M24 0 0 18" />
            <path stroke="#C8102E" strokeWidth="1.6" d="m0 0 24 18M24 0 0 18" />
            <path fill="#fff" d="M10 0h4v18h-4zM0 7h24v4H0z" />
            <path fill="#C8102E" d="M10.8 0h2.4v18h-2.4zM0 7.8h24v2.4H0z" />
        </svg>
    );
}
