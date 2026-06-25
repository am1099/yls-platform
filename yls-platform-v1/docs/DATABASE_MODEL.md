# Yacht Leisure Services — Database Model

## Conventions

- **Internal PK:** `bigint` auto-increment (`id`).
- **Public IDs:** `uuid` column where exposed in URLs/APIs (indexed).
- **Timestamps:** `created_at`, `updated_at`; soft deletes where noted.
- **Tenant isolation:** Every tenant-owned row includes `tenant_id` NOT NULL (FK → `tenants.id`, indexed).
- **Multilingual content:** JSONB keyed by locale (`en`, `es`, `ru`, `ar`).
- **Currency:** Default `EUR`.

## Entity Relationships

```
tenants ──┬── users (via tenant_user)
          ├── yachts ──┬── media_assets
          │            ├── availability_blocks
          │            ├── yacht_routes
          │            └── bookings
          ├── page_sections (via pages)
          ├── services
          ├── tariffs
          └── bookings ──┬── booking_addons
                         └── payments

services ── booking_addons
```

---

## Global / Platform Tables

### tenants

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| uuid | uuid | Public identifier |
| name | string | Business name |
| slug | string unique | `{slug}.yachtleisure.com` |
| primary_domain | string nullable | Custom domain (post-MVP) |
| plan | string | e.g. `starter`, `pro` |
| status | enum | `active`, `suspended`, `pending` |
| default_locale | string(5) | Default `en` |
| supported_locales | jsonb | Subset of MVP locales |
| timezone | string | Default `Europe/Madrid` |
| stripe_customer_id | string nullable | |
| branding | jsonb | Logo, colors, contact |
| payment_settings | jsonb | Stripe enabled, manual fallback, deposit rules |
| created_at, updated_at | timestamps | |

### users

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| uuid | uuid | |
| name | string | |
| email | string unique | |
| password | string | |
| is_super_admin | boolean default false | Platform Super Admin |
| locale | string(5) nullable | UI preference |
| email_verified_at | timestamp nullable | |
| created_at, updated_at | timestamps | |

### tenant_user

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK | |
| user_id | FK | |
| role | enum | `client_admin`, `client_staff` |
| created_at, updated_at | timestamps | |

Unique: `(tenant_id, user_id)`.

### subscriptions

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK | |
| stripe_subscription_id | string unique | |
| stripe_price_id | string | |
| status | enum | `active`, `past_due`, `cancelled`, `trialing` |
| current_period_end | timestamp | |
| created_at, updated_at | timestamps | |

### stripe_webhook_events

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| stripe_event_id | string unique | Idempotency |
| type | string | |
| processed_at | timestamp | |
| payload | jsonb | |
| created_at | timestamp | |

### audit_logs (platform)

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| user_id | FK nullable | |
| tenant_id | FK nullable | |
| action | string | |
| subject_type, subject_id | morphs | |
| properties | jsonb | |
| created_at | timestamp | |

---

## Tenant-Owned Tables (tenant_id required)

> **Rule:** All queries MUST filter by `tenant_id`. Use `BelongsToTenant` + `TenantScope`.

### yachts

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| uuid | uuid | |
| name | jsonb | Multilingual |
| slug | string | Unique per tenant |
| description | jsonb | Multilingual |
| location_city | string | e.g. Marbella |
| marina | string | |
| capacity | int | |
| specs | jsonb | Length, cabins, etc. |
| status | enum | `draft`, `published`, `archived` |
| sort_order | int | |
| created_at, updated_at, deleted_at | | |

Unique: `(tenant_id, slug)`.

### media_assets

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| yacht_id | FK nullable | Null = tenant media library |
| path | string | |
| alt | jsonb | Multilingual |
| type | enum | `image`, `video` |
| sort_order | int | |
| created_at, updated_at | timestamps | |

### yacht_routes

Sailing routes / package routes for map section.

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| yacht_id | FK nullable | Tenant-wide or per-yacht |
| name | jsonb | Multilingual |
| geojson | jsonb | Mapbox route geometry |
| waypoints | jsonb | Marina, anchor spots, POIs |
| sort_order | int | |
| created_at, updated_at | timestamps | |

### services

Amenities / add-on services offered by tenant.

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| name | jsonb | Multilingual |
| description | jsonb | Multilingual |
| price | decimal(10,2) | |
| currency | string(3) | Default `EUR` |
| is_addon | boolean | Selectable at booking vs display-only amenity |
| status | enum | `active`, `inactive` |
| sort_order | int | |
| created_at, updated_at | timestamps | |

### tariffs

Packages / pricing tiers.

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| name | jsonb | Multilingual |
| description | jsonb | Multilingual |
| price | decimal(10,2) | |
| currency | string(3) | Default `EUR` |
| duration_hours | int nullable | |
| yacht_id | FK nullable | Null = applies to all |
| status | enum | `active`, `inactive` |
| sort_order | int | |
| created_at, updated_at | timestamps | |

### availability_blocks

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| yacht_id | FK | |
| starts_at | timestamp | |
| ends_at | timestamp | |
| reason | string nullable | |
| created_at, updated_at | timestamps | |

### customers

Lightweight customer records from bookings (no auth for MVP).

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| name | string | |
| email | string | |
| phone | string nullable | |
| locale | string(5) nullable | |
| created_at, updated_at | timestamps | |

Unique: `(tenant_id, email)`.

### bookings

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| yacht_id | FK | |
| customer_id | FK nullable | Linked after first booking |
| uuid | uuid | |
| reference | string | Unique per tenant; public status URL |
| status | enum | See status machine |
| booking_date | date | Primary charter date |
| starts_at | timestamp nullable | |
| ends_at | timestamp nullable | |
| customer_name | string | |
| customer_email | string | |
| customer_phone | string nullable | |
| party_size | int | |
| yacht_route_id | FK nullable | Selected route |
| selected_addons | jsonb | Snapshot of add-on IDs/qty/prices |
| estimated_total | decimal(10,2) | |
| deposit_amount | decimal(10,2) nullable | Set on approval |
| currency | string(3) | Default `EUR` |
| locale | string(5) | At time of booking |
| internal_notes | text nullable | Staff only |
| approved_at | timestamp nullable | |
| deposit_paid_at | timestamp nullable | |
| confirmed_at | timestamp nullable | |
| cancelled_at | timestamp nullable | |
| created_at, updated_at | timestamps | |

Unique: `(tenant_id, reference)`.

#### Booking Status Machine

```
pending_review → approved_pending_deposit → deposit_paid → confirmed → completed
pending_review → rejected (terminal)
confirmed      → cancelled (terminal)
approved_pending_deposit → cancelled (terminal)
```

| From | To | Trigger |
|------|-----|---------|
| `pending_review` | `approved_pending_deposit`, `rejected` | Owner approval / rejection |
| `approved_pending_deposit` | `deposit_paid`, `cancelled` | Stripe webhook or manual mark |
| `deposit_paid` | `confirmed` | Auto or owner confirm |
| `confirmed` | `completed`, `cancelled` | Post-charter / cancellation |
| Terminal states | — | No further transitions |

Enforce in `BookingService::transitionTo()` — never trust frontend alone.

Availability checks block dates for: `pending_review`, `approved_pending_deposit`, `deposit_paid`, `confirmed`.

### booking_addons

Normalized add-on lines (optional; `selected_addons` JSON retains snapshot).

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| booking_id | FK | |
| service_id | FK | |
| quantity | int | |
| unit_price | decimal(10,2) | |
| created_at, updated_at | timestamps | |

### payments

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| booking_id | FK nullable | |
| type | enum | `deposit`, `balance`, `subscription` |
| method | enum | `stripe`, `manual` |
| stripe_payment_intent_id | string nullable | |
| stripe_checkout_session_id | string nullable | |
| amount | decimal(10,2) | |
| currency | string(3) | |
| status | enum | `pending`, `succeeded`, `failed`, `refunded` |
| paid_at | timestamp nullable | |
| created_at, updated_at | timestamps | |

### pages

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| slug | string | e.g. `home` |
| title | jsonb | Multilingual |
| meta | jsonb | SEO per locale |
| status | enum | `draft`, `published` |
| published_at | timestamp nullable | |
| created_at, updated_at | timestamps | |

### page_sections

Guided section types only — no arbitrary HTML blocks.

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| page_id | FK | |
| type | enum | See section types below |
| content | jsonb | Multilingual fields inside |
| sort_order | int | |
| status | enum | `draft`, `published` |
| ai_generated | boolean default false | |
| ai_prompt | text nullable | |
| ai_raw_response | jsonb nullable | |
| created_at, updated_at | timestamps | |

**Section types:** `hero`, `yacht_carousel`, `destination`, `sailing_map`, `amenities`, `addons`, `tariffs`, `testimonials`, `faq`, `contact`, `text`, `cta`.

**AI rule:** Always save with `status = draft`, `ai_generated = true`.

### ai_generation_jobs

| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| tenant_id | FK indexed | **Required** |
| user_id | FK | |
| status | enum | `pending`, `processing`, `completed`, `failed` |
| input_media_ids | jsonb | |
| prompt | text nullable | |
| response | jsonb nullable | |
| tokens_used | int nullable | |
| created_at, updated_at | timestamps | |

---

## Multilingual JSON

```json
{
  "en": "Sunseeker Manhattan 52",
  "es": "Sunseeker Manhattan 52",
  "ru": "Sunseeker Manhattan 52",
  "ar": "سون سيكر مانهاتن 52"
}
```

### Rules

1. Always include `en` as minimum fallback.
2. Resolve: requested locale → URL/cookie/browser → tenant default → `en`.
3. Validate locale keys on save (MVP locales only).
4. Prefer structured content over raw HTML.
5. Arabic stored UTF-8; RTL handled in frontend.

---

## Indexing

- `(tenant_id, slug)` on sluggable tables.
- `(tenant_id, status)` on bookings, yachts, pages.
- `(yacht_id, booking_date)` and `(yacht_id, starts_at, ends_at)` for availability.
- `(tenant_id, reference)` on bookings.

---

## tenant_id Protection Checklist

1. Migration: `tenant_id` NOT NULL + FK on every tenant-owned table.
2. `BelongsToTenant` trait auto-sets on create from `TenantContext`.
3. `TenantScope` global scope on reads when context is set.
4. Policies verify `$model->tenant_id === currentTenant()->id`.
5. Form requests reject/strip `tenant_id` from input.
6. Jobs restore tenant context in `handle()`.
7. Pest feature tests: cross-tenant access denied.
