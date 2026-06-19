# Salesforce Customization

This Salesforce DX project will hold Account, Opportunity, and Order customizations plus sync automation.

## Planned Areas

- Account fields and layouts once the account structure is provided.
- Opportunity fields and automation for order lifecycle alignment.
- Order fields, triggers, and queueable Apex for sending order changes to the Supabase API.
- Named Credential and External Credential metadata for OAuth2 access to the web app API.

## Suggested Flow

1. Salesforce Order changes trigger Apex.
2. Apex enqueues an async sync job.
3. The job requests an OAuth2 access token using the configured credential.
4. The job posts the order payload to `POST /orders/sync` on the Supabase Edge Function.
5. Supabase records the event and upserts domain tables after the final schema is available.

