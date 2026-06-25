import { Link } from '@inertiajs/react';
import { LanguageSwitcher } from '@/components/language-switcher';
import { FadeIn } from '@/components/motion/fade-in';
import { YlsLogo } from '@/components/yls-logo';
import type { AuthLayoutProps } from '@/types';

export default function AuthLayout({
    children,
    title = 'Welcome back',
    description = 'Sign in to manage your charter business',
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh lg:grid-cols-2">
            <div className="relative hidden overflow-hidden bg-yls-navy lg:flex lg:flex-col lg:justify-between lg:p-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(212,175,55,0.18),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(15,118,110,0.35),transparent_40%)]" />
                <FadeIn className="relative z-10">
                    <YlsLogo variant="light" />
                </FadeIn>
                <FadeIn
                    delay={0.08}
                    className="relative z-10 max-w-md space-y-4"
                >
                    <p className="text-xs font-semibold tracking-[0.25em] text-yls-gold uppercase">
                        Marbella · Mediterranean
                    </p>
                    <h2 className="text-3xl leading-tight font-light text-white">
                        Premium yacht charter management, refined.
                    </h2>
                    <p className="text-sm leading-relaxed text-white/65">
                        Operate your fleet, bookings, and guest experiences from
                        one calm, elegant workspace.
                    </p>
                </FadeIn>
                <p className="relative z-10 text-xs text-white/40">
                    Yacht Leisure Services
                </p>
            </div>

            <div className="flex flex-col bg-background">
                <div className="flex items-center justify-between p-4 sm:p-6">
                    <Link href="/" className="lg:hidden">
                        <YlsLogo />
                    </Link>
                    <LanguageSwitcher className="ms-auto" />
                </div>

                <div className="flex flex-1 items-center justify-center px-4 pb-10 sm:px-6">
                    <FadeIn className="w-full max-w-sm space-y-8">
                        <div className="space-y-2 text-center lg:text-start">
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {title}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>
                        {children}
                    </FadeIn>
                </div>
            </div>
        </div>
    );
}
