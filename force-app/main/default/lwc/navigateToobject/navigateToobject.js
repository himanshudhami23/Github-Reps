import { LightningElement,api,track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class NavigateToobject extends NavigationMixin(LightningElement) {
    navigateToSetupHome() {
        console.log('call lwc');
       this.navigateToHomePage();
    }
// connectedCallback{
//     console.log('call lwc');
//     this.navigateToHomePage();

// }
navigateToHomePage(){

    var currentUrl = window.location.href;
    console.log("Current URL: " + currentUrl);
    
    // Close the current tab after a delay
    window.setTimeout(function() {
        window.close();
    }, 500);
    // this[NavigationMixin.Navigate]({
    //     type: 'standard__namedPage',
    //     attributes: {
    //         pageName: 'home'
    //     },
    // });
}

    // @track sObjectName;

    // handleInputChange(event) {
    //     this.sObjectName = event.target.value;
    // }

    // connectedCallback() {
    //     this.navigateToListView();
    // }

    // navigateToListView() {
    //     if (this.sObjectName) {
    //         thisNavigationMixin.Navigate;
    //     } else {
    //         console.error('sObjectName is not defined');
    //     }
    // }
}