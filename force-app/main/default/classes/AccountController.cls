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
    // Change by Sambhav 
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts() {
        System.debug('json List '+JSON.serialize([SELECT id, name, (select id, name from Contacts) from account]));
        return [SELECT id, name, (select id, name from Contacts) from account];
    }

    // New Change by Himanshu  || 19th-December-2026
    @AuraEnabled(cacheable=true)
    public static List<Account> getNewAccounts() {
        System.debug('json List '+JSON.serialize([SELECT id, name, (select id, name from Contacts) from account]));
        System.debug('json List '); // TEST!!!!!!!!
        return [SELECT id, name, (select id, name from Contacts) from account];
    }
    // Change by Sambhav 12-11-2026
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccountsNewMethods() {
        System.debug('json List '+JSON.serialize([SELECT id, name, (select id, name from Contacts) from account]));
        return [SELECT id, name, (select id, name from Contacts) from account];
    }
}