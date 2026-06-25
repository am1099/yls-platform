# Yacht Leisure Services — Phase Plan

Greenfield project. Phases are sequential. Do not skip tenancy, auth, policies, or tenant isolation.

This document is the implementation source of truth for Cursor. When starting a phase, Cursor must read:

* `docs/ARCHITECTURE.md`
* `docs/PRODUCT_REQUIREMENTS.md`
* `docs/DATABASE_MODEL.md`
* `docs/UI_UX_RULES.md`
* `docs/CURSOR_RULES.md`
* `docs/PHASE_PLAN.md`

## Implementation Defaults

* Laravel 13 / latest supported Laravel in this project
* PHP 8.3+
* Laravel Boost enabled
* React via Inertia
* PostgreSQL only
* Tailwind CSS 4
* shadcn/ui
* Framer Motion
* Stripe for booking deposit payments
* Stripe tenant subscription billing is later, not early MVP
* Mapbox for sailing maps/routes
* OpenAI API for draft-only AI page generation
* Laravel database drivers for queue/cache/session during MVP
* Self-managed EU VPS with Cloudflare
* No Redis for MVP
* No Supabase
* No WhatsApp integration for MVP
* Guided CMS sections, not a free-form page builder
* Request-and-approve booking flow with deposit payment
* MVP locales: `en`, `es`, `ru`, `ar`
* Arabic must support RTL

---

## Cursor Phase Rules

When asked to implement a phase:

1. Implement only that phase.
2. Do not jump ahead to later phases.
3. Do not introduce Redis, Supabase, WhatsApp, or a free-form page builder.
4. Do not implement tenant subscription billing before Phase 10.
5. Every tenant-owned table must include `tenant_id`.
6. Every tenant-owned query must be scoped to the current tenant unless performed by a platform super admin.
7. Use policies, middleware, model scopes, services/actions, and tests for business-critical logic.
8. AI must never auto-publish. AI can only create drafts requiring admin review.
9. Stripe webhooks must be signature-verified and idempotent.
10. Mobile-first and RTL considerations must be kept throughout the build.
11. Run relevant tests and fix errors before marking a phase complete.
12. Summarise changed files, tests run, and any assumptions after each phase.

---

## Standard Cursor Prompt Template

Use this when starting any phase:

```txt
Read docs/ARCHITECTURE.md, docs/CURSOR_RULES.md, docs/UI_UX_RULES.md, docs/DATABASE_MODEL.md, and docs/PHASE_PLAN.md.

Implement Phase X only.

Do not implement future phases.
Do not introduce Redis, Supabase, WhatsApp, or a free-form page builder.
Keep tenant isolation strict.
Every tenant-owned table must include tenant_id.
Run relevant tests and fix errors.
After finishing, summarise changed files, tests run, and any assumptions.
```

---

# Phase 0 — Project Bootstrap

## Goal

Create a clean, runnable Laravel + Inertia + React foundation.

## Scope

* Laravel 13 / PHP 8.3+ confirmed
* Laravel Boost installed and enabled
* Official Laravel React/Inertia starter installed
* React 19 where supported by starter stack
* Tailwind CSS 4 configured
* shadcn/ui configured
* PostgreSQL configured
* Database session/cache/queue drivers configured
* Pest configured
* Pint configured
* ESLint/Prettier configured if suitable
* Basic `.env.example` updated
* `config/yls.php` added for project-level defaults:

  * supported locales: `en`, `es`, `ru`, `ar`
  * default locale: `en`
  * default currency: `EUR`
  * marketing domain
  * app domain
  * tenant base domain
* Basic Inertia shared props:

  * `auth`
  * `flash`
  * `locale`
  * `direction`
* Placeholder layouts:

  * Public layout
  * Client admin layout
  * Super admin layout
  * Auth layout
* Placeholder pages:

  * Public tenant landing placeholder
  * Client admin dashboard placeholder
  * Super admin dashboard placeholder

## Do Not Implement Yet

* Real tenancy logic
* Yacht CRUD
* Bookings
* Payments
* CMS editor
* AI
* Mapbox

## Exit Criteria

* `php artisan serve` works
* `npm run dev` works
* `php artisan test` works
* Laravel Boost is installed
* App uses PostgreSQL config
* Placeholder pages render without errors

---

# Phase 1 — Tenancy & Auth

## Goal

Build the secure multi-tenant core before tenant-owned features.

## Scope

### Database

Create or verify migrations/models for:

* `tenants`
* `tenant_user` or equivalent user/tenant relationship
* user role fields/relationship

Tenant fields should include:

* `id`
* `name`
* `slug`
* `primary_domain`
* `plan`
* `status`
* `branding`
* timestamps

### Roles

Support:

* `platform_super_admin`
* `client_admin`
* `client_staff`

Implementation can use:

* `is_super_admin` on users
* tenant pivot role for client roles

### Tenancy Services

Add:

* `TenantContext`
* `ResolveTenantFromHostname` middleware
* `BelongsToTenant` trait
* `TenantScope` or equivalent safe scoping pattern
* tenant helper methods
* tenant-aware route groups

### Domains

Support local development domains:

* `yls.test`
* `app.yls.test`
* `{slug}.yls.test`

Support production-intended domains:

* `yachtleisure.com`
* `app.yachtleisure.com`
* `{slug}.yachtleisure.com`

### Auth Rules

* Auth/admin area should live under app domain.
* Public tenant pages resolve from hostname/subdomain.
* Platform super admin can access platform data.
* Client admin/staff can only access their tenant data.
* Customer booking flow does not require account for MVP.

### Tests

Add Pest tests for:

* tenant resolves from subdomain
* app domain does not resolve as public tenant
* marketing domain does not resolve as public tenant
* suspended tenant is blocked from public pages
* client admin cannot access another tenant
* client staff cannot access another tenant
* platform super admin can access platform-level pages

## Do Not Implement Yet

* Yacht CRUD
* Booking flow
* Payments
* CMS
* AI
* Mapbox

## Exit Criteria

* Two demo tenants can exist
* Tenant subdomain resolves correct tenant
* Cross-tenant access is blocked
* Basic role access works
* Tenant isolation tests pass

---

# Phase 2 — Yachts, Media & Basic Public Pages

## Goal

Allow each tenant to manage yachts and show basic public yacht pages.

## Scope

### Database

Create or verify:

* `yachts`
* `media_assets`

Yacht fields:

* `id`
* `tenant_id`
* `name`
* `slug`
* `location_city`
* `marina`
* `capacity`
* `specs` JSON
* `description` JSON/translatable
* `status`: `draft`, `published`, `archived`
* timestamps

Media asset fields:

* `id`
* `tenant_id`
* `yacht_id`
* `disk`
* `path`
* `filename`
* `mime_type`
* `size`
* `sort_order`
* metadata JSON
* timestamps

### Client Admin

Add yacht management:

* list yachts
* create yacht
* edit yacht
* publish/unpublish yacht
* archive yacht
* upload yacht images
* reorder images if simple to add
* delete media assets

### Public Pages

Add:

* tenant landing placeholder with yacht preview cards
* `/yachts/{slug}` yacht detail page
* sticky mobile “Book now” CTA placeholder
* published yachts visible publicly
* draft/archived yachts hidden publicly

### UI

* Premium yacht card design
* Mobile-first gallery
* Clean empty states
* Admin forms should feel modern and easy to use
* Use shadcn/ui where useful

### Tests

Add tests for:

* client admin can create yacht for own tenant
* client admin cannot edit another tenant’s yacht
* published yacht visible publicly
* draft yacht hidden publicly
* media attaches to correct yacht and tenant
* public yacht page resolves by tenant

## Do Not Implement Yet

* Booking form logic
* Tariffs/services
* Availability calendar
* Mapbox routes
* CMS editor
* AI

## Exit Criteria

* Tenant admin can manage yachts
* Public can view published yacht detail page
* Tenant isolation tests pass

---

# Phase 2.5 — Luxury Design System & Motion Language

## Goal

Define and implement the premium visual system before building the full public website and CMS sections.

This phase prevents the app from becoming a generic Laravel/Inertia SaaS UI. The design must feel like a high-end Marbella yacht/leisure brand: cinematic, elegant, expensive, smooth, mobile-first, and memorable.

## Dependencies & Sequencing

* Do not start Phase 2.5 until Phase 2 (Yachts, Media & Basic Public Pages) is complete and its exit criteria pass.
* Phase 2.5 is a design-system and motion-language phase. It refines the look and feel before the full public website (Phase 4 CMS) and booking flow (Phase 5) are built.
* It must not change tenancy, auth, policies, or tenant isolation behaviour.
* It must not introduce new business features, tables, or routes beyond reusable presentation components and tokens.

## Inspiration Direction

Use these references as inspiration only. Do not copy designs directly.

- GSAP / CodePen-style cinematic scroll motion
- GSAP ScrollTrigger-style pinned and scrubbed animations
- Luxury slow-in/slow-out easing curves
- Awwwards-style typography layouts
- Large editorial headings revealed through hidden overflow masks
- Three.js / WebGL product showcase interactions
- Premium yacht, marina, Mediterranean, private charter, concierge, and luxury travel design language

## Motion Principles

- Motion should feel slow, confident, and premium.
- Avoid bouncy, playful, cheap SaaS animation.
- Use non-linear easing curves.
- Prefer slow-in/slow-out motion.
- Use staggered reveals for headings, cards, stats, and yacht media.
- Use scroll-triggered reveals only where they add value.
- Respect `prefers-reduced-motion`.
- Animations must not block booking flow usability.
- Motion must be smooth on mobile and degrade gracefully.

## Frontend Motion Stack

Default:

- Framer Motion for React component transitions.
- CSS transitions for simple hover/focus states.

Allowed where valuable:

- GSAP for advanced public-page cinematic sequences.
- GSAP ScrollTrigger for pinned/scrubbed scroll scenes.
- Three.js or React Three Fiber for lightweight 3D yacht/route/product-style scenes.

Rules:

- Do not use GSAP everywhere.
- Do not use Three.js for normal UI.
- Do not add heavy 3D unless there is a clear visual purpose.
- Public booking flow must remain fast and accessible.
- Use dynamic imports/lazy loading for heavy animation/3D components.
- Provide static fallback for mobile/low-power/reduced-motion users.

## Design System Scope

Create or update:

- typography scale
- colour palette
- spacing scale
- border radius rules
- shadow/elevation rules
- glass/blur usage rules
- button variants
- card variants
- section layout patterns
- page transition rules
- animation/easing tokens
- luxury image treatment rules
- mobile sticky CTA pattern
- RTL-safe layout rules

## Visual Direction

The public site should feel:

- luxury yacht charter
- Marbella / Mediterranean
- cinematic and editorial
- premium but not tacky
- modern but not generic SaaS
- high-trust for wealthy customers
- image-led
- smooth and responsive

Avoid:

- generic SaaS gradients
- boring dashboard card design
- cheap neon effects
- excessive glassmorphism
- childish bouncy animation
- overused AI landing page layouts
- slow, heavy pages that hurt mobile booking

## Key Components To Build

Create reusable public components:

- `LuxuryHero`
- `CinematicTextReveal`
- `MaskedHeadingReveal`
- `ScrollRevealSection`
- `LuxuryYachtCard`
- `YachtMediaRail`
- `PremiumCTA`
- `StickyMobileBookingCTA`
- `LuxuryStatBlock`
- `MarbellaDestinationBand`
- `RoutePreviewPanel`
- `LuxuryFAQ`
- `TestimonialMarquee` or elegant testimonial slider
- `SectionIntro`

Create reusable admin components:

- premium dashboard cards
- clean CRUD page header
- empty state
- status badge
- tenant-aware breadcrumb
- action toolbar

## Animation Tokens

Define reusable easing/duration tokens, for example:

```ts
export const motionTokens = {
  duration: {
    fast: 0.25,
    normal: 0.45,
    slow: 0.8,
    cinematic: 1.2,
  },
  ease: {
    luxury: [0.22, 1, 0.36, 1],
    slowInOut: [0.77, 0, 0.175, 1],
    softOut: [0.16, 1, 0.3, 1],
  },
  stagger: {
    tight: 0.04,
    normal: 0.08,
    slow: 0.14,
  },
}
```

## Performance & Accessibility Budget

* Heavy animation and 3D bundles must be dynamically imported and never block first paint of the booking flow.
* Three.js / React Three Fiber scenes must be lazy-loaded, isolated, and ship a static image fallback.
* GSAP/ScrollTrigger is allowed only on public marketing/landing pages, not in admin or booking UI.
* All motion must honour `prefers-reduced-motion` and degrade to opacity-only or no motion.
* Public pages must remain fast and usable on a 375px mobile device.

## Do Not Implement Yet

* CMS section editing (Phase 4)
* Booking flow logic (Phase 5)
* Stripe payments (Phase 6)
* Mapbox routes (Phase 7)
* AI generation (Phase 8)
* Any new tenant-owned tables, routes, or business logic
* GSAP or Three.js inside admin or booking flow screens

## Exit Criteria

* Documented design tokens exist: typography, colour, spacing, radius, shadow, easing, duration, stagger.
* Reusable luxury public components and premium admin components exist as described.
* Motion stack rules are followed: Framer Motion for normal UI, GSAP/ScrollTrigger only for advanced public cinematic sequences, Three.js/R3F only for isolated lazy-loaded 3D with static fallback.
* `prefers-reduced-motion` is respected everywhere.
* Public pages remain fast and accessible on mobile, including with heavy effects disabled.
* No tenancy, auth, policy, or tenant-isolation behaviour changed.

---

# Phase 3 — Services, Tariffs & Availability

## Goal

Add the commercial building blocks needed before bookings.

## Scope

### Database

Create or verify:

* `services`
* `tariffs`
* `availability_blocks`

Service/add-on fields:

* `id`
* `tenant_id`
* `name` JSON/translatable
* `description` JSON/translatable
* `price`
* `currency`
* `pricing_type`: `fixed`, `per_person`, `custom`
* `active`
* timestamps

Tariff/package fields:

* `id`
* `tenant_id`
* `yacht_id` nullable if tenant-wide
* `name` JSON/translatable
* `description` JSON/translatable
* `base_price`
* `currency`
* `duration_hours`
* `included_services` JSON
* `active`
* timestamps

Availability block fields:

* `id`
* `tenant_id`
* `yacht_id`
* `start_at`
* `end_at`
* `type`: `available`, `unavailable`, `maintenance`, `private_booking`
* `notes`
* timestamps

### Client Admin

Add CRUD for:

* services/add-ons
* tariffs/packages
* availability blocks

### Availability Logic

Add service class, for example:

* `BookingAvailabilityService`

It should handle:

* overlap detection
* checking if a requested slot conflicts with unavailable/maintenance/private booking blocks
* tenant-safe availability queries

### UI

* Admin services page
* Admin tariffs page
* Admin availability page
* Calendar view if manageable
* Mobile-friendly list fallback
* Clear availability block colours/statuses

### Public

Add read-only public sections/placeholders:

* services/add-ons preview
* tariffs/packages preview
* availability-aware CTA placeholder

### Tests

Add tests for:

* service tenant isolation
* tariff tenant isolation
* availability tenant isolation
* overlap detection
* unavailable slots block booking availability checks

## Do Not Implement Yet

* Full booking request flow
* Stripe payments
* AI
* Advanced calendar recurring rules
* Advanced Mapbox route editor

## Exit Criteria

* Tenant admin can manage services, tariffs, and availability
* Availability overlap logic works
* Public pages can display services/tariffs
* Tests pass

---

# Phase 4 — Guided CMS, Locales & RTL

## Goal

Build the structured multilingual landing page system.

## Scope

### Database

Create or verify:

* `pages`
* `page_sections`

Page fields:

* `id`
* `tenant_id`
* `slug`
* `title` JSON/translatable
* `status`: `draft`, `published`
* timestamps

Page section fields:

* `id`
* `tenant_id`
* `page_id` nullable if needed
* `type`
* `sort_order`
* `enabled`
* `status`: `draft`, `published`
* `content` JSON
* `settings` JSON
* timestamps

### Section Types

Support guided sections:

* `hero`
* `yacht_carousel`
* `destination`
* `sailing_map_intro`
* `amenities`
* `addons`
* `tariffs`
* `testimonials`
* `faq`
* `contact_cta`

### Localisation

Implement:

* locales: `en`, `es`, `ru`, `ar`, `fr`
* URL prefixes:

  * `/`
  * `/es`
  * `/ru`
  * `/ar`
  * `/fr`
* locale detection order:

  1. URL prefix
  2. user language cookie
  3. browser language
  4. tenant default language
* translatable JSON content fields
* locale fallback
* admin manual editing per language

### RTL

Implement:

* Arabic `dir="rtl"`
* RTL-aware layouts/components
* RTL-friendly spacing/alignment
* language switcher
* verify public sections in Arabic

### Client Admin

Add guided landing editor:

* reorder sections
* enable/disable sections
* edit content per locale
* preview draft
* publish changes
* no free-form page builder

### Public

Render published sections only on tenant landing page.

### Tests

Add tests for:

* tenant cannot edit another tenant’s page sections
* public renders published sections only
* draft sections hidden publicly
* locale fallback works
* Arabic page has RTL direction
* disabled sections not rendered

## Do Not Implement Yet

* AI draft generation
* Advanced animations beyond safe polish
* Customer booking form
* Stripe

## Exit Criteria

* Tenant landing page can be edited through guided sections
* Landing page renders in `en`, `es`, `ru`, `ar`
* Arabic RTL works
* Draft/publish behaviour works
* Tests pass

---

# Phase 5 — Booking Request Flow

## Goal

Implement the core customer booking request workflow without payment first.

## Scope

### Database

Create or verify:

* `customers`
* `bookings`
* `booking_addons`

Booking fields:

* `id`
* `tenant_id`
* `yacht_id`
* `customer_id` nullable if customer table is used
* `reference`
* `customer_name`
* `customer_email`
* `customer_phone`
* `status`
* `booking_date`
* `start_at`
* `end_at`
* `tariff_id`
* `selected_addons` JSON
* `estimated_total`
* `currency`
* `customer_message`
* `admin_note`
* timestamps

Booking statuses:

* `pending_review`
* `approved_pending_deposit`
* `rejected`
* `deposit_paid`
* `confirmed`
* `cancelled`

### Public Booking Flow

Add `/book/{yacht}`.

Customer can select:

* yacht
* date/time
* tariff/package
* add-ons
* customer name
* customer email
* phone optional
* message optional

Rules:

* Customer account not required for MVP
* Flow should be completable in under 5 steps
* Mobile-first
* Availability conflicts should block invalid request
* Booking starts as `pending_review`
* Unique booking reference generated
* Show `/booking/{reference}` secure booking status page

### Client Admin

Add booking request management:

* booking list
* booking detail
* approve booking
* reject booking
* set deposit amount placeholder
* add internal note
* status badges
* filters by status

### Services

Add:

* `BookingService`
* status transition methods
* estimated total calculation
* availability conflict check before creating request

### Emails/Notifications

Add placeholders/events for:

* customer request received
* owner/admin new booking request
* booking rejected

Actual polished email templates can be improved later.

### Tests

Add tests for:

* public booking request creates `pending_review`
* booking reference generated
* unavailable slot cannot be requested
* admin can approve booking
* admin can reject booking
* invalid status transitions blocked
* tenant admin cannot see another tenant’s bookings
* booking status page resolves safely

## Do Not Implement Yet

* Stripe checkout/payment link
* Stripe webhook
* Tenant subscription billing
* AI

## Exit Criteria

* Customer can submit booking request
* Admin can approve/reject
* Booking status page works
* Tenant isolation and status machine tests pass

---

# Phase 6 — Stripe Deposit Payments

## Goal

Complete request → approve → deposit payment → confirmation flow.

## Scope

### Database

Create or verify:

* `payments`
* optional `stripe_webhook_events` for idempotency

Payment fields:

* `id`
* `tenant_id`
* `booking_id`
* `provider`: `stripe`, `manual`
* `provider_reference`
* `amount`
* `currency`
* `status`
* `metadata` JSON
* `paid_at`
* timestamps

Payment statuses:

* `pending`
* `paid`
* `failed`
* `cancelled`
* `refunded`

### Stripe Deposit Flow

When admin approves booking:

* admin sets deposit amount
* app creates Stripe Checkout Session or payment link
* payment record created as pending
* booking moves to `approved_pending_deposit`
* customer receives payment link
* booking status page shows payment action

### Webhook

Implement Stripe webhook endpoint.

Must:

* verify Stripe signature
* be idempotent
* handle duplicate webhook delivery safely
* confirm only after valid successful payment event
* update payment as `paid`
* update booking as `deposit_paid` or `confirmed` according to chosen status flow
* never trust client-side success alone

### Manual Fallback

Add manual payment fallback:

* admin can mark deposit as manually paid
* requires note
* creates audit log
* updates payment and booking status safely

### Emails/Notifications

Add/complete:

* deposit payment requested
* deposit paid
* booking confirmed
* admin confirmation notification

### Tests

Add tests for:

* payment link/session created on approval
* invalid webhook signature rejected
* successful webhook marks payment paid
* duplicate webhook does not double-update
* booking only confirmed after valid payment
* manual payment fallback creates audit log
* tenant isolation

## Do Not Implement Yet

* Tenant subscription billing
* Stripe Connect
* Refund automation unless simple and safe

## Exit Criteria

* End-to-end booking deposit flow works in Stripe test mode
* Webhook is secure and idempotent
* Manual fallback works
* Tests pass

---

# Phase 7 — Mapbox Sailing Routes

## Goal

Add interactive sailing map and route display without overbuilding route drawing tools.

## Scope

### Database

Create or verify:

* `yacht_routes`

Yacht route fields:

* `id`
* `tenant_id`
* `yacht_id` nullable if tenant-wide
* `name` JSON/translatable
* `description` JSON/translatable
* `coordinates` JSON
* `route_type`: `marina`, `route`, `anchor_spot`, `package_route`
* `active`
* timestamps

### Client Admin

Add simple route management:

* create route/card
* edit route/card
* mark active/inactive
* manually enter coordinates JSON or simple coordinate fields
* no advanced drawing tool yet

### Public

Add Mapbox display to:

* tenant landing map section
* yacht detail page where relevant

Rules:

* Mapbox token from `.env`
* If token missing, show graceful route-card fallback
* On mobile, map collapses cleanly with route cards below
* Map should not break booking flow
* Respect reduced-motion where relevant

### Tests

Add tests for:

* tenant route isolation
* inactive routes hidden publicly
* missing Mapbox token fallback does not crash
* public route data scoped to current tenant

## Do Not Implement Yet

* Advanced route drawing
* Live GPS
* External marina API integrations

## Exit Criteria

* Public route map works with Mapbox token
* Mobile fallback works
* Admin can manage basic routes
* Tests pass

---

# Phase 8 — AI Draft Generation

## Goal

Allow admins to generate landing/page copy drafts using AI without auto-publishing.

## Scope

### Database

Create or verify:

* `ai_generation_jobs`

AI generation job fields:

* `id`
* `tenant_id`
* `user_id`
* `status`: `pending`, `running`, `completed`, `failed`
* `input_notes`
* `input_media_ids` JSON
* `target_locales` JSON
* `output` JSON
* `error_message`
* timestamps

### Service

Add:

* `AiDraftService`
* OpenAI API integration via config/services
* structured output schema
* queue job using database queue

### Inputs

Admin can provide:

* yacht images
* business/yacht notes
* target locales
* desired section types

### Outputs

AI can draft:

* hero copy
* yacht captions
* amenities/services copy
* Marbella/destination copy
* FAQ
* SEO title/description
* translations

### Safety Rules

* AI must never auto-publish
* AI output saved as draft only
* Admin must review and publish manually
* UI must show:

  * “AI draft”
  * “Not published”
  * “Review required”
* Publishing must be explicit
* Overwrite/publish should require confirmation

### Super Admin

Add AI job overview placeholder/list:

* tenant
* status
* created by
* created at
* error if failed

### Tests

Add tests for:

* AI job creates draft content only
* draft does not appear publicly before publishing
* failed job stores error safely
* tenant cannot see another tenant’s AI job
* real OpenAI API is mocked/faked in tests

## Do Not Implement Yet

* Auto-publishing
* Fully autonomous page builder
* Image generation unless separately approved

## Exit Criteria

* Admin can generate AI draft
* AI output remains unpublished until reviewed
* Tests prove draft-only behaviour
* Queue job works with database queue

---

# Phase 9 — Super Admin & Tenant Lifecycle

## Goal

Build platform operations needed to manage tenants safely.

## Scope

### Super Admin Pages

Add:

* platform overview
* tenants list
* tenant detail
* create tenant
* update tenant
* tenant status management
* assign client admin
* payment overview placeholder
* AI jobs overview
* audit logs viewer
* support/internal messages placeholder
* feature flags placeholder

### Tenant Statuses

Support:

* `active`
* `suspended`
* `cancelled`

Rules:

* suspended tenant public site shows maintenance/suspended page
* cancelled tenant public site blocked
* client admin access either blocked or limited with clear message
* platform super admin can still inspect tenant

### Audit Logs

Create or verify:

* `audit_logs`

Track important actions:

* tenant created/updated/suspended
* manual payment marked paid
* booking approved/rejected
* AI draft published
* user role changes

### Tests

Add tests for:

* platform super admin can manage tenants
* client admin cannot access super admin area
* suspended tenant blocked publicly
* audit log created for important actions

## Do Not Implement Yet

* Tenant subscription billing
* Custom domains
* Stripe Connect
* WhatsApp

## Exit Criteria

* Super admin can manage tenant lifecycle
* Suspended/cancelled tenants are blocked correctly
* Audit logs work
* Tests pass

---

# Phase 10 — Tenant Subscription Billing

## Goal

Add SaaS subscription billing for yacht owners/tenants after the core product works.

## Scope

This phase is for platform billing, not customer booking deposit payments.

### Database

Create or verify:

* `tenant_subscriptions` or equivalent
* optional `stripe_webhook_events` reuse if already created

Subscription fields:

* `id`
* `tenant_id`
* `stripe_customer_id`
* `stripe_subscription_id`
* `plan`
* `status`
* `current_period_start`
* `current_period_end`
* `cancel_at_period_end`
* metadata JSON
* timestamps

### Stripe

Implement:

* tenant subscription checkout
* billing portal
* webhook sync
* subscription status sync
* idempotent webhook handling

### Tenant Access Rules

* active subscription can use tenant dashboard
* failed/cancelled subscription can trigger warnings or suspension rules
* manual override by platform super admin

### Client Admin

Add billing page:

* current plan
* billing status
* checkout/upgrade
* billing portal link
* invoices placeholder if available

### Super Admin

Add:

* tenant subscription overview
* manual subscription/status override
* billing event log

### Tests

Add tests for:

* subscription checkout created
* webhook activates tenant
* duplicate webhook safe
* cancelled subscription updates tenant state
* manual override works
* tenant isolation

## Do Not Implement Yet

* Stripe Connect split payouts
* Complex plan metering
* Usage-based billing unless explicitly required

## Exit Criteria

* Tenant subscription billing works in Stripe test mode
* Subscription status sync is safe
* Tenant access rules work
* Tests pass

---

# Phase 11 — Marketing Site, Deployment & Launch Hardening

## Goal

Prepare for production launch and first Marbella tenant.

## Scope

### Marketing Site

Add public marketing pages on main domain:

* home
* pricing
* contact
* demo/request access
* privacy policy placeholder
* terms placeholder

### SEO

Add:

* meta title/description support
* sitemap
* robots.txt
* canonical URL basics
* Open Graph basics
* public yacht/page SEO fields if not already present

### Deployment Docs

Create/update:

* `docs/DEPLOYMENT.md`
* `.env.production.example`
* Nginx config examples:

  * marketing domain
  * app domain
  * wildcard tenant subdomains
* Supervisor queue config
* Laravel scheduler cron
* deploy script example
* backup strategy

### Production Stack

Document:

* Ubuntu 24.04 LTS
* Nginx
* PHP-FPM 8.3+
* PostgreSQL
* Node.js asset build
* Supervisor
* Cron
* Cloudflare DNS/WAF
* SSL via Cloudflare Origin certs or Certbot
* off-server daily backups

### Launch Hardening

* rate limiting
* form spam protection consideration
* error pages
* logging
* basic monitoring notes
* backup restore notes
* acceptance test checklist
* mobile booking smoke test
* Arabic RTL smoke test
* Stripe webhook live/test mode checklist

### Tests

Run full test suite.

Optional:

* Playwright mobile booking smoke test
* visual checks for public landing page

## Exit Criteria

* Production deployment guide ready
* Marketing site exists
* Full test suite passes
* MVP acceptance checklist complete
* First tenant can be onboarded

---

# Post-MVP Backlog

Do not implement these during MVP unless explicitly requested.

* Custom domains through Cloudflare custom hostnames
* Redis for cache/queue at scale
* Stripe Connect for split payouts
* WhatsApp notifications
* Customer accounts
* Seasonal/dynamic pricing
* Advanced analytics
* OTA integrations
* Separate database server
* Advanced route drawing tools
* Live GPS/tracking
* Advanced CRM
* Multi-location expansion beyond Marbella
* Marketplace mode with multiple yacht owners under one public marketplace

---

# Local Development Reference

| Area      | URL               |
| --------- | ----------------- |
| Marketing | `yls.test`        |
| App       | `app.yls.test`    |
| Tenant    | `{slug}.yls.test` |

| Item             | Default                                       |
| ---------------- | --------------------------------------------- |
| Database         | PostgreSQL 16+                                |
| Queue            | `php artisan queue:work`                      |
| Scheduler        | `php artisan schedule:work` locally if needed |
| Stripe CLI       | `stripe listen --forward-to ...`              |
| Default currency | EUR                                           |
| Default locale   | en                                            |
| Required locales | en, es, ru, ar                                |

---

# Risk Register

| Risk                                   | Mitigation                                                             |
| -------------------------------------- | ---------------------------------------------------------------------- |
| Cross-tenant data leak                 | Tenant scope, policies, middleware, and Pest tests from Phase 1 onward |
| Tenant-owned table missing `tenant_id` | Enforce through database review and tests before each phase completion |
| Public pages showing drafts            | Draft/published status checks in CMS and AI tests                      |
| AI auto-publishes bad content          | AI draft-only rule, explicit admin publish, tests                      |
| Stripe webhook duplicates              | Idempotent webhook event storage/checks                                |
| Booking payment race condition         | Confirm booking only after verified webhook/manual admin action        |
| Availability conflicts                 | Central availability service and overlap tests                         |
| RTL regressions                        | Arabic direction support and smoke checks from Phase 4 onward          |
| Image-heavy pages slow on mobile       | Lazy loading and responsive image sizes                                |
| DB queue backlog                       | Supervisor monitoring; acceptable for MVP, Redis later                 |
| Scope creep                            | Cursor must implement one phase only and avoid post-MVP items          |
