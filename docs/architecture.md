# Architecture

## Components

```mermaid
flowchart LR
  Salesforce["Salesforce: Account, Opportunity, Order"]
  Apex["Apex trigger and queueable job"]
  OAuth["OAuth2 token issuer"]
  API["Supabase Edge Function API"]
  DB["Supabase Postgres"]
  Web["React web app"]

  Salesforce --> Apex
  Apex --> OAuth
  Apex --> API
  API --> DB
  Web --> API
  Web --> DB
```

## API Boundary

External systems call Supabase Edge Functions with OAuth2 bearer tokens. Supabase JWT verification is disabled for the function so the function can validate the external issuer, audience, and JWKS directly.

Initial routes:

- `GET /health`
- `POST /orders/sync`

## Salesforce Boundary

Salesforce metadata lives under `salesforce/force-app`. The first scaffold includes:

- `OrderSyncTrigger`
- `OrderSyncJob`
- `OrderSyncClient`

Named Credential and External Credential metadata should be added once the OAuth2 provider details are confirmed.

## Database Boundary

`integration_events` captures inbound sync requests immediately. Domain tables for Account and Order should be added after the final table structures are provided.

