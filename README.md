# Order Sync

Workspace for a Supabase-backed React application and Salesforce customizations that synchronize order data between Salesforce and the web app.

## Applications

- `apps/web`: React front end for users of the order sync application.
- `supabase/functions/api`: Supabase Edge Function API surface. These APIs are designed to be callable by Salesforce or other external systems with OAuth2 bearer tokens.
- `salesforce`: Salesforce DX project for Account, Opportunity, and Order customization plus sync integration code.
- `packages/shared`: Shared TypeScript types and constants used by the web app and API code.

## First Setup

```powershell
npm install
```

## Local Development

```powershell
npm run dev:web
```

Supabase functions can be served with the Supabase CLI after linking the project:

```powershell
supabase functions serve api --env-file supabase/.env.local
```

## Configuration

Copy the example environment files and fill in values for your Supabase project, OAuth2 issuer, and Salesforce connected app.

- `apps/web/.env.example`
- `supabase/.env.example`
- `salesforce/.env.example`

## Data Model

The final Account and Order table structures are intentionally left open. Add migrations in `supabase/migrations` after the field structure is confirmed.

