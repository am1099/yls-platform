import { Head } from '@inertiajs/react';
import { CtaBand } from '@/components/marketing/cta-band';
import { PricingTable } from '@/components/marketing/pricing-table';
import { LuxuryFaq } from '@/components/public/luxury-faq';
import { SectionIntro } from '@/components/public/section-intro';
import {
    marketingPricingFaqs,
    marketingPricingTiers,
} from '@/lib/marketing-content';

export default function MarketingPricing() {
    return (
        <>
            <Head title="Pricing" />

            <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
                <SectionIntro
                    eyebrow="Pricing"
                    heading="Simple plans for every fleet size"
                    description="All plans include your public guest site, booking workflow, and Stripe integration. Upgrade as your business grows."
                />
                <div className="mt-12">
                    <PricingTable tiers={marketingPricingTiers} />
                </div>
            </section>

            <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6 lg:px-8">
                <SectionIntro
                    align="center"
                    eyebrow="Billing"
                    heading="Pricing questions"
                    className="mb-8"
                />
                <LuxuryFaq items={marketingPricingFaqs} />
            </section>

            <CtaBand />
        </>
    );
}
