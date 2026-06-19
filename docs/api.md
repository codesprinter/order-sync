# API Contract

Base path: Supabase Edge Function URL ending in `/functions/v1/api`.

## Authentication

All non-`OPTIONS` requests require:

```http
Authorization: Bearer <access_token>
```

The API validates tokens against:

- `OAUTH2_ISSUER`
- `OAUTH2_AUDIENCE`
- `OAUTH2_JWKS_URL`

## POST /orders/sync

Accepts an order sync payload from Salesforce.

Headers:

```http
Content-Type: application/json
X-Correlation-Id: optional-external-correlation-id
```

Temporary request body:

```json
{
  "salesforceOrderId": "801xx0000000001AAA",
  "accountId": "001xx0000000001AAA",
  "opportunityId": "006xx0000000001AAA",
  "status": "Activated",
  "totalAmount": 1000,
  "effectiveDate": "2026-06-17"
}
```

Response:

```json
{
  "accepted": true,
  "correlationId": "generated-or-supplied-id"
}
```

