import { LightningElement ,track } from 'lwc';

export default class Learninglwc extends LightningElement {

    isShowChild = false;
    @track abc = 'Tested';




    showChild(){
        this.isShowChild = true;  
    }

    hideChild(){
        this.isShowChild = false; 
    }
}