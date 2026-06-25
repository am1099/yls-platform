import { Head, usePage } from '@inertiajs/react';
import { LeadForm } from '@/components/marketing/lead-form';
import { FadeIn } from '@/components/motion/fade-in';
import { SectionIntro } from '@/components/public/section-intro';

type PageProps = {
    flash?: {
        success?: boolean;
    };
};

export default function MarketingRequestDemo() {
    const { flash } = usePage<{ flash?: PageProps['flash'] }>().props;

    return (
        <>
            <Head title="Request a demo" />

            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-start lg:px-8">
                <FadeIn className="space-y-6 lg:sticky lg:top-24">
                    <SectionIntro
                        eyebrow="Request a demo"
                        heading="See Yacht Leisure Services in action"
                        description="Tell us about your fleet and we'll schedule a personalised walkthrough of the platform — fleet management, guest sites, booking flow, and payments."
                    />
                    <ul className="space-y-3 text-sm text-muted-foreground">
                        <li className="flex items-start gap-2">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-yls-teal" />
                            Guided tour of the client admin
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-yls-teal" />
                            Live preview of a tenant guest site
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-yls-teal" />
                            Q&A on pricing, onboarding, and migration
                        </li>
                    </ul>
                </FadeIn>

                <FadeIn delay={0.06}>
                    <LeadForm
                        source="demo"
                        submitUrl="/request-demo"
                        success={flash?.success}
                    />
                </FadeIn>
            </div>
        </>
    );
}
