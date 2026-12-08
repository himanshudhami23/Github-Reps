import { LightningElement, track } from 'lwc';

export default class EmailFieldMapping extends LightningElement {

    @track isStepOne = true;
    @track isStepTwo = false;
    @track isStepThree = false;

    handleNext(event) {
        if (this.isStepOne) {
            this.isStepOne = false;
            this.isStepTwo = true;
        } else if (this.isStepTwo) {
            this.isStepTwo = false;
            this.isStepThree = true;
        }
    }

    handlePrevious(event) {
        if (this.isStepTwo) {
            this.isStepTwo = false;
            this.isStepOne = true;
        } else if (this.isStepThree) {
            this.isStepThree = false;
            this.isStepTwo = true;
        }
    }
}