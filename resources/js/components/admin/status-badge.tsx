import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type StatusTone = 'amber' | 'blue' | 'green' | 'muted' | 'neutral';

const toneClasses: Record<StatusTone, string> = {
    amber: 'border-transparent bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    blue: 'border-transparent bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
    green: 'border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    muted: 'border-transparent bg-muted text-muted-foreground',
    neutral:
        'border-transparent bg-yls-navy/10 text-yls-navy dark:bg-white/10 dark:text-white',
};

/** Maps known booking/tenant statuses to a calm badge tone (per UI rules). */
const statusTone: Record<string, StatusTone> = {
    // Booking
    pending_review: 'amber',
    approved_pending_deposit: 'blue',
    awaiting_deposit: 'blue',
    deposit_paid: 'green',
    confirmed: 'green',
    completed: 'neutral',
    declined: 'muted',
    rejected: 'muted',
    cancelled: 'muted',
    // Tenant / generic
    active: 'green',
    published: 'green',
    pending: 'amber',
    draft: 'muted',
    suspended: 'amber',
    archived: 'muted',
    available: 'green',
    unavailable: 'muted',
    maintenance: 'amber',
    private_booking: 'blue',
};

const defaultLabels: Record<string, string> = {
    pending_review: 'Pending review',
    approved_pending_deposit: 'Awaiting deposit',
    awaiting_deposit: 'Awaiting deposit',
    deposit_paid: 'Deposit paid',
    private_booking: 'Private booking',
};

type StatusBadgeProps = {
    status: string;
    label?: string;
    className?: string;
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
    const tone = statusTone[status] ?? 'neutral';
    const text =
        label ??
        defaultLabels[status] ??
        status.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

    return <Badge className={cn(toneClasses[tone], className)}>{text}</Badge>;
}
