public with sharing class AccountSyncClient {
  public class SyncResponse {
    @AuraEnabled public Boolean accepted;
    @AuraEnabled public String correlationId;
    @AuraEnabled public String error;
  }

  public static SyncResponse sendAccount(String accountId, Map<String, Object> payload) {
    HttpRequest request = new HttpRequest();
    request.setEndpoint('callout:Order_Sync_API/accounts/sync');
    request.setMethod('POST');
    request.setHeader('Content-Type', 'application/json');
    request.setHeader('X-Correlation-Id', String.valueOf(Crypto.getRandomLong()));
    request.setBody(JSON.serialize(payload));

    HttpResponse response = new Http().send(request);
    SyncResponse parsed = (SyncResponse) JSON.deserialize(response.getBody(), SyncResponse.class);

    if (response.getStatusCode() >= 400) {
      parsed.error = String.isBlank(parsed.error) ? response.getBody() : parsed.error;
    }

    return parsed;
  }
}
