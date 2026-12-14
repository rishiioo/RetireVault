# DECISIONS.md

## Open Decisions & Conflicts (v2.0 vs v2.1)

| Decision | v2.0 | v2.1 | Resolved |
|---|---|---|---|
| Collection count | 20 collections | 23 collections (orderQuotes, portfolioSnapshots, exchangeRates added) | **23** — adopted |
| Support messages | Not specified | `supportMessages` considered | **Do NOT adopt** — keep messages embedded in `supportTickets` with bounded size + pagination |
| Order/funding state machines | v2.0 text | v2.1 §4 replaces v2.0 | **v2.1 adopted** |
| Auth — access JWT | Not specified | In response body | **Implemented** |
| Auth — refresh token | May have been in JSON | Opaque random in Secure, HttpOnly, SameSite cookie, never in JSON/localStorage | **v2.1 adopted** |
| Error codes | v2.0 set | v2.1 adds: IDEMPOTENCY_KEY_CONFLICT, PRICE_STALE, QUOTE_NOT_FOUND, QUOTE_EXPIRED, QUOTE_ALREADY_USED, RESERVATION_CONFLICT, INSUFFICIENT_AVAILABLE_CASH, INSUFFICIENT_AVAILABLE_QUANTITY, FUNDING_INVALID_STATE, CSRF_INVALID, RATE_LIMITED, MFA_REQUIRED, RECONCILIATION_FAILED | **v2.1 codes used; conflicts noted** |
| INSUFFICIENT_FUNDS vs INSUFFICIENT_AVAILABLE_CASH | v2.0 had INSUFFICIENT_FUNDS | v2.1 uses INSUFFICIENT_AVAILABLE_CASH | **v2.1 code adopted, noted** |
| Idempotency scope | Not specified | Scoped to `(userId, operation)`, unique index on `(userId + idempotencyKey)` | **Implemented** |
| Stale price blocks quotes | Not specified | `PRICE_STALE` — stale price cannot create new quote unless admin override enabled | **Implemented** |
| Admin MFA requirement | Not specified | `MFA_REQUIRED` — admin MUST use MFA | **Implemented** |
| Support message bounded size + pagination | Not specified | Bounded size + pagination in `supportTickets` | **Implemented** |
| FX / exchange rates | Not specified | `exchangeRates` collection with `rateDecimal`, `source`, `fetchedAt`, `validUntil`, `status` | **Collection created, FX disabled by default** |
| Single base currency | Not assumed | One base currency; FX service built but disabled until source policy approved | **Default decision** |
| Quote expiry | Not specified | 60 seconds (configurable) | **60s adopted** |
| Auto-approval of orders | Not specified | Off by default (setting configurable) | **Off by default** |
| Replica set requirement | Not enforced | Required for financial workflows / acceptance tests (FR-OPS-001) | **Required** |
| Floating point for money | Violated | Integer minor units + decimal strings for quantities — never JS float | **Enforced** |

## Proposed Decisions (to be resolved during implementation)

1. **Stale-price threshold / slippage tolerance**: Configurable per asset class in `systemSettings`. Propose: 0.5% for digital assets, 2% for venture syndicates, 0.1% for gold. → Logged as open; will be configured in `systemSettings` schema.

2. **Support message bounded size**: Propose 10KB per ticket, 50 messages max, paginated at 20 per page. → Logged as open; will implement bounded pagination.

3. **FX re-enable policy**: When to enable FX from "disabled" state. → Requires super_admin approval + audit; tracked as separate decision.

4. **Admin self-approval (AUTH_SELF_APPROVAL)**: Prevent admin from approving their own orders/funding. → Implemented with permission check + mandatory reason audit entry.

5. **Decimal.js vs big.js for quantity arithmetic**: Both provide decimal-string arithmetic. Propose: `decimal.js` (already dependency). → Using decimal.js.

6. **RECONCILIATION_FAILED severity**: High severity — treated as operational emergency. → Defined in error codes.

7. **Token cleanup job**: Remove expired refresh/verification tokens. Daily job with idempotent by unique key. → Will implement in jobs/.

8. **Email outbox vs direct mail send**: Transactional outbox pattern after commit. → Using outbox pattern: write in transaction, send after commit by retryable job.

---

*This document was auto-generated during Phase 0 foundation. All conflicts between v2.0 and v2.1 were resolved in favor of v2.1 where specified. Unknown ambiguities were logged as open questions with proposed defaults.*