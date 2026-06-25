import { Link } from '@inertiajs/react';
import { PublicSection } from '@/components/public/theme/public-section';
import { YlsLogo } from '@/components/yls-logo';
import { cn } from '@/lib/utils';

export type FooterLink = { label: string; href: string };
export type FooterColumn = { title: string; links: FooterLink[] };

type PremiumFooterProps = {
    blurb: string;
    columns: FooterColumn[];
    contact?: {
        title: string;
        lines: string[];
        phone?: string;
    };
    className?: string;
};

/**
 * Deep-ink premium footer with serif column headings and a champagne hairline.
 * Shared by the marketing and tenant public surfaces.
 */
export function PremiumFooter({
    blurb,
    columns,
    contact,
    className,
}: PremiumFooterProps) {
    return (
        <PublicSection
            as="footer"
            surface="dark"
            className={cn(
                'relative isolate overflow-hidden text-public-hero-muted-foreground',
                className,
            )}
        >
            <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-public-primary/60 to-transparent"
                aria-hidden
            />
            <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
                <div className="space-y-5">
                    <YlsLogo variant="light" />
                    <p className="max-w-xs text-sm leading-relaxed text-public-hero-muted-foreground">
                        {blurb}
                    </p>
                </div>

                {columns.map((column) => (
                    <div key={column.title}>
                        <p className="mb-4 eyebrow text-public-primary">
                            {column.title}
                        </p>
                        <ul className="space-y-2.5 text-sm">
                            {column.links.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-public-hero-muted-foreground transition-colors hover:text-public-surface-dark-foreground"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}

                {contact && (
                    <div>
                        <p className="mb-4 eyebrow text-public-primary">
                            {contact.title}
                        </p>
                        <address className="space-y-1 text-sm leading-relaxed text-public-hero-muted-foreground not-italic">
                            {contact.lines.map((line) => (
                                <span key={line} className="block">
                                    {line}
                                </span>
                            ))}
                            {contact.phone && (
                                <span
                                    dir="ltr"
                                    className="block text-public-surface-dark-foreground"
                                >
                                    {contact.phone}
                                </span>
                            )}
                        </address>
                    </div>
                )}
            </div>

            <div className="border-t border-current/15 px-5 py-5 text-center text-xs text-public-hero-muted-foreground sm:px-6 lg:px-8">
                © {new Date().getFullYear()} Yacht Leisure Services. All rights
                reserved.
            </div>
        </PublicSection>
    );
}
