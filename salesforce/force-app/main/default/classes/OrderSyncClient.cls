public with sharing class OrderSyncClient {
  public class SyncResponse {
    @AuraEnabled public Boolean accepted;
    @AuraEnabled public String correlationId;
    @AuraEnabled public String error;
  }

  public static SyncResponse sendOrder(String orderId, Map<String, Object> payload) {
    HttpRequest request = new HttpRequest();
    request.setEndpoint('callout:Order_Sync_API/orders/sync');
    request.setMethod('POST');
    request.setHeader('Content-Type', 'application/json');
    request.setHeader('X-Correlation-Id', String.valueOf(Crypto.getRandomLong()));
    request.setBody(JSON.serialize(payload));

    System.debug(LoggingLevel.INFO, 'OrderSyncClient.sendOrder >> orderId=' + orderId);
    System.debug(LoggingLevel.FINE, 'OrderSyncClient.sendOrder >> endpoint=' + request.getEndpoint());
    System.debug(LoggingLevel.FINE, 'OrderSyncClient.sendOrder >> requestBody=' + request.getBody());

    HttpResponse response = new Http().send(request);

    System.debug(LoggingLevel.INFO, 'OrderSyncClient.sendOrder << statusCode=' + response.getStatusCode());
    System.debug(LoggingLevel.FINE, 'OrderSyncClient.sendOrder << responseBody=' + response.getBody());

    SyncResponse parsed = (SyncResponse) JSON.deserialize(response.getBody(), SyncResponse.class);

    if (response.getStatusCode() >= 400) {
      parsed.error = String.isBlank(parsed.error) ? response.getBody() : parsed.error;
      System.debug(LoggingLevel.ERROR, 'OrderSyncClient.sendOrder << error=' + parsed.error);
    }

    return parsed;
  }
}

