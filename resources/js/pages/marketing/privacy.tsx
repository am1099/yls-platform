import { Head } from '@inertiajs/react';
import { FadeIn } from '@/components/motion/fade-in';
import { SectionIntro } from '@/components/public/section-intro';

export default function MarketingPrivacy() {
    return (
        <>
            <Head title="Privacy policy" />

            <article className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
                <SectionIntro
                    eyebrow="Legal"
                    heading="Privacy policy"
                    description="Last updated: June 2026. This is a placeholder policy for the Yacht Leisure Services platform."
                />

                <FadeIn className="mt-12 max-w-none space-y-8 text-base leading-relaxed text-muted-foreground">
                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            1. Information we collect
                        </h2>
                        <p>
                            We collect information you provide when requesting a
                            demo, contacting us, or using the platform —
                            including name, email, company details, and usage
                            data necessary to operate the service.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            2. How we use your information
                        </h2>
                        <p>
                            We use collected information to provide and improve
                            the platform, respond to enquiries, process
                            subscriptions and bookings, and communicate service
                            updates.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            3. Data sharing
                        </h2>
                        <p>
                            We do not sell personal data. We share information
                            with service providers (such as payment processors)
                            only as needed to operate the platform, and as
                            required by law.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            4. Your rights
                        </h2>
                        <p>
                            Depending on your jurisdiction, you may have rights
                            to access, correct, or delete your personal data.
                            Contact us at hello@yachtleisure.com to exercise
                            these rights.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-display text-2xl font-normal text-foreground">
                            5. Contact
                        </h2>
                        <p>
                            For privacy-related questions, contact us at
                            hello@yachtleisure.com.
                        </p>
                    </section>
                </FadeIn>
            </article>
        </>
    );
}
