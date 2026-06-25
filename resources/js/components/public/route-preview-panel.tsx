import { MapPin, Navigation } from 'lucide-react';
import {
    ScrollRevealItem,
    ScrollRevealSection,
} from '@/components/motion/scroll-reveal-section';
import { cn } from '@/lib/utils';

type RouteCard = {
    id: string | number;
    name: string;
    description?: string;
    duration?: string;
};

type RoutePreviewPanelProps = {
    routes: RouteCard[];
    /** Slot for a future Mapbox map; static panel by default. */
    mapSlot?: React.ReactNode;
    className?: string;
};

/**
 * Sailing route preview. On mobile the map collapses above and route cards
 * stack below (Mapbox arrives in a later phase).
 */
export function RoutePreviewPanel({
    routes,
    mapSlot,
    className,
}: RoutePreviewPanelProps) {
    return (
        <div className={cn('grid gap-6 lg:grid-cols-[1.1fr_0.9fr]', className)}>
            <div className="relative min-h-[280px] overflow-hidden rounded-2xl border border-public-border">
                {mapSlot ?? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-public-surface-muted text-public-surface-muted-foreground">
                        <Navigation
                            className="size-6 text-public-accent"
                            aria-hidden
                        />
                        <p className="eyebrow">Sailing map</p>
                    </div>
                )}
            </div>

            <ScrollRevealSection stagger className="space-y-3">
                {routes.map((route) => (
                    <ScrollRevealItem key={route.id}>
                        <div className="group flex items-start gap-4 rounded-2xl border border-public-border bg-public-card p-5 text-public-card-foreground transition-all duration-300 ease-luxury hover:border-public-accent hover:shadow-sm">
                            <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-public-accent/10 text-public-accent">
                                <MapPin className="size-4" aria-hidden />
                            </span>
                            <div className="min-w-0 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-display text-lg font-normal text-current">
                                        {route.name}
                                    </p>
                                    {route.duration && (
                                        <span className="shrink-0 text-xs tracking-[0.14em] text-public-muted-foreground uppercase">
                                            {route.duration}
                                        </span>
                                    )}
                                </div>
                                {route.description && (
                                    <p className="text-sm leading-relaxed text-public-muted-foreground">
                                        {route.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    </ScrollRevealItem>
                ))}
            </ScrollRevealSection>
        </div>
    );
}
