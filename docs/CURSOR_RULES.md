# Yacht Leisure Services — Cursor Rules

Strict implementation rules for AI-assisted development. Read `docs/` before coding.

## Project Context

- Multi-tenant Laravel SaaS — Marbella MVP → global.
- Stack: Laravel 13, PHP 8.3+, React 19/Inertia, PostgreSQL, Tailwind 4, shadcn/ui, Stripe (EUR-first), Mapbox, OpenAI.
- Auth: Laravel Breeze / official React starter kit + custom roles.
- Testing: Pest + HTTP tests; Playwright optional for booking UI.
- MVP locales: `en`, `es`, `ru`, `ar` (Arabic = RTL).
- **No Redis, Supabase, or WhatsApp in MVP.**

## General

1. Read relevant `docs/` files before implementing.
2. Minimize scope — change only what the task requires.
3. Match existing conventions; use `Actions/` for single-purpose operations where appropriate.
4. Never commit `.env`, secrets, or Stripe keys.
5. Do not build features outside current phase (`docs/PHASE_PLAN.md`).
6. Use **guided CMS sections**, not a free-form page builder.

---

## Multi-Tenancy

1. Resolve tenant from hostname **before** public pages or tenant admin data loads.
2. `ResolveTenantFromHostname` middleware on `{slug}.yachtleisure.com`.
3. `TenantContext` service bound per request.
4. `app.yachtleisure.com`: tenant from auth session / active tenant selector.
5. Super admin may bypass tenant scope only via explicit platform context.
6. Custom domains: stub only until post-MVP Cloudflare flow.

---

## tenant_id Protection

1. **Every tenant-owned table: `tenant_id` NOT NULL** — no exceptions.
2. `BelongsToTenant` trait: auto-set `tenant_id` on `creating`.
3. `TenantScope`: auto-filter reads when context exists.
4. **Never accept `tenant_id` from request input** — strip/reject in Form Requests.
5. Scoped route model binding for all tenant resources.
6. Queue jobs: pass `tenantId`; restore context in `handle()`.
7. Pest tests: cross-tenant access must fail.
8. Seeders/factories always set explicit `tenant_id`.

---

## Roles & Policies

### Platform

| Role | Flag / check |
|------|----------------|
| Super Admin | `users.is_super_admin = true` |

### Tenant (`tenant_user.role`)

| Role | Permissions |
|------|-------------|
| `client_admin` | Full tenant: yachts, CMS publish, tariffs, services, bookings, payments, employees, settings |
| `client_staff` | Bookings, customers, yacht read/update; **no** CMS publish, billing, team delete, settings |

### Policy Rules

1. One Policy per model (`YachtPolicy`, `BookingPolicy`, …).
2. Every method checks: tenant membership + role + `$model->tenant_id`.
3. `$this->authorize()` in controllers — never UI-only hiding.
4. Super admin: `EnsureSuperAdmin` middleware; separate from tenant policies.
5. Customer (public): no auth; booking status via reference + optional email token.

---

## Multilingual JSON Content

1. JSONB shape: `{"en":"...", "es":"...", "ru":"...", "ar":"..."}`.
2. Validate keys ⊆ `config('yls.locales')`; require `en`.
3. Public detection order: **URL prefix → cookie → browser → tenant default**.
4. Resolve display: active locale → tenant default → `en`.
5. Cast JSONB to `array` on models.
6. AI translation drafts: same draft/publish rules as primary content.

---

## Arabic RTL

1. `locale === 'ar'` → `dir="rtl"` on root HTML.
2. Share `direction: 'rtl' | 'ltr'` via Inertia.
3. Logical Tailwind only for layout spacing/alignment.
4. Test new components in RTL before marking done.

---

## Booking Statuses

```
pending_review  → approved_pending_deposit | rejected
approved_pending_deposit → deposit_paid     | cancelled
deposit_paid    → confirmed
confirmed       → completed        | cancelled
```

1. Implement in `Services/Booking/BookingService::transitionTo()`.
2. Illegal transitions throw / validation error.
3. Set timestamps: `approved_at`, `deposit_paid_at`, `confirmed_at`, `cancelled_at`.
4. Availability blocks: `pending_review`, `approved_pending_deposit`, `deposit_paid`, `confirmed`.
5. Public routes never expose `internal_notes`.
6. `/booking/{reference}`: verify access (signed URL or email match).

### Deposit Payment

1. On approve → set `deposit_amount`, transition to `approved_pending_deposit`.
2. Create Stripe Checkout Session / payment link via `Services/Payments/`.
3. Store `payments` row with `status = pending`.
4. Manual fallback: `client_admin` marks payment succeeded when tenant config allows.

---

## Stripe Webhook Safety

1. Verify signature: `Stripe\Webhook::constructEvent()`.
2. **Idempotency:** insert `stripe_event_id` into `stripe_webhook_events`; skip duplicates.
3. Resolve tenant/booking from Stripe **metadata** — not unverified body fields alone.
4. Queue processing (database queue); return 200 after dispatch.
5. Handle minimum:
   - `checkout.session.completed` (booking deposits)
   - `payment_intent.succeeded`
   - `customer.subscription.updated` / `deleted`
   - `invoice.payment_failed`
6. Confirm booking **only after** valid payment webhook (or manual admin mark).
7. Never log card data; test mode in dev.

---

## AI Draft-Only Generation

1. `Services/AI/AiDraftService` — structured output schema only.
2. Input: uploaded media + admin notes.
3. Output: draft `page_sections` with `status = draft`, `ai_generated = true`.
4. **Never** set `published` or touch `published_at` in AI code paths.
5. Publish only via explicit ClientAdmin action (`client_admin` or delegated policy).
6. Confirm dialog when overwriting published content.
7. Log jobs in `ai_generation_jobs`.
8. Rate limit per tenant.
9. No cron/auto-generation without human trigger.

---

## Mobile-First UI

1. Tailwind mobile-first (base → `md:` → `lg:`).
2. All public pages usable at 375px before desktop polish.
3. Booking flow ≤ 5 steps on mobile.
4. Sticky booking CTA on yacht detail.
5. Map section: collapsed map + cards below on mobile.
6. Playwright smoke tests optional but recommended for booking flow.

---

## Infrastructure Constraints (MVP)

| Use | Avoid |
|-----|-------|
| `QUEUE_CONNECTION=database` | Redis |
| `CACHE_STORE=database` | Redis |
| `SESSION_DRIVER=database` | Redis |
| PostgreSQL via Laravel | Supabase SDK |
| Local disk / S3-compatible storage | — |
| Nginx + PHP-FPM 8.3+ on Ubuntu 24.04 | — |
| Supervisor for `queue:work` | — |

If asked for Redis/Supabase/WhatsApp, propose Laravel-native alternative.

---

## File & Code Conventions

```
app/Actions/
app/Http/Controllers/Public/
app/Http/Controllers/ClientAdmin/
app/Http/Controllers/SuperAdmin/
app/Services/Tenancy/TenantContext.php
app/Services/Booking/BookingService.php
app/Services/Payments/StripeService.php
app/Services/AI/AiDraftService.php
app/Services/Maps/MapboxService.php
app/Services/Localization/LocaleService.php
resources/js/Pages/Public/
resources/js/Pages/ClientAdmin/
resources/js/Pages/SuperAdmin/
resources/js/Components/Booking/
resources/js/Components/Maps/
```

- Official Laravel React starter kit as base.
- Form Requests for all mutating endpoints.
- Inertia shared props: `locale`, `direction`, `auth`, `tenant`, `flash`.

---

## Testing Requirements (Pest)

- [ ] Subdomain resolves correct tenant
- [ ] Client admin cannot access other tenant records
- [ ] Public locale + Arabic RTL props correct
- [ ] AI creates draft only
- [ ] Booking creates `pending_review`
- [ ] Approval creates payment link
- [ ] Webhook confirms booking after valid payment only
- [ ] Suspended tenant blocked from public pages

---

## Documentation

Update relevant `docs/` file in the same PR when changing architecture, schema, or product scope.
