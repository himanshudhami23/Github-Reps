import { LightningElement, track, wire } from 'lwc';
import getEmailFieldsByObject from '@salesforce/apex/SME_EmailFieldController.getEmailFieldsByObject';
import saveEmailFieldMapping from '@salesforce/apex/SME_EmailFieldController.saveEmailFieldMapping';
import getUserEmailFieldMappings from '@salesforce/apex/SME_EmailFieldController.getUserEmailFieldMappings';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class EmailFieldSelector extends LightningElement {
    @track objectSelections = [];
    objectOptions = [];
    isLoading = true;
    isNextDisabled = true;
    @track isClicked = false;
    @track emailFields = [];
    @track isEditMode = false;
    @track originalSelections = [];

    @wire(getEmailFieldsByObject)
    wiredEmailFields({ data, error }) {
        if (data) {
            this.objectOptions = data.map(wrapper => ({
                label: wrapper.objectLabel,
                value: wrapper.objectName,
                emailFields: wrapper.emailFields.map(field => ({
                    label: field.fieldLabel, 
                    value: field.fieldName
                }))
            }));
            this.initializeSelections();
            this.isLoading = false;
        } else if (error) {
            console.error('Error fetching email fields', JSON.stringify(error));
            this.isLoading = false;
        }
    }

    initializeSelections() {
        this.objectSelections = [
            {
                id: 0,
                selectedObject: '',
                selectedField: '',
                fieldOptions: [],
                isNew: true,
                isDisabled: false
            }
        ];
    }

    handleObjectChange(event) {
        const selectedObject = event.detail.value;
        const selectionId = parseInt(event.target.dataset.id);
    
        const selectedObjectData = this.objectOptions.find(obj => obj.value === selectedObject);
    
        const fieldOptions = selectedObjectData && selectedObjectData.emailFields.length > 0 
            ? selectedObjectData.emailFields.map(field => ({ label: field.label, value: field.value }))
            : [];
    
        this.objectSelections = this.objectSelections.map(selection => {
            if (selection.id === selectionId) {
                selection.selectedObject = selectedObject;
                selection.fieldOptions = fieldOptions;
                selection.selectedField = '';
            }
            return selection;
        });
    
        this.filterSelections();
    }

    handleFieldChange(event) {
        const selectedField = event.detail.value;
        const selectionId = parseInt(event.target.dataset.id);

        this.objectSelections = this.objectSelections.map(selection => {
            if (selection.id === selectionId) {
                selection.selectedField = selectedField;
            }
            return selection;
        });

        this.filterSelections();
    }

    addObject() {
        const newId = this.objectSelections.length > 0 ? this.objectSelections[this.objectSelections.length - 1].id + 1 : 0;
        this.objectSelections.push({
            id: newId,
            selectedObject: '',
            selectedField: '',
            fieldOptions: [],
            isNew: true,
            isDisabled: false
        });
        this.filterSelections();
    }

    removeObject(event) {
        const selectionId = parseInt(event.target.dataset.id);
    
        // Mark the selection as deleted instead of filtering it out immediately
        this.objectSelections = this.objectSelections.map(selection => {
            if (selection.id === selectionId) {
                selection.isDeleted = true; // Mark this object for deletion
            }
            return selection;
        });
    
        this.filterSelections(); // Still call filterSelections to update UI
    }
    

    filterSelections() {
        const selectedObjects = this.objectSelections.map(selection => selection.selectedObject).filter(Boolean);
    
        this.objectSelections = this.objectSelections.map(selection => {
            const currentSelectedObject = selection.selectedObject;
            const currentSelectedField = selection.selectedField;
    
            const availableObjects = this.objectOptions.filter(option => 
                !selectedObjects.includes(option.value) || option.value === currentSelectedObject
            );
    
            selection.objectOptions = availableObjects;
    
            if (currentSelectedObject) {
                const selectedObjectData = this.objectOptions.find(obj => obj.value === currentSelectedObject);
                if (selectedObjectData) {
                    const selectedFields = this.objectSelections
                        .filter(sel => sel.selectedObject === currentSelectedObject)
                        .map(sel => sel.selectedField)
                        .filter(Boolean);
    
                    const availableFields = selectedObjectData.emailFields.filter(field => 
                        !selectedFields.includes(field.value) || field.value === currentSelectedField
                    );
    
                    selection.fieldOptions = availableFields.map(field => ({
                        label: field.label,
                        value: field.value
                    }));
                } else {
                    selection.fieldOptions = [];
                }
            } else {
                selection.fieldOptions = [];
            }
    
            return selection;
        });
    }

    handleSave() {
        const mappings = this.objectSelections.map(selection => {
            return {
                objectName: selection.selectedObject,
                fieldName: selection.selectedField,
                isNew: selection.isNew,
                isDeleted: selection.isDeleted,
                id: selection.id
            };
        });

        saveEmailFieldMapping({ mappings })
            .then(() => {
                this.showToast('Success', 'Email field mappings saved successfully', 'success');
                this.isNextDisabled = false;
                this.isEditMode = false;
                //this.loadEmailFields();
            })
            .catch(error => {
                console.error('Error saving email field mappings', error);
                this.showToast('Error', 'Failed to save email field mappings', 'error');
            });
    }

    loadEmailFields() {
        getUserEmailFieldMappings()
            .then(result => {
                this.emailFields = result.map(obj => {
                    return {
                        ...obj,
                        emailFields: obj.emailFields.map(field => {
                            return {
                                ...field,
                                key: obj.objectName + '-' + field.fieldName
                            };
                        })
                    };
                });
                this.populateSelectionsFromEmailFields();
            })
            .catch(error => {
                console.error('Error loading email fields', error);
            });
    }

    populateSelectionsFromEmailFields() {
        this.objectSelections = this.emailFields.flatMap((obj, index) => 
            obj.emailFields.map((field, fieldIndex) => ({
                id: index * 100 + fieldIndex,
                selectedObject: obj.objectName,
                selectedField: field.fieldName,
                fieldOptions: obj.emailFields.map(f => ({ label: f.fieldLabel, value: f.fieldName })),
                isDisabled: true,
                isNew: false
            }))
        );
        this.filterSelections();
    }



    handleEdit() {
        this.isEditMode = true;
        this.originalSelections = JSON.parse(JSON.stringify(this.objectSelections));
        this.loadEmailFields();
    }


    handleCancel() {
        this.isEditMode = false;
        this.objectSelections = JSON.parse(JSON.stringify(this.originalSelections));
        this.filterSelections();
    }

    toggleEdit(event) {
        const selectionId = parseInt(event.target.dataset.id);
        this.objectSelections = this.objectSelections.map(selection => {
            if (selection.id === selectionId) {
                selection.isDisabled = !selection.isDisabled;
            }
            return selection;
        });
    }

    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant,
        });
        this.dispatchEvent(event);
    }

    get isSaveDisabled() {
        return !this.objectSelections.some(obj => obj.selectedObject && obj.selectedField);
    }

    handleNext() {
        this.isClicked = true;
        const nextEvent = new CustomEvent('next');
        this.dispatchEvent(nextEvent);
    }
}













// import { LightningElement, track, wire } from 'lwc';
// import getEmailFieldsByObject from '@salesforce/apex/SME_EmailFieldController.getEmailFieldsByObject';
// import saveEmailFieldMapping from '@salesforce/apex/SME_EmailFieldController.saveEmailFieldMapping';
// import getUserEmailFieldMappings from '@salesforce/apex/SME_EmailFieldController.getUserEmailFieldMappings';
// import { ShowToastEvent } from 'lightning/platformShowToastEvent';

// export default class EmailFieldSelector extends LightningElement {
//     @track objectSelections = [];
//     objectOptions = [];
//     isLoading = true;
//     isNextDisabled = true;
//     @track isClicked = false;
//     @track emailFields = [];

//     @wire(getEmailFieldsByObject)
//     wiredEmailFields({ data, error }) {
//         if (data) {
//             // Log the raw data for debugging
//             console.log('Raw data received:', JSON.stringify(data));
//             this.objectOptions = data.map(wrapper => {
//                 // Log each object and its email fields
//                 console.log('Processing object:', wrapper.objectLabel);
//                 console.log('Email fields:', wrapper.emailFields);
    
//                 return {
//                     label: wrapper.objectLabel,
//                     value: wrapper.objectName,
//                     emailFields: wrapper.emailFields.map(field => ({
//                         label: field.fieldLabel, 
//                         value: field.fieldName
//                     }))
//                 };
//             });
//             this.initializeSelections();
//             this.isLoading = false;
//         } else if (error) {
//             console.error('Error fetching email fields', JSON.stringify(error));
//             this.isLoading = false;
//         }
//     }
    

//     initializeSelections() {
//         this.objectSelections = [
//             {
//                 id: 0,
//                 selectedObject: '',
//                 selectedField: '',
//                 fieldOptions: []
//             }
//         ];
//     }


//     handleObjectChange(event) {
//         const selectedObject = event.detail.value;
//         const selectionId = parseInt(event.target.dataset.id);
    
//         // Find the selected object's data in the options
//         const selectedObjectData = this.objectOptions.find(obj => obj.value === selectedObject);
    
//         // Generate field options for the selected object
//         const fieldOptions = selectedObjectData && selectedObjectData.emailFields.length > 0 
//             ? selectedObjectData.emailFields.map(field => ({ label: field.label, value: field.value }))
//             : [];
        
//         console.log('*** Field Options for Selected Object:', fieldOptions);
    
//         // Update the objectSelections
//         this.objectSelections = this.objectSelections.map(selection => {
//             if (selection.id === selectionId) {
//                 selection.selectedObject = selectedObject;
//                 selection.fieldOptions = fieldOptions; // Set available fields for the selected object
//                 selection.selectedField = ''; // Reset field selection when object changes
//             }
//             return selection;
//         });
    
//         console.log('%%% Updated Object Selections:', this.objectSelections);
    
//         this.filterSelections(); // Ensure this is not clearing out the field options
//     }
    
    

//     handleFieldChange(event) {
//         const selectedField = event.detail.value;
//         const selectionId = parseInt(event.target.dataset.id);

//         this.objectSelections = this.objectSelections.map(selection => {
//             if (selection.id === selectionId) {
//                 selection.selectedField = selectedField;
//             }
//             return selection;
//         });

//         this.filterSelections();
//     }


//     addObject() {
//         const newId = this.objectSelections.length > 0 ? this.objectSelections[this.objectSelections.length - 1].id + 1 : 0;
//         this.objectSelections.push({
//             id: newId,
//             selectedObject: '',
//             selectedField: '',
//             fieldOptions: []
//         });
//         this.filterSelections(); // Ensure filtering happens after adding a new row
//     }
    
//     removeObject(event) {
//         const selectionId = parseInt(event.target.dataset.id);
//         this.objectSelections = this.objectSelections.filter(selection => selection.id !== selectionId);
//         this.filterSelections();
//     }
    

//     //***Code to provide field option that are not selected ****

//     filterSelections() {
//         // Get all selected objects
//         const selectedObjects = this.objectSelections.map(selection => selection.selectedObject).filter(Boolean);
    
//         // Iterate over all selections to filter available options
//         this.objectSelections = this.objectSelections.map(selection => {
//             const currentSelectedObject = selection.selectedObject;
//             const currentSelectedField = selection.selectedField;
    
//             // Filter out objects already selected in other rows, except the current row's selected object
//             const availableObjects = this.objectOptions.filter(option => 
//                 !selectedObjects.includes(option.value) || option.value === currentSelectedObject
//             );
    
//             // Update the objectOptions for this row
//             selection.objectOptions = availableObjects;
    
//             // If an object is selected, filter its email fields
//             if (currentSelectedObject) {
//                 const selectedObjectData = this.objectOptions.find(obj => obj.value === currentSelectedObject);
//                 if (selectedObjectData) {
//                     const selectedFields = this.objectSelections
//                         .filter(sel => sel.selectedObject === currentSelectedObject)
//                         .map(sel => sel.selectedField)
//                         .filter(Boolean);
    
//                     const availableFields = selectedObjectData.emailFields.filter(field => 
//                         !selectedFields.includes(field.value) || field.value === currentSelectedField
//                     );
    
//                     selection.fieldOptions = availableFields.map(field => ({
//                         label: field.label,
//                         value: field.value
//                     }));
//                 } else {
//                     selection.fieldOptions = [];
//                 }
//             } else {
//                 selection.fieldOptions = [];
//             }
    
//             return selection;
//         });
    
//         console.log('Filtered Selections:', this.objectSelections);
//     }

//     handleSave() {
//         const mappings = this.objectSelections.map(selection => {
//             return {
//                 objectName: selection.selectedObject,
//                 fieldName: selection.selectedField
//             };
//         });

//         saveEmailFieldMapping({ mappings })
//             .then(() => {
//                 this.showToast('Success', 'Email field mappings saved successfully', 'success');
//                 this.initializeSelections();
//                 // setTimeout(() => {
//                 //     window.location.reload();
//                 // }, 1000);
//                 this.isNextDisabled = false; // Enable the "Next" button after save
//             })
//             .catch(error => {
//                 console.error('Error saving email field mappings', error);
//                 this.showToast('Error', 'Failed to save email field mappings', 'error');
//             });
//     }

//     loadEmailFields() {
//         getUserEmailFieldMappings()
//             .then(result => {
//                 // Map through each object and add a unique key to each field
//                 this.emailFields = result.map(obj => {
//                     return {
//                         ...obj,
//                         emailFields: obj.emailFields.map(field => {
//                             return {
//                                 ...field,
//                                 key: obj.objectName + '-' + field.fieldName // Unique key for each field
//                             };
//                         })
//                     };
//                 });
//             })
//             .catch(error => {
//                 console.error('Error loading email fields', error);
//             });
//     }

//     showToast(title, message, variant) {
//         const event = new ShowToastEvent({
//             title: title,
//             message: message,
//             variant: variant,
//         });
//         this.dispatchEvent(event);
//     }

//     get isSaveDisabled() {
//         return !this.objectSelections.some(obj => obj.selectedObject && obj.selectedField);
//     }

//     handleNext() {
//         this.isClicked = true;
//         const nextEvent = new CustomEvent('next');
//         this.dispatchEvent(nextEvent);
//     }
// }