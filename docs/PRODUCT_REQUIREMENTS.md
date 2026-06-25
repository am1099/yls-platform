# Yacht Leisure Services — Product Requirements (MVP)

## Vision

Enable yacht owners in Marbella (and later globally) to run a professional multilingual presence: landing pages, yacht fleet, availability, services/add-ons, tariffs, booking requests, deposit payments, and customer management — without building a custom website.

**Product name:** Yacht Leisure Services  
**Launch geography:** Marbella, Spain  
**Default currency:** EUR

## Users & Roles

| Role | Access |
|------|--------|
| **Platform Super Admin** | All tenants, plans, subscriptions, support, domains, AI jobs, audit logs, feature flags |
| **Client Admin** | Own tenant: dashboard, yachts, CMS, tariffs, services, bookings, customers, payments, employees, settings |
| **Client Staff** | Limited booking, customer, and yacht operations (no publish, billing, or team delete) |
| **Customer** | Public booking flow; no account required for MVP |

One paying client = one tenant. A tenant may own **multiple yachts**.

## MVP Feature Scope

### In Scope

**Marketing site** (`yachtleisure.com`) — landing, pricing, contact, sign-up CTA.

**Public tenant site** (`{slug}.yachtleisure.com`)

- Routes: `/`, `/yachts/{slug}`, `/book/{yacht}`, `/booking/{reference}`, `/contact`
- Guided landing sections: hero, yacht gallery, destination, sailing map, amenities, add-ons, tariffs, testimonials, FAQ, contact
- Mobile-first booking flow (≤ 5 steps), sticky mobile CTA
- Secure booking status page by reference
- Locales: en, es, ru, ar with RTL for Arabic

**Client admin** (`app.yachtleisure.com`)

- Dashboard, yachts CRUD, media library
- Guided landing page editor (section-based, not free page builder)
- Services/add-ons, tariffs/packages
- Availability calendar
- Booking request management (approve → deposit payment link)
- Customers list
- Payments (Stripe + manual fallback setting)
- Employee invites (Client Admin / Client Staff roles)
- Settings: branding, languages, domains, payment config

**Super admin** (`app.yachtleisure.com`)

- Tenants, subscriptions, domains, AI jobs, support, payment overview, audit logs, feature flags

**Integrations**

- Stripe: tenant subscriptions + booking deposit payment links + webhooks
- Mapbox: interactive sailing maps (marina, routes, anchor spots)
- OpenAI: draft page section generation from images/text
- Transactional email (provider TBD)

### Out of Scope (MVP)

- Redis, Supabase, WhatsApp
- Auto-publish AI content
- Custom tenant domains (Cloudflare flow — post-MVP)
- Customer accounts / loyalty
- Mobile native apps
- OTA / channel manager integrations

## Booking Flow

```
Customer selects yacht, date, route, add-ons
  → Submit request (availability check)
  → Status: pending_review
  → Email: customer (received) + owner (new request)
  → Owner approves + sets deposit amount
  → Stripe payment link sent to customer
  → Customer pays deposit
  → Webhook: payment_succeeded
  → Status: deposit_paid → confirmed
  → Confirmation emails to customer + owner
```

Manual payment path: owner marks deposit received when tenant uses manual fallback.

## Booking Statuses

| Status | Meaning | Customer-visible |
|--------|---------|------------------|
| `pending_review` | Awaiting owner approval | "Request received" |
| `approved_pending_deposit` | Approved; payment link sent | "Approved — pay deposit" |
| `deposit_paid` | Deposit received via Stripe/manual | "Deposit received" |
| `confirmed` | Fully confirmed for charter | "Confirmed" |
| `rejected` | Rejected by owner | "Rejected" |
| `cancelled` | Cancelled after confirmation | "Cancelled" |
| `completed` | Trip finished | "Completed" |

Terminal: `rejected`, `cancelled`, `completed`.

## AI Content Rules

- AI analyzes uploaded yacht images + admin notes; returns structured draft sections.
- Saves as `draft` `page_sections` with `ai_generated = true`.
- Admin reviews, edits each locale manually, explicitly publishes.
- AI may generate translation drafts; admin reviews before publishing each locale.
- Never auto-publish. Never overwrite published content without confirmation.

## Billing

| Type | Method |
|------|--------|
| Platform subscription | Stripe (gates tenant public site when inactive/suspended) |
| Booking deposit | Stripe payment link (EUR-first) or manual fallback per tenant setting |

Webhook-driven state sync for subscriptions and booking payments.

## Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| Mobile-first | Public booking completable on iOS/Android viewports |
| Booking steps | ≤ 5 steps on mobile |
| Performance | Responsive images, lazy loading; LCP < 2.5s on 4G target |
| Uptime | 99.5% MVP |
| Data residency | EU VPS |
| Accessibility | WCAG 2.1 AA where feasible; `prefers-reduced-motion` respected |
| Security | Tenant isolation, CSRF, Stripe signature verification |

## Test Plan (MVP Acceptance)

- [ ] Tenant subdomain resolves correct tenant
- [ ] Client admin cannot access another tenant's records
- [ ] Public pages render correct language; Arabic RTL correct
- [ ] AI generation creates draft content only
- [ ] Booking request creates `pending_review`
- [ ] Owner approval creates payment link
- [ ] Stripe webhook confirms booking only after valid payment
- [ ] Map renders marina and sailing routes on desktop/mobile
- [ ] Mobile booking flow works across viewport sizes
- [ ] Suspended tenant no longer serves public pages

## Assumptions

- WhatsApp excluded from MVP.
- Redis excluded; database drivers for queue/cache/session.
- Supabase excluded; PostgreSQL via Laravel only.
- Infrastructure self-hosted on EU VPS.
- Email via SMTP/transactional provider (Mailgun/Postmark — TBD).
- Single timezone per tenant default: `Europe/Madrid`.
- Guided CMS sections only — not a free-form page builder.
