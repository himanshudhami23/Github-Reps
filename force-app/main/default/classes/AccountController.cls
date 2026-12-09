public with sharing class AccountController
{
    public String accountId{get;set;}
    public Account actObj{get;set;}
    public AccountController() 
    {
        actObj = new Account();
    }
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccountList() {
        System.debug('json List '+JSON.serialize([SELECT id, name, (select id, name from Contacts) from account]));
        return [SELECT id, name, (select id, name from Contacts) from account];
    }


    // Change by Himanshu 
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccountListssssss() {
        System.debug('json List '+JSON.serialize([SELECT id, name, (select id, name from Contacts) from account]));
        return [SELECT id, name, (select id, name from Contacts) from account];
    }


    // Change by Himanshu v.2 || 9th-Dec-2026
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccountListssssss() {
        System.debug('json List '+JSON.serialize([SELECT id, name, (select id, name from Contacts) from account]));
        return [SELECT id, name, (select id, name from Contacts) from account];
    }
}