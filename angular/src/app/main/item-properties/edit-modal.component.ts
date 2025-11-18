import {
    Component, ViewChild, Injector, Output,
    EventEmitter, ElementRef, OnInit, Input
} from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { PropertyServiceProxy, CreatePropertyValueInput, UpdatePropertyInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    FormGroup,
    FormBuilder,
    Validators,
    FormControl,
    FormArray
} from '@angular/forms';
import { CustomValidators } from 'ng2-validation';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editItemProperiesModal',
    templateUrl: './edit-modal.component.html'
})
export class EditItemPropertyModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: UpdatePropertyInput;
    form: FormGroup;

    constructor(
        injector: Injector,
        private _itemPropertyService: PropertyServiceProxy,
        private formBuilder: FormBuilder
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.model = new UpdatePropertyInput();
        this.form = this.formBuilder.group({
            name: [null, Validators.required],
            isUnit: null,  
            isRequired : null, 
            isItemGroup: null,
            isStandardCostGroup: null
        });
    }
    public useIsItemGroupChange(param) {
        if (param) {
            this.model.isUnit = false;
            this.model.isStandardCostGroup = false;
        }
    }
    public useIsUnitChange(param) {
        if (param) {
            this.model.isItemGroup = false;
            this.model.isStandardCostGroup = false;
        }
    }

    isStandardCostGroupChange(event) {
        if (event) {
            this.model.isUnit = false;
            this.model.isItemGroup = false;
        }
    }


    public show(params: any) {
        this.active = true;
        this.modal.show();
        this.model = params;
    }

    public onShown(): void {
        //$(this.nameInput.nativeElement).focus();
        
    }

    private save(): void {
        this.saving = true;
        this._itemPropertyService.update(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                this.close();
            });
    }

    close(params?: any): void {
        this.active = false;
        this.modal.hide();
        this.reset();
    }

    /**
     * Functionality to check for single field property of
     * form builder that come from fromControlName
     * @param field: string 
     */
    isFieldValid(field: string) {
        return !this.form.get(field).valid && this.form.get(field).touched;
    }
    
    /**
     * Functionality check with display with multiply css class
     * @param field: string
     */
    displayFieldCss(field: string) {
        if (!this.isSubmitted) return;
        return {
            'has-danger': this.isFieldValid(field)
        };
    }
    
    onSubmit() {
        //console.log(this.form);
        this.isSubmitted = true;
        if (this.form.valid) {
            this.save();
        } else {
            this.validateAllFormFields(this.form);
        }
    }
    /**
     * Form Validation Functionality check
     * when sumit form
     * @param formGroup
     */
    private validateAllFormFields(formGroup: FormGroup) {
        Object.keys(formGroup.controls).forEach(field => {
            const control = formGroup.get(field);
            if (control instanceof FormControl) {
                control.markAsTouched({ onlySelf: true });
            } else if (control instanceof FormGroup) {
                this.validateAllFormFields(control);
            }
        });
    }

    private reset() {
        this.form.reset();
        this.isSubmitted = false;
    }
    
}

