import { LightningElement, api, track } from 'lwc';
import fetchRecords from '@salesforce/apex/ReusableLookupController.fetchRecords';

const DELAY = 300; 

export default class LookupController extends LightningElement {
    @api helpText = "custom search lookup";
    @api label = "SME Form";
    @api required;
    @api selectedIconName = "standard:form";
    @api objectLabel = "SME Form";
    @track recordsList = [];
    @track selectedRecordName;

    @api searchString = "";
    @api selectedRecordId = "";


    preventClosingOfSearchPanel = false;

    get methodInput() {
        return {
            searchString: this.searchString,
            selectedRecordId: this.selectedRecordId
        };
    }

    get showRecentRecords() {
        return this.recordsList && this.recordsList.length > 0;
    }

    connectedCallback() {
        if (this.selectedRecordId) {
            this.fetchSobjectRecords(true);
        }
    }

    fetchSobjectRecords(loadEvent) {
        fetchRecords(this.methodInput)
            .then(result => {
                if (loadEvent && result && result.length > 0) {
                    this.selectedRecordName = result[0].Name;
                } else if (result) {
                    this.recordsList = result;
                } else {
                    this.recordsList = [];
                }
            })
            .catch(error => {
                console.error('Error fetching records:', error);
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error',
                        message: 'An error occurred while fetching records. Please try again.',
                        variant: 'error'
                    })
                );
            });
    }

    get isValueSelected() {
        return this.selectedRecordId;
    }

    handleChange(event) {
        this.searchString = event.target.value;
        window.clearTimeout(this.delayTimeout);
        this.delayTimeout = setTimeout(() => {
            this.fetchSobjectRecords(false);
        }, DELAY);
    }

    handleBlur() {
        this.recordsList = [];
        this.preventClosingOfSearchPanel = false;
    }

    handleDivClick() {
        this.preventClosingOfSearchPanel = true;
    }

    handleCommit() {
        this.selectedRecordId = "";
        this.selectedRecordName = "";
    }

    handleSelect(event) {
        let selectedRecord = {
            Name: event.currentTarget.dataset.name,
            Form_URL__c: event.currentTarget.dataset.formurl,
            Form_Id__c: event.currentTarget.dataset.formid,
            Publish__c: event.currentTarget.dataset.publish === 'true',
            Remind_to_Owner__c:event.currentTarget.dataRemindtoOwner==='true',
            Id: event.currentTarget.dataset.id
        };
        this.selectedRecordId = selectedRecord.Id;
        this.selectedRecordName = selectedRecord.Name;
        this.recordsList = [];
        
        const selectedEvent = new CustomEvent('valueselected', {
            detail: selectedRecord
        });
        this.dispatchEvent(selectedEvent);
    }
    
    handleInputBlur(event) {
        window.clearTimeout(this.delayTimeout);
        this.delayTimeout = setTimeout(() => {
            if (!this.preventClosingOfSearchPanel) {
                this.recordsList = [];
            }
            this.preventClosingOfSearchPanel = false;
        }, DELAY);
    }
}