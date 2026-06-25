import { Head } from '@inertiajs/react';
import { LanguageSwitcher } from '@/components/language-switcher';
import { CinematicTextReveal } from '@/components/motion/cinematic-text-reveal';
import { MaskedHeadingReveal } from '@/components/motion/masked-heading-reveal';
import { PremiumCta } from '@/components/public/premium-cta';
import { YlsLogo } from '@/components/yls-logo';
import { demoMedia } from '@/lib/demo-media';
import { resolveLocalUrl } from '@/lib/resolve-local-url';
import { login } from '@/routes';

export default function AppHome() {
    return (
        <div className="public-surface relative flex min-h-svh flex-col bg-background text-foreground lg:grid lg:grid-cols-2">
            <Head title="App" />

            <div className="flex flex-col px-6 py-8 sm:px-10 lg:px-16">
                <header className="flex items-center justify-between">
                    <YlsLogo />
                    <LanguageSwitcher />
                </header>

                <main className="flex flex-1 flex-col justify-center py-16 lg:py-0">
                    <div className="max-w-md space-y-6">
                        <span className="inline-flex items-center gap-3 eyebrow text-yls-teal">
                            <span
                                className="h-px w-8 bg-yls-teal/40"
                                aria-hidden
                            />
                            Client &amp; platform admin
                        </span>
                        <MaskedHeadingReveal
                            text="Yacht Leisure Services"
                            as="h1"
                            trigger="mount"
                            typography="display"
                            className="text-display-sm leading-tight font-normal md:text-display-md"
                        />
                        <CinematicTextReveal
                            text="Sign in to manage your charter business, fleet, content, and bookings — all from one calm dashboard."
                            className="text-lg leading-relaxed text-muted-foreground"
                        />
                        <div className="pt-2">
                            <PremiumCta
                                href={resolveLocalUrl(login.url())}
                                tone="ink"
                            >
                                Sign in
                            </PremiumCta>
                        </div>
                    </div>
                </main>

                <footer className="text-xs text-muted-foreground">
                    © {new Date().getFullYear()} Yacht Leisure Services.
                </footer>
            </div>

            <div className="relative hidden overflow-hidden lg:block">
                <img
                    src={demoMedia.hero.marketing}
                    alt="Yacht charter at sea"
                    className="size-full object-cover"
                    loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-yls-ink/40 to-transparent" />
            </div>
        </div>
    );
}
