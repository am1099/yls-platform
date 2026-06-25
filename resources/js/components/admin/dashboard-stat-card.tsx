import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type DashboardStatCardProps = {
    label: string;
    value: string | number;
    hint?: string;
    icon?: LucideIcon;
    accent?: 'teal' | 'gold' | 'navy';
    className?: string;
};

const accentClasses: Record<
    NonNullable<DashboardStatCardProps['accent']>,
    string
> = {
    teal: 'text-yls-teal',
    gold: 'text-yls-gold',
    navy: 'text-yls-navy dark:text-yls-gold',
};

/** Premium dashboard metric card — restrained, editorial numerals. */
export function DashboardStatCard({
    label,
    value,
    hint,
    icon: Icon,
    accent = 'teal',
    className,
}: DashboardStatCardProps) {
    return (
        <Card
            className={cn(
                'border-border/70 shadow-luxury-soft transition-shadow duration-300 hover:shadow-luxury',
                className,
            )}
        >
            <CardContent className="space-y-3 p-6">
                <div className="flex items-center justify-between">
                    <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                        {label}
                    </p>
                    {Icon && (
                        <Icon
                            className={cn('size-4', accentClasses[accent])}
                            aria-hidden
                        />
                    )}
                </div>
                <p className="font-display text-4xl leading-none font-light">
                    {value}
                </p>
                {hint && (
                    <p className="text-xs text-muted-foreground">{hint}</p>
                )}
            </CardContent>
        </Card>
    );
}
