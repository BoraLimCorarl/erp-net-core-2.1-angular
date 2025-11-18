import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { TaxServiceProxy, UpateTaxInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    FormGroup,
    FormBuilder,
    Validators,
    FormControl
} from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editTaxModal',
    templateUrl: './edit-tax-modal.component.html'
})
export class EditTaxModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editModal') modal: ModalDirective;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    isSubmitted: boolean = false;
    active: boolean = false;
    rateValid: boolean = false;
    saving: boolean = false;
    taxRate: number;
    tax: UpateTaxInput;
    form: FormGroup;
    constructor(
        injector: Injector,
        private _taxService: TaxServiceProxy,
        private formBuilder: FormBuilder
    ) {
        super(injector);
    }

    show(params: any) {
        this.active = true;
        this.tax = params;
        this.taxRate = params.taxRate;
        this.modal.show();
    }

    onShown(): void {
     //   (this.nameInput.nativeElement).focus();
    }

    save(): void {
        this.saving = true;
        this.tax.taxRate = this.taxRate / 100;
        this._taxService.update(this.tax)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            });
    }

    close(): void {
        this.active = false;
        this.modal.hide();
        this.reset();
    }

    ngOnInit() {
        this.tax = new UpateTaxInput();
        this.form = this.formBuilder.group({
            name: [null, Validators.required],
            rate: [null, [Validators.required]]
        });
    }

    /* Functionality to check value decimal with 2 digit */
    isFieldValidDecimal() {
        this.rateValid = this.validateTwoDecimal(this.taxRate);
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
            'has-error': this.isFieldValid(field)
        };
    }

    displayCustomFieldCss(field: string) {
        if (!this.isSubmitted) return;
        return {
            'has-error': this.isFieldValid(field) || this.rateValid
        };
    }

    onSubmit() {
        console.log(this.form);
        this.isSubmitted = true;
        if (this.form.valid && !this.rateValid) {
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
    validateAllFormFields(formGroup: FormGroup) {
        Object.keys(formGroup.controls).forEach(field => {
            const control = formGroup.get(field);
            if (control instanceof FormControl) {
                control.markAsTouched({ onlySelf: true });
            } else if (control instanceof FormGroup) {
                this.validateAllFormFields(control);
            }
        });
    }

    reset() {
        this.form.reset();
        this.taxRate = null;
        this.isSubmitted = false;
    }
}
