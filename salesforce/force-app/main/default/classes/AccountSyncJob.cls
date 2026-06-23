public with sharing class AccountSyncJob implements Queueable, Database.AllowsCallouts {
  private final Id accountId;

  public AccountSyncJob(Id accountId) {
    this.accountId = accountId;
  }

  public void execute(QueueableContext context) {
    Account accountRecord = [
      SELECT
        Id,
        External_Key__c,
        Name,
        Phone,
        Email__c,
        BillingStreet,
        BillingCity,
        BillingCountry,
        CreatedDate,
        LastModifiedDate
      FROM Account
      WHERE Id = :accountId
      LIMIT 1
    ];

    Map<String, Object> payload = new Map<String, Object>{
      'salesforceId'    => accountRecord.Id,
      'externalKey'     => accountRecord.External_Key__c,
      'name'            => accountRecord.Name,
      'phone'           => accountRecord.Phone,
      'email'           => accountRecord.Email__c,
      'billingAddress'  => accountRecord.BillingStreet,
      'billingCity'     => accountRecord.BillingCity,
      'billingCountry'  => accountRecord.BillingCountry,
      'createdDate'     => accountRecord.CreatedDate,
      'lastModifiedDate' => accountRecord.LastModifiedDate
    };

    AccountSyncClient.sendAccount(String.valueOf(accountRecord.Id), payload);
  }
}
