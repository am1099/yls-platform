# Yacht Leisure Services — UI/UX Rules

## Design Principles

1. **Mobile-first** — Public booking flow is the primary design target; admin enhanced for desktop.
2. **Premium, calm aesthetic** — Luxury yacht leisure; avoid clutter and aggressive CTAs.
3. **Locale-aware** — Four MVP locales; Arabic requires full RTL.
4. **Accessible** — Semantic HTML, focus states, contrast, keyboard nav, reduced motion.
5. **Consistent** — shadcn/ui + Tailwind 4; match patterns across Public, ClientAdmin, SuperAdmin.

## Tech Stack (Frontend)

| Tool | Usage |
|------|-------|
| React 19 + Inertia | Pages, forms, navigation |
| Tailwind CSS 4 | Utility-first styling |
| shadcn/ui | Buttons, forms, dialogs, tables, toasts |
| Framer Motion | Default React UI transitions, hero animation, section reveals |
| GSAP + ScrollTrigger | Advanced public-page cinematic / scroll-scrubbed sequences only |
| Three.js / React Three Fiber | Isolated, lazy-loaded 3D showcase scenes with static fallback |
| Mapbox GL JS | Sailing maps: marina, routes, anchor spots |

## Mobile-First Rules

- Design default: **375px** width.
- Touch targets ≥ **44×44px**.
- **Sticky mobile booking CTA** on yacht detail and booking steps.
- Booking flow completable in **≤ 5 steps** on mobile.
- Navigation: drawer/hamburger on public site; collapsible sidebar in admin.
- Admin tables: card layout on mobile, table on `md+`.
- Forms: single column mobile; multi-column `lg+` only.
- Images: responsive sizes + **lazy loading** below fold.
- No horizontal scroll except carousels.

## Public Tenant Website

### Routes & Pages

| Page | UX notes |
|------|----------|
| `/` Landing | Section stack from guided CMS |
| `/yachts/{slug}` | Gallery, specs, sticky "Book" CTA |
| `/book/{yacht}` | ≤ 5 steps: date → route → add-ons → details → submit |
| `/booking/{reference}` | Status timeline, deposit CTA if awaiting |
| `/contact` | Simple form + map/address |

### Landing Sections (in order)

1. **Hero** — Animated (Framer Motion), yacht media, primary CTA.
2. **Yacht carousel/gallery** — Swipeable on mobile.
3. **Destination** — Marbella/city content block.
4. **Sailing map** — Marina, routes, anchor spots, package routes.
5. **Amenities/services** — Icon grid or list.
6. **Add-ons** — Selectable services preview.
7. **Tariffs/packages** — Pricing cards.
8. **Testimonials** — Carousel or stack.
9. **FAQ** — Accordion.
10. **Contact** — Form + details.

**Not a free-form page builder** — fixed section types with structured fields only.

### Map Section (Mobile)

- Map **collapses cleanly** on mobile.
- Route cards / package list **below** the map.
- Lazy load Mapbox; static fallback if WebGL unavailable.
- Always show marina name/address as text alongside map.

## Client Admin & Super Admin

- **ClientAdmin:** sidebar + top bar; dense data tables with filters.
- **SuperAdmin:** separate nav area; platform-wide tables; audit-friendly layouts.
- Empty states with single CTA ("Add your first yacht").
- Booking admin: show only valid status transition buttons.

## shadcn/ui

- Import from `@/components/ui/*`.
- Extend via `className` / variants, not inline styles.
- Standard set: `Button`, `Input`, `Select`, `Dialog`, `Sheet`, `Tabs`, `Badge`, `Toast`, `Form`.

## Framer Motion

- Hero and section entrance: 200–300ms fade/slide.
- **Respect `prefers-reduced-motion`** — disable or reduce to opacity-only.
- No bounce/spin; never block interaction.

## Luxury Design System & Motion Language (Phase 2.5)

This project must **not** look like a generic SaaS template. The public experience should feel like a high-end Marbella yacht/leisure brand: cinematic, editorial, expensive, calm, and memorable.

### Implemented System (current)

The public marketing site and tenant landing template share one luxury design language.

**Colour & material** — defined as tokens in `resources/css/app.css`:

- `--color-yls-ink` deep midnight navy — dark immersive sections, hero scrims, footer.
- `--color-yls-navy` / `--color-yls-deep` — supporting deep-sea blues.
- `--color-yls-teal` / `--color-yls-teal-bright` — Mediterranean accent (links, icons).
- `--color-yls-gold` / `--color-yls-champagne` — restrained gold/champagne accents and primary CTAs.
- `--color-yls-sand` / `--color-yls-pearl` / `--color-yls-stone` — warm off-white neutrals (never flat grey).

Public pages render on a **warm pearl** light base (`.public-surface` sets `--background` to pearl, `--foreground` to ink) and are locked against OS dark mode. Sections that should read dark/immersive add `.surface-dark` + `bg-yls-ink`, which flips `--foreground`/`--muted-foreground`/`--border` for correct contrast. **Alternate dark and light sections** for rhythm — never a run of identical grey boxes.

**Typography**:

- Display/editorial headings: **Fraunces / Cormorant Garamond** serif via `--font-display` and the `font-display` class. Loaded in `app.blade.php`.
- Body/UI: **Instrument Sans** via `--font-sans`.
- Display scale: `text-display-2xs` → `text-display-2xl`. Heroes use `display-lg`/`display-xl`.
- `eyebrow` utility = small uppercase tracked kicker label, paired with a hairline rule.

**Motion** (tokens + variants in `resources/js/lib/motion.ts`):

- `motionTokens` — `duration` (fast/normal/slow/cinematic), `ease` (luxury/slowInOut/softOut bézier), `stagger`.
- Variants: `fadeUpVariants`, `fadeVariants`, `blurUpVariants`, `imageRevealVariants`, `clipRevealVariants`, `maskLineVariants`.
- Heading reveals use masked overflow (`MaskedHeadingReveal`); lead copy uses word-by-word de-blur (`CinematicTextReveal`); images use clip + zoom (`ImageRevealFrame`); sections use `ScrollRevealSection`.
- GSAP/ScrollTrigger is lazy-loaded for the pinned `CinematicScrollGallery` only (desktop + motion), with a static swipeable fallback. All motion respects `prefers-reduced-motion`.

**Key primitives** (`resources/js/components/public/` + `components/motion/`):

- `LuxuryHero` (full-bleed cinematic hero w/ scrim, meta strip, scroll-aware CTAs)
- `EditorialSectionIntro` / `SectionIntro`, `MaskedHeadingReveal`, `CinematicTextReveal`, `ImageRevealFrame`, `ScrollRevealSection`
- `LuxuryYachtCard`, `ExperienceScroller`, `DestinationSplitSection` (asymmetric layered split), `RoutePreviewPanel`
- `PremiumCta` (gold/teal/ink/outline tones, pill), `PremiumFooter` (deep-ink), `PublicNavbar` (transparent-over-hero → frosted on scroll)
- `LuxuryFaq` (serif accordion), `LuxuryStatBlock`, `TestimonialMarquee`
- Marketing: `FeatureGrid` (image-led cards), `HowItWorks` (numbered editorial), `PricingCard` (dark recommended tier), `CtaBand` (cinematic close)

**Imagery** — `resources/js/lib/demo-media.ts` maps every slot to a **distinct** bundled photo in `public/images/demo/` (no duplicates; enforced by `DemoMediaAssetTest`). Grouped by `hero` / `fleet` / `onboard` / `scenes` / `features` so final tenant assets swap in trivially.

The rules below describe the broader intent and remain in force.

### Visual Direction

The public site should feel:

- luxury yacht charter; Marbella / Mediterranean
- cinematic and editorial; image-led
- premium but not tacky; modern but not generic SaaS
- high-trust for wealthy customers; smooth and responsive

Avoid:

- generic SaaS gradients and boring dashboard cards
- cheap neon effects and excessive glassmorphism
- childish bouncy animation and overused AI-landing-page layouts
- slow, heavy pages that hurt mobile booking

### Editorial Typography

- Large, confident editorial headings as the primary visual anchor.
- A clear type scale with generous line-height and letter-spacing for display text.
- Pair a refined display treatment for headings with a clean, legible body face.
- Use tracking/uppercase eyebrow labels sparingly for section intros.
- Keep measure (line length) comfortable; never let body copy run full-bleed on desktop.

### Motion Principles

- Motion should feel slow, confident, and premium — not bouncy, playful, or cheap.
- Use non-linear, slow-in/slow-out easing curves.
- Use staggered reveals for headings, cards, stats, and yacht media.
- Use **masked text reveals** (headings animating up from behind a hidden `overflow` mask).
- Use **scroll-triggered section reveals** only where they add value.
- Never block booking-flow usability or interaction with animation.
- Motion must be smooth on mobile and degrade gracefully.
- **Always respect `prefers-reduced-motion`** — reduce to opacity-only or disable.

### Motion Stack Rules

Default:

- **Framer Motion** for normal React component/UI transitions.
- CSS transitions for simple hover/focus states.

Allowed where it adds clear value (public pages only):

- **GSAP + ScrollTrigger** for advanced cinematic sequences — pinned sections, scrubbed scroll scenes — where Framer Motion is not enough.
- **Three.js / React Three Fiber** for lightweight, isolated 3D showcase scenes (e.g. yacht/route/product-style).

Hard rules:

- Do **not** use GSAP everywhere; reserve it for public-page cinematic sequences.
- Do **not** use Three.js for normal UI or anywhere in admin/booking screens.
- Do **not** add heavy 3D without a clear visual purpose.
- **Dynamically import / lazy-load** all heavy animation and 3D components.
- Provide a **static fallback** for mobile, low-power, and reduced-motion users.
- The public booking flow must remain fast and accessible at all times.

### Animation Tokens

Define reusable easing/duration/stagger tokens (see `docs/PHASE_PLAN.md` Phase 2.5) and use them everywhere instead of ad-hoc values:

- `duration`: `fast` / `normal` / `slow` / `cinematic`
- `ease`: `luxury` / `slowInOut` / `softOut` (cubic-bézier curves)
- `stagger`: `tight` / `normal` / `slow`

### Key Luxury Components

Reusable public components to build in Phase 2.5:

- `LuxuryHero`, `CinematicTextReveal`, `MaskedHeadingReveal`, `ScrollRevealSection`
- `LuxuryYachtCard`, `YachtMediaRail`, `PremiumCTA`, `StickyMobileBookingCTA`
- `LuxuryStatBlock`, `MarbellaDestinationBand`, `RoutePreviewPanel`
- `LuxuryFAQ`, `TestimonialMarquee` (or elegant slider), `SectionIntro`

Reusable admin components:

- premium dashboard cards, clean CRUD page header, empty state
- status badge, tenant-aware breadcrumb, action toolbar

### Design Tokens Scope

Define/maintain: typography scale, colour palette, spacing scale, border-radius rules, shadow/elevation, glass/blur usage, button variants, card variants, section layout patterns, page transition rules, animation/easing tokens, luxury image treatment, mobile sticky CTA pattern, and RTL-safe layout rules.

### Performance & Accessibility Budget

- Lazy-load GSAP and Three.js bundles; never block first paint of the booking flow.
- GSAP/ScrollTrigger only on public marketing/landing pages — never in admin or booking UI.
- All 3D scenes ship a static image fallback and respect reduced-motion.
- Verify smooth behaviour and graceful degradation at 375px mobile width.

## Multilingual UI

### Detection Order (Public Site)

1. URL prefix (`/es`, `/ru`, `/ar`)
2. Language cookie
3. Browser `Accept-Language`
4. Tenant default locale

### Locale Switcher

- Visible on public tenant site and admin.
- Persist via cookie; admin also saves user preference.
- Share `locale` and `direction` via Inertia shared props.

### Content

- Static UI: Laravel lang files (`lang/{locale}/*.php`).
- CMS: resolve JSONB for active locale with fallback chain.
- Format dates/currency with `Intl` APIs (EUR default).

## Arabic RTL

When `locale === 'ar'`:

1. `dir="rtl"` on root HTML element.
2. Share `direction: 'rtl'` in Inertia props.
3. Use logical Tailwind: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start`, `end`.
4. Mirror directional icons (chevrons); do not mirror check/close.
5. Wrap numbers/LTR strings in `<span dir="ltr">`.
6. Test: nav, forms, modals, booking steps, map cards.

## Tenant Branding

- CSS variables from `tenants.branding` (primary, accent, logo URL).
- No raw CSS injection from tenant input (XSS).
- Platform font stack for MVP — no per-tenant fonts.

## Booking UI States

| Status | Badge | Customer message |
|--------|-------|------------------|
| `pending_review` | Amber | Request received |
| `approved_pending_deposit` | Blue | Approved — pay deposit |
| `deposit_paid` | Green | Deposit received |
| `confirmed` | Green | Confirmed |
| `rejected` | Muted | Rejected |
| `cancelled` | Muted | Cancelled |
| `completed` | Default | Thank you |

- Deposit payment: prominent Stripe link button on status page.
- Manual fallback: show bank instructions when tenant configured.

## AI Draft UI

- Badge: **"Draft · AI"** on generated sections.
- Admin uploads images + notes → preview draft sections before save.
- Publish requires explicit click; confirm if overwriting published section.
- Per-locale edit tabs; translation drafts marked separately.
- Never render draft sections on public site.

## Performance UX

- Skeleton loaders for lists/galleries.
- Aspect-ratio placeholders to prevent CLS.
- No optimistic UI for payment or booking confirmation.
- Code-split Mapbox and heavy animation bundles.

## Error & Empty States

- Unknown subdomain: branded 404.
- Suspended tenant: maintenance page (not stack trace).
- Stripe errors: friendly message; no raw API errors to customer.

## What Not to Do

- No Redis/Supabase/WhatsApp UI in MVP.
- No auto-publish for AI.
- No desktop-only booking steps.
- No unbounded WYSIWYG page builder.
