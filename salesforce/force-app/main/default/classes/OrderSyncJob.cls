public with sharing class OrderSyncJob implements Queueable, Database.AllowsCallouts {
  private final Id orderId;

  public OrderSyncJob(Id orderId) {
    this.orderId = orderId;
  }

  public void execute(QueueableContext context) {
    Order orderRecord = [
      SELECT Id, AccountId, OpportunityId, Status, TotalAmount, EffectiveDate
      FROM Order
      WHERE Id = :orderId
      LIMIT 1
    ];

    Map<String, Object> payload = new Map<String, Object>{
      'salesforceOrderId' => orderRecord.Id,
      'accountId' => orderRecord.AccountId,
      'opportunityId' => orderRecord.OpportunityId,
      'status' => orderRecord.Status,
      'totalAmount' => orderRecord.TotalAmount,
      'effectiveDate' => orderRecord.EffectiveDate
    };

    OrderSyncClient.sendOrder(String.valueOf(orderRecord.Id), payload);
  }
}

