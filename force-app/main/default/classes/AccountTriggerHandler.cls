public class AccountTriggerHandler
{
    public static void CreateAccounts(List<Account> acctList)
    {
        for(Account a:acctList)
        {
            if(a.ShippingState != a.BillingState)
            {
                a.ShippingState = a.BillingState;
            }
        }
    }
    public static void UpdateAccounts(List<Account> accList,Map<Id,Account> accMap)
    {
        system.debug(accList);
        Set<Id> accId = new Set<Id>();
        if(accList != null)
        {
            for(Account accObj : accList)
            {
                accId.add(accObj.Id);
            }
        }
        if(!accId.isEmpty())
        {
            List<Account> accList1 = [SELECT Id,Name,Status__c from Account where Id IN:accId];
            system.debug(accList1);
            List<Opportunity> opportunityList = [SELECT Id, Name,AccountId from Opportunity where AccountId IN:accId];
            Map<Id, List<Opportunity>> accIdvsOpp = new Map<Id, List<Opportunity>>();
            for(Opportunity opp : opportunityList)
            {
                if(!accIdvsOpp.containsKey(opp.AccountId))
                {
                    accIdvsOpp.put(opp.AccountId,new List<Opportunity>());
                }
                accIdvsOpp.get(opp.AccountId).add(opp);
            } 
            for(Account acc : accList1)
            {
                system.debug('Status'+acc.Status__c);
                if(acc.Status__c =='Inactive')
                {
                    system.debug('accIdvsOpp'+accIdvsOpp.get(acc.Id));
                    system.debug('oldMap'+accMap.get(acc.Id));
                    system.debug('accMap'+accMap.get(acc.Id).Status__c);

                    if(accIdvsOpp.containsKey(acc.Id) && accMap.get(acc.Id).Status__c =='Active')
                    {
                        system.debug('Inactive');
                    }
                }
            }
        }
    }
}