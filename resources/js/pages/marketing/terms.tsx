import { Head } from '@inertiajs/react';
import { FadeIn } from '@/components/motion/fade-in';
import { SectionIntro } from '@/components/public/section-intro';

export default function MarketingTerms() {
    return (
        <>
            <Head title="Terms of service" />

            <article className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
                <SectionIntro
                    eyebrow="Legal"
                    heading="Terms of service"
                    description="Last updated: June 2026. This is a placeholder terms document for the Yacht Leisure Services platform."
                />

                <FadeIn className="mt-12 max-w-none space-y-8 text-base leading-relaxed text-muted-foreground">
                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            1. Acceptance of terms
                        </h2>
                        <p>
                            By accessing or using Yacht Leisure Services, you
                            agree to these terms. If you do not agree, do not
                            use the platform.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            2. Service description
                        </h2>
                        <p>
                            Yacht Leisure Services provides a multi-tenant SaaS
                            platform for yacht charter operators, including
                            public guest sites, admin tools, booking workflows,
                            and payment integrations.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            3. Subscriptions and billing
                        </h2>
                        <p>
                            Platform access is provided on a subscription basis.
                            Fees, billing cycles, and plan limits are described
                            on our pricing page and in your subscription
                            agreement.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            4. Acceptable use
                        </h2>
                        <p>
                            You agree to use the platform lawfully and not to
                            misuse guest data, circumvent security, or interfere
                            with other tenants or the service infrastructure.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            5. Limitation of liability
                        </h2>
                        <p>
                            The platform is provided as-is within the scope of
                            your subscription. Liability is limited to the
                            extent permitted by applicable law.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            6. Contact
                        </h2>
                        <p>
                            For questions about these terms, contact us at
                            hello@yachtleisure.com.
                        </p>
                    </section>
                </FadeIn>
            </article>
        </>
    );
}
