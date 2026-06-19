export const SYNC_STATUSES = ["pending", "in_progress", "synced", "failed"] as const;

export type SyncStatus = (typeof SYNC_STATUSES)[number];

export type ExternalSystem = "salesforce" | "web_app";

export interface SyncEnvelope<TPayload> {
  source: ExternalSystem;
  correlationId: string;
  occurredAt: string;
  payload: TPayload;
}

export interface OrderSyncSummary {
  externalOrderId: string;
  accountExternalId?: string;
  opportunityExternalId?: string;
  status: SyncStatus;
  lastSyncedAt?: string;
}

