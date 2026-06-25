import { Head } from '@inertiajs/react';
import { PublicButton } from '@/components/public/theme/public-button';
import { PublicSection } from '@/components/public/theme/public-section';
import { PublicThemeProvider } from '@/components/public/theme/public-theme-provider';
import {
    PublicEyebrow,
    PublicHeading,
    PublicMutedText,
    PublicText,
} from '@/components/public/theme/public-typography';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { demoMedia } from '@/lib/demo-media';
import { publicThemePalettes } from '@/lib/public-theme';

export default function PublicPalettesPreview() {
    return (
        <>
            <Head title="Public palette preview" />
            <div className="space-y-10 bg-neutral-950 p-4 sm:p-6">
                {publicThemePalettes.map((palette) => (
                    <PublicThemeProvider key={palette.id} palette={palette}>
                        <div className="overflow-hidden rounded-[2rem] border border-white/15 bg-public-page text-public-page-foreground shadow-2xl">
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-public-border bg-public-nav-background px-5 py-4 text-public-nav-foreground">
                                <div>
                                    <p className="font-display text-2xl">
                                        {palette.name}
                                    </p>
                                    <p className="text-sm text-public-nav-muted-foreground">
                                        Navbar sample and surface audit
                                    </p>
                                </div>
                                <nav className="flex items-center gap-5 text-sm font-medium">
                                    <a
                                        href="#sample"
                                        className="text-public-nav-muted-foreground hover:text-public-nav-foreground"
                                    >
                                        Fleet
                                    </a>
                                    <a
                                        href="#sample"
                                        className="text-public-nav-muted-foreground hover:text-public-nav-foreground"
                                    >
                                        Contact
                                    </a>
                                    <PublicButton
                                        href="/"
                                        variant="secondary"
                                        size="default"
                                        withArrow={false}
                                    >
                                        Enquire
                                    </PublicButton>
                                </nav>
                            </div>

                            <PublicSection
                                surface="surface"
                                className="grid gap-8 px-5 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-8"
                            >
                                <div className="space-y-5">
                                    <PublicEyebrow>Palette Audit</PublicEyebrow>
                                    <PublicHeading>
                                        Editorial copy should remain readable on
                                        every client-selected palette.
                                    </PublicHeading>
                                    <PublicText>
                                        This block verifies regular body copy,
                                        headings, links, and button states
                                        against the surface tokens.
                                    </PublicText>
                                    <PublicMutedText>
                                        Muted copy must be softer without
                                        becoming washed out or inaccessible.
                                    </PublicMutedText>
                                    <div className="flex flex-wrap gap-3">
                                        <PublicButton
                                            href="/"
                                            variant="primary"
                                        >
                                            Primary
                                        </PublicButton>
                                        <PublicButton
                                            href="/"
                                            variant="secondary"
                                        >
                                            Secondary
                                        </PublicButton>
                                        <PublicButton
                                            href="/"
                                            variant="outline"
                                        >
                                            Outline
                                        </PublicButton>
                                        <PublicButton href="/" variant="ghost">
                                            Ghost
                                        </PublicButton>
                                    </div>
                                </div>

                                <article className="rounded-2xl border border-public-border bg-public-card p-6 text-public-card-foreground">
                                    <PublicEyebrow>Card</PublicEyebrow>
                                    <h3 className="mt-4 font-display text-3xl leading-tight">
                                        Luxury charter card
                                    </h3>
                                    <p className="mt-3 text-sm leading-relaxed text-public-muted-foreground">
                                        Card text, borders, muted supporting
                                        detail, and call-to-action contrast.
                                    </p>
                                    <div className="mt-6">
                                        <PublicButton
                                            href="/"
                                            variant="outline"
                                        >
                                            View details
                                        </PublicButton>
                                    </div>
                                </article>
                            </PublicSection>

                            <PublicSection
                                surface="muted"
                                className="grid gap-6 px-5 py-10 lg:grid-cols-2 lg:px-8"
                            >
                                <div>
                                    <PublicEyebrow>Muted Surface</PublicEyebrow>
                                    <PublicHeading className="mt-4">
                                        Fleet sections should never become pale
                                        on grey.
                                    </PublicHeading>
                                    <PublicMutedText className="mt-4">
                                        This mirrors the previously broken fleet
                                        area with heading, paragraph, and CTA.
                                    </PublicMutedText>
                                </div>
                                <div className="rounded-2xl border border-public-border bg-public-card p-5 text-public-card-foreground">
                                    <Label htmlFor={`name-${palette.id}`}>
                                        Form label
                                    </Label>
                                    <Input
                                        id={`name-${palette.id}`}
                                        placeholder="Visible placeholder text"
                                        className="mt-2 border-public-border bg-public-surface text-current placeholder:text-public-muted-foreground"
                                    />
                                </div>
                            </PublicSection>

                            <PublicSection
                                surface="image"
                                className="relative isolate overflow-hidden px-5 py-20 text-public-hero-foreground lg:px-8"
                            >
                                <img
                                    src={demoMedia.fleet.princess}
                                    alt=""
                                    className="absolute inset-0 -z-10 size-full object-cover"
                                />
                                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--public-image-overlay-from)] via-[var(--public-image-overlay-via)] to-[var(--public-image-overlay-to)]" />
                                <div className="max-w-2xl space-y-5">
                                    <PublicEyebrow className="text-public-primary">
                                        Image Overlay
                                    </PublicEyebrow>
                                    <PublicHeading>
                                        Text over media needs a reliable scrim.
                                    </PublicHeading>
                                    <PublicMutedText>
                                        Yacht cards, hero captions, and CTA
                                        bands should stay readable on busy
                                        photography.
                                    </PublicMutedText>
                                    <div className="flex flex-wrap gap-3">
                                        <PublicButton
                                            href="/"
                                            variant="primary"
                                        >
                                            Hero CTA
                                        </PublicButton>
                                        <PublicButton
                                            href="/"
                                            variant="inverse"
                                        >
                                            Inverse CTA
                                        </PublicButton>
                                    </div>
                                </div>
                            </PublicSection>

                            <PublicSection
                                surface="dark"
                                className="px-5 py-10 lg:px-8"
                            >
                                <div className="flex flex-col gap-5 rounded-2xl border border-current/15 p-6 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <PublicEyebrow className="text-public-primary">
                                            Dark CTA
                                        </PublicEyebrow>
                                        <PublicHeading className="mt-3">
                                            Dark sections use their own
                                            foreground tokens.
                                        </PublicHeading>
                                    </div>
                                    <PublicButton href="/" variant="inverse">
                                        Start enquiry
                                    </PublicButton>
                                </div>
                            </PublicSection>
                        </div>
                    </PublicThemeProvider>
                ))}
            </div>
        </>
    );
}
