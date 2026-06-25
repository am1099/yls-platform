# Yacht Leisure Services — Architecture

## Summary

Multi-tenant Laravel SaaS for yacht owners — Marbella first, globally expandable. Each client manages multiple yachts, multilingual landing pages, yacht content, availability, services/add-ons, tariffs, booking requests, payments, and customers.

**Stack:** Laravel 13 + React 19/Inertia + PostgreSQL on a self-managed EU VPS, Cloudflare in front. No Redis or Supabase for MVP.

## Domains & Routing

| Host | Purpose |
|------|---------|
| `yachtleisure.com` | Marketing site |
| `app.yachtleisure.com` | Client admin + platform super admin |
| `{client-slug}.yachtleisure.com` | Tenant public website |

Custom domains supported **post-MVP** via Cloudflare custom hostname flow.

### Tenant Resolution

1. Resolve tenant from **request hostname** before public pages or admin tenant data loads.
2. Middleware runs early (before route model binding on tenant resources).
3. Extract slug from subdomain; look up `tenants.slug`.
4. Reject unknown/inactive/suspended tenants appropriately (404 or maintenance).
5. Bind tenant to `TenantContext` service.
6. `app.yachtleisure.com` resolves tenant from authenticated user's active tenant (session), not subdomain.

```
Customer/Admin → Cloudflare → Nginx → Laravel → Inertia/React
                                      ↓
                    PostgreSQL · Storage · DB Queue · Stripe · OpenAI · Mapbox · Mail
```

## Tech Stack

| Layer | Choice |
|-------|--------|
| Backend | Laravel 13, PHP 8.3+, Laravel Boost |
| Frontend | React 19 via Inertia |
| Auth | Laravel Breeze / official React starter kit + custom roles |
| UI | Tailwind CSS 4, shadcn/ui |
| Animation | Framer Motion |
| Database | PostgreSQL only (not Supabase) |
| Queue / Cache / Session | Laravel database drivers |
| Payments | Stripe, EUR-first, manual payment fallback |
| Maps | Mapbox GL JS |
| AI | OpenAI API — image/text-to-page **draft** generation |
| File storage | Local disk (dev), S3-compatible (production) |
| Hosting | EU VPS, Ubuntu 24.04 LTS |
| Web server | Nginx + PHP-FPM |
| Process manager | Supervisor (queue workers) |
| DNS/CDN | Cloudflare wildcard DNS for tenant subdomains |
| Testing | Pest, Laravel HTTP tests, Playwright optional for booking UI |

### Explicitly Out of Scope (MVP)

- Redis
- Supabase
- WhatsApp integration

## Multi-Tenancy

- Shared database, shared schema, row-level isolation via `tenant_id`.
- **Every tenant-owned table must include `tenant_id`.**
- One paying client → one tenant → many yachts.

## Application Areas

### Public Tenant Website (`{slug}.yachtleisure.com`)

| Route | Purpose |
|-------|---------|
| `/` | Tenant landing page (guided CMS sections) |
| `/yachts/{slug}` | Yacht detail |
| `/book/{yacht}` | Booking flow (≤ 5 steps, mobile-first) |
| `/booking/{reference}` | Secure booking status page |
| `/contact` | Contact form |

**Landing sections (guided CMS, not free-form builder):** animated hero, yacht carousel/gallery, Marbella/destination, interactive sailing map (marina, routes, anchor spots, package routes), amenities/services, add-ons, tariffs/packages, testimonials, FAQ, contact.

Locale prefix routes: `/es`, `/ru`, `/ar` (see locale detection in `UI_UX_RULES.md`).

### Client Admin Dashboard (`app.yachtleisure.com`)

Dashboard, yachts CRUD, media library, guided landing page editor, services/add-ons, tariffs/packages, availability calendar, booking requests, customers, payments, employees, settings (branding, languages, domains, Stripe/manual payment).

### Super Admin Dashboard (`app.yachtleisure.com`)

Platform overview, tenants/clients, subscriptions, domain/subdomain management, AI generation jobs, support messages, payment overview, audit logs, feature flags.

## Key Services

| Service | Path | Responsibility |
|---------|------|----------------|
| Tenancy | `Services/Tenancy/` | Hostname resolution, `TenantContext` |
| Booking | `Services/Booking/` | Availability, status machine, deposit flow |
| Payments | `Services/Payments/` | Stripe checkout links, webhooks, manual fallback |
| AI | `Services/AI/` | OpenAI structured drafts only |
| Maps | `Services/Maps/` | Mapbox config, routes |
| Localization | `Services/Localization/` | Locale detection, JSON resolution, RTL |

## Booking Flow (High Level)

1. Customer selects yacht, date, route, add-ons on public site.
2. App stores booking as `pending_review`; emails customer + owner.
3. Owner approves and sets deposit amount.
4. App creates Stripe payment link/checkout session; emails customer.
5. Customer pays deposit; Stripe webhook `payment_succeeded`.
6. App marks booking `deposit_paid` / `confirmed`; sends confirmation emails.

Manual payment fallback when tenant disables Stripe for bookings.

## AI Landing Page Generation

1. Client admin uploads yacht images and notes.
2. App stores media; calls OpenAI with structured output schema.
3. AI returns draft sections, captions, amenities, SEO copy.
4. App saves as **draft** `page_sections` only.
5. Admin reviews, edits, explicitly publishes.

**AI must never auto-publish.**

## Security Boundaries

- Tenant isolation: middleware, global scopes, policies, form requests.
- Stripe webhooks: signature verification, idempotency, metadata-based tenant/booking resolution.
- Booking status page: access via signed URL or reference + email verification.
- Super admin routes isolated from tenant policies.

## Deployment (MVP)

| Component | Detail |
|-----------|--------|
| VPS | EU provider (Hetzner, OVH, DigitalOcean); ~4 vCPU, 8 GB RAM, 160 GB NVMe |
| OS | Ubuntu 24.04 LTS |
| Stack | Nginx, PHP-FPM 8.3+, PostgreSQL, Node (asset builds), Supervisor, Cron |
| SSL | Cloudflare Origin or Certbot |
| Backups | Daily off-server |
| CI/CD | GitHub → deploy script / GitHub Action |

Separate DB server only when traffic grows.

## Project Structure (Target)

```
app/
  Actions/
  Http/Controllers/
    Public/
    ClientAdmin/
    SuperAdmin/
  Models/Concerns/BelongsToTenant.php
  Models/Scopes/TenantScope.php
  Policies/
  Services/
    Tenancy/
    Booking/
    Payments/
    AI/
    Maps/
    Localization/
resources/js/
  Pages/
    Public/
    ClientAdmin/
    SuperAdmin/
  Components/
    Public/
    Admin/
    Booking/
    Maps/
    ui/              # shadcn/ui
routes/
  web.php
  auth.php
  console.php
docs/
```

## Locale Architecture

- MVP locales: `en`, `es`, `ru`, `ar` (Arabic = full RTL).
- Translatable content: JSON per locale in JSONB columns.
- Detection order: URL prefix → language cookie → browser `Accept-Language` → tenant default.
