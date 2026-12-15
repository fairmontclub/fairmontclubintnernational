# Fairmont Club International — Technical Architecture Blueprint (Phase 1B)

## 1. Purpose & Non-Destructive Baseline
This document defines the vendor-agnostic technical architecture for **Fairmont Club International** on top of the existing Next.js 15 App Router codebase (`src/app`, `src/components`, `src/data`) while preserving the Four Seasons Yachts-inspired UI system.

Vendor selections for **Database**, **ORM**, **Authentication**, **CMS**, and **Payment Gateway** are intentionally deferred until their respective execution phases (Phases 2–7). All application code binds to the domain contracts in `src/types/domain.ts`.

---

## 2. Core Data Model (Planned Relational Schema)

| Entity | Key Columns & Relationships |
| :--- | :--- |
| `destinations` | `id`, `slug` (unique), `name`, `region`, `scope` (`domestic \| international`), `themes[]`, `season_window`, `indicative_rate_from`, `published` |
| `partner_properties` | `id`, `slug` (unique), `destination_id -> destinations.id`, `name`, `category`, `room_categories[]`, `arrangement_type`, `published` |
| `service_packages` | `id`, `slug` (unique), `service_type` (`hotel \| airline \| cruise \| family \| honeymoon \| safari`), `duration_nights`, `price_label`, `published` |
| `membership_tiers` | `id`, `code`, `name`, `tenure_years`, `annual_nights_allowance`, `season_eligibility[]`, `unit_categories[]`, `active` |
| `members` | `id`, `member_number` (unique), `full_name`, `email` (unique), `phone`, `role` (`MEMBER \| ADMIN`), `password_hash` |
| `member_subscriptions` | `id`, `member_id -> members.id`, `tier_id -> membership_tiers.id`, `status`, `valid_from`, `valid_until`, `remaining_nights` |
| `enquiries` | `id`, `type`, `full_name`, `email`, `phone`, `destination_slug`, `check_in`, `check_out`, `notes`, `status`, `created_at` |
| `vouchers` | `id`, `code` (unique), `member_id -> members.id`, `holder_email`, `eligible_scope`, `nights_included`, `valid_until`, `status`, `redeemed_at` |
| `payments` | `id`, `idempotency_key` (unique), `member_id -> members.id`, `purpose`, `amount_minor_units`, `currency`, `provider`, `provider_order_id`, `provider_payment_id`, `status` |
| `editorial_articles`, `testimonials`, `gallery_items`, `faqs` | Managed via selected CMS or Postgres admin tables with ISR tag revalidation |

---

## 3. API & Integration Boundaries

- **Health Probe**: `GET /api/health` (`src/app/api/health/route.ts`) — returns service status and boolean readiness flags without exposing secrets.
- **Validation**: All mutating endpoints validate and sanitize inputs via `src/lib/validation.ts` before touching persistence.
- **Response Envelope**: Standardized `{ ok, data | error, timestamp }` with `Cache-Control: no-store` via `src/lib/api-response.ts`.
- **Rate Limiting**: All public forms, voucher lookups, payment initiation, and auth routes enforce sliding-window limits via `src/lib/rate-limit.ts` (swappable to distributed Redis in Phase 6).
- **Payment Security**: Orders are created server-side with unique `idempotencyKey`. Payment status updates occur **only** after verifying provider cryptographic HMAC webhook signatures.

---

## 4. Production Baselines

- **HTTP Security Headers**: Configured globally in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- **URL Compatibility**: All Phase 1 routes (`/`, `/destinations`, `/destinations/[slug]`, `/stays`, `/experiences`, `/voyages`, `/residences`, `/offers`, `/journal`, `/journal/[slug]`) remain live; any future consolidation uses `308` permanent redirects.
- **Media Performance**: Gallery and testimonial videos will be served from CDN/object storage (`MEDIA_CDN_URL`) rather than committing large media binaries to Git.
- **Backups & Recovery**: Managed Postgres will use automated daily snapshots + Point-in-Time Recovery (PITR), with payment webhook payloads logged idempotently for replay.
