import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type LeadFormProps = {
    source: 'demo' | 'contact';
    submitUrl: string;
    success?: boolean;
    className?: string;
};

export function LeadForm({
    source,
    submitUrl,
    success = false,
    className,
}: LeadFormProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        company: '',
        fleet_size: '',
        message: '',
        source,
    });

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        post(submitUrl, {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    if (success) {
        return (
            <div
                className={cn(
                    'rounded-2xl border border-yls-teal/30 bg-yls-teal/5 p-10 text-center',
                    className,
                )}
            >
                <p className="font-display text-3xl font-normal text-foreground">
                    Thank you
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                    We&apos;ve received your enquiry and will be in touch
                    shortly.
                </p>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className={cn(
                'space-y-5 rounded-2xl border border-border bg-card p-6 shadow-[0_30px_60px_-40px_rgba(15,30,50,0.3)] sm:p-8',
                className,
            )}
        >
            <input type="hidden" name="source" value={source} />

            <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="Your name"
                    required
                />
                {errors.name && (
                    <p className="text-sm text-destructive">{errors.name}</p>
                )}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder="you@company.com"
                    required
                />
                {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
                )}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="company">Company</Label>
                <Input
                    id="company"
                    value={data.company}
                    onChange={(e) => setData('company', e.target.value)}
                    placeholder="Your charter business"
                    required
                />
                {errors.company && (
                    <p className="text-sm text-destructive">{errors.company}</p>
                )}
            </div>

            {source === 'demo' && (
                <div className="grid gap-2">
                    <Label htmlFor="fleet_size">Fleet size</Label>
                    <Input
                        id="fleet_size"
                        value={data.fleet_size}
                        onChange={(e) => setData('fleet_size', e.target.value)}
                        placeholder="e.g. 3 yachts"
                    />
                    {errors.fleet_size && (
                        <p className="text-sm text-destructive">
                            {errors.fleet_size}
                        </p>
                    )}
                </div>
            )}

            <div className="grid gap-2">
                <Label htmlFor="message">Message</Label>
                <textarea
                    id="message"
                    value={data.message}
                    onChange={(e) => setData('message', e.target.value)}
                    placeholder={
                        source === 'demo'
                            ? 'Tell us about your business and goals'
                            : 'How can we help?'
                    }
                    rows={5}
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs outline-none focus-visible:border-yls-teal focus-visible:ring-[3px] focus-visible:ring-yls-teal/20"
                />
                {errors.message && (
                    <p className="text-sm text-destructive">{errors.message}</p>
                )}
            </div>

            <Button
                type="submit"
                disabled={processing}
                className="h-12 w-full rounded-full bg-yls-ink text-white hover:bg-yls-navy"
            >
                {processing ? 'Sending…' : 'Send enquiry'}
            </Button>
        </form>
    );
}
