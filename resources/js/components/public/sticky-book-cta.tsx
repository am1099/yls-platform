import { Link } from '@inertiajs/react';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type StickyBookCtaProps = {
    yachtSlug: string;
    yachtName: string;
    className?: string;
};

export function StickyBookCta({
    yachtSlug,
    yachtName,
    className,
}: StickyBookCtaProps) {
    return (
        <div
            className={cn(
                'fixed inset-x-0 bottom-0 z-40 border-t border-public-border bg-public-surface/95 p-4 text-public-surface-foreground backdrop-blur-md md:hidden',
                className,
            )}
        >
            <div className="mx-auto flex max-w-lg items-center gap-3">
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{yachtName}</p>
                    <p className="text-xs text-public-muted-foreground">
                        Request your charter date
                    </p>
                </div>
                <Button
                    asChild
                    className="h-11 shrink-0 bg-public-secondary px-5 text-public-secondary-foreground hover:bg-public-secondary/90"
                >
                    <Link href={`/book/${yachtSlug}`}>
                        <CalendarDays className="me-2 size-4" aria-hidden />
                        Book
                    </Link>
                </Button>
            </div>
        </div>
    );
}

/** Documented Phase 2.5 name; same sticky mobile booking CTA. */
export const StickyMobileBookingCTA = StickyBookCta;
