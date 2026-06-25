import { Head, usePage } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CtaBand } from '@/components/marketing/cta-band';
import { LeadForm } from '@/components/marketing/lead-form';
import { FadeIn } from '@/components/motion/fade-in';
import { SectionIntro } from '@/components/public/section-intro';

type PageProps = {
    flash?: {
        success?: boolean;
    };
};

export default function MarketingContact() {
    const { flash } = usePage<{ flash?: PageProps['flash'] }>().props;

    return (
        <>
            <Head title="Contact" />

            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
                <FadeIn className="space-y-6">
                    <SectionIntro
                        eyebrow="Contact"
                        heading="Let's talk about your charter business"
                        description="Whether you're launching your first yacht online or migrating an existing fleet, we're here to help."
                    />

                    <div className="space-y-5 rounded-2xl border border-border bg-card p-6 text-sm shadow-[0_30px_60px_-40px_rgba(15,30,50,0.3)]">
                        <div className="flex items-start gap-3">
                            <MapPin className="mt-0.5 size-4 text-yls-teal" />
                            <div>
                                <p className="font-medium text-foreground">
                                    Head office
                                </p>
                                <p className="text-muted-foreground">
                                    Marbella, Costa del Sol, Spain
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Phone className="mt-0.5 size-4 text-yls-teal" />
                            <p dir="ltr" className="text-muted-foreground">
                                +34 000 000 000
                            </p>
                        </div>
                        <div className="flex items-start gap-3">
                            <Mail className="mt-0.5 size-4 text-yls-teal" />
                            <p className="text-muted-foreground">
                                hello@yachtleisure.com
                            </p>
                        </div>
                    </div>
                </FadeIn>

                <FadeIn delay={0.06}>
                    <LeadForm
                        source="contact"
                        submitUrl="/contact"
                        success={flash?.success}
                    />
                </FadeIn>
            </div>

            <CtaBand
                heading="Prefer a guided walkthrough?"
                description="Request a demo and we'll show you the platform tailored to your fleet."
                ctaLabel="Request a demo"
                ctaHref="/request-demo"
            />
        </>
    );
}
