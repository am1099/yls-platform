import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { LanguageSwitcher } from '@/components/language-switcher';
import { PublicButton } from '@/components/public/theme/public-button';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { YlsLogo } from '@/components/yls-logo';
import { useScrolled } from '@/hooks/use-scrolled';
import { cn } from '@/lib/utils';

export type NavLink = { label: string; href: string };

export type NavbarAction = {
    label: string;
    href: string;
    /** Renders an <a> (external app domain) instead of an Inertia <Link>. */
    external?: boolean;
};

type PublicNavbarProps = {
    navLinks: readonly NavLink[];
    primary: NavbarAction;
    secondary?: NavbarAction;
    mobileTitle?: string;
    className?: string;
};

/** Page components that render a full-bleed dark hero behind the navbar. */
const HERO_PAGES = new Set(['marketing/home', 'tenant/home']);

function ActionButton({
    action,
    solid,
    variant,
}: {
    action: NavbarAction;
    solid: boolean;
    variant: 'primary' | 'ghost';
}) {
    const className = cn('h-10 px-5 text-sm', variant === 'ghost' && 'px-3');

    if (!action.external) {
        return (
            <PublicButton
                href={action.href}
                variant={
                    variant === 'primary'
                        ? solid
                            ? 'secondary'
                            : 'inverse'
                        : 'ghost'
                }
                size="default"
                withArrow={false}
                className={className}
            >
                {action.label}
            </PublicButton>
        );
    }

    return (
        <Button
            asChild
            size="sm"
            variant={variant === 'primary' ? 'default' : 'ghost'}
            className={cn(
                className,
                variant === 'primary'
                    ? solid
                        ? 'rounded-full bg-public-secondary text-public-secondary-foreground hover:bg-public-secondary/90'
                        : 'rounded-full bg-public-surface-dark-foreground text-public-surface-dark hover:bg-public-surface-dark-foreground/90'
                    : 'text-current hover:bg-current/8',
            )}
        >
            <a href={action.href}>{action.label}</a>
        </Button>
    );
}

/**
 * Premium public navbar. Transparent with light type while resting over a
 * hero, then solidifies into a frosted pearl bar on scroll (and on pages
 * without a hero). Mobile uses a drawer.
 */
export function PublicNavbar({
    navLinks,
    primary,
    secondary,
    mobileTitle = 'Menu',
    className,
}: PublicNavbarProps) {
    const { component } = usePage();
    const overHero = HERO_PAGES.has(component);
    const scrolled = useScrolled(40);
    const solid = scrolled || !overHero;

    return (
        <header
            className={cn(
                'fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-luxury',
                solid
                    ? 'border-b border-public-border bg-public-nav-background/95 text-public-nav-foreground shadow-sm backdrop-blur-xl'
                    : 'border-b border-transparent bg-transparent text-public-hero-foreground',
                className,
            )}
        >
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6 lg:h-[4.5rem] lg:px-8">
                <Link href="/" className="min-w-0 shrink-0">
                    <YlsLogo variant={solid ? 'default' : 'light'} />
                </Link>

                <nav
                    className="hidden items-center gap-9 md:flex"
                    aria-label="Primary"
                >
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                'text-sm font-medium transition-colors',
                                solid
                                    ? 'text-public-nav-muted-foreground hover:text-public-nav-foreground'
                                    : 'text-public-hero-muted-foreground hover:text-public-hero-foreground',
                            )}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-1.5">
                    <div className="hidden md:block">
                        <LanguageSwitcher variant={solid ? 'default' : 'public'} />
                    </div>
                    {secondary && (
                        <div className="hidden md:block">
                            <ActionButton
                                action={secondary}
                                solid={solid}
                                variant="ghost"
                            />
                        </div>
                    )}
                    <div className="hidden md:block">
                        <ActionButton
                            action={primary}
                            solid={solid}
                            variant="primary"
                        />
                    </div>

                    <Sheet>
                        <SheetTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className={cn(
                                    'md:hidden',
                                    solid
                                        ? 'text-public-nav-foreground'
                                        : 'text-public-hero-foreground',
                                )}
                                aria-label="Open menu"
                            >
                                <Menu className="size-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="bg-public-surface text-public-surface-foreground"
                        >
                            <SheetHeader>
                                <SheetTitle className="text-start font-display text-xl">
                                    {mobileTitle}
                                </SheetTitle>
                            </SheetHeader>
                            <nav
                                className="mt-8 flex flex-col gap-1 px-1"
                                aria-label="Mobile"
                            >
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="rounded-lg px-3 py-3 text-base font-medium text-current transition-colors hover:bg-public-surface-muted"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>
                            <div className="mt-8 flex flex-col gap-3 border-t border-public-border px-1 pt-6">
                                <LanguageSwitcher />
                                {secondary &&
                                    (secondary.external ? (
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="h-11 rounded-full border-public-border text-current"
                                        >
                                            <a href={secondary.href}>
                                                {secondary.label}
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="h-11 rounded-full border-public-border text-current"
                                        >
                                            <Link href={secondary.href}>
                                                {secondary.label}
                                            </Link>
                                        </Button>
                                    ))}
                                <Button
                                    asChild
                                    className="h-11 rounded-full bg-public-secondary text-public-secondary-foreground hover:bg-public-secondary/90"
                                >
                                    {primary.external ? (
                                        <a href={primary.href}>
                                            {primary.label}
                                        </a>
                                    ) : (
                                        <Link href={primary.href}>
                                            {primary.label}
                                        </Link>
                                    )}
                                </Button>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}

/** Whether the given Inertia page component sits behind a full-bleed hero. */
export function isHeroPage(component: string): boolean {
    return HERO_PAGES.has(component);
}
