import {
    Component, ViewChild, Injector, Output,
    EventEmitter, ElementRef, OnInit, Input
} from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { TaxServiceProxy, CreateTaxInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    FormGroup,
    FormBuilder,
    Validators,
    FormControl
} from '@angular/forms';
import { CustomValidators } from 'ng2-validation';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'createTaxModal',
    templateUrl: './create-tax-modal.component.html'
})
export class CreateTaxModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    taxRate: number;
    tax: CreateTaxInput;
    form: FormGroup;
    rateValid: boolean = false;
    constructor(
        injector: Injector,
        private _taxService: TaxServiceProxy,
        private formBuilder: FormBuilder
    ) {
        super(injector);
    }

    show() {
        this.active = true;
        this.modal.show();
    }

    onShown(): void {
       // (this.nameInput.nativeElement).focus();
    }

    save(bool: boolean): void {
        this.saving = true;
        this.tax.taxRate = this.taxRate / 100;
        this._taxService.create(this.tax)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(result);
                if (bool) {
                    this.reset();
                } else {
                    this.close();
                }
            });
    }

    close(): void {
        this.active = false;
        this.modal.hide();
        this.reset();
    }
    
    ngOnInit() {
        this.tax = new CreateTaxInput();
        let rateValidate = new FormControl('', CustomValidators.min(10));
        this.form = this.formBuilder.group({
            name: [null, Validators.required],
            rate: [null, Validators.required],//[null, [Validators.required, CustomValidators.min(10)]]
        });
    }

    /**
     * Functionality to check for single field property of
     * form builder that come from fromControlName
     * @param field: string 
     */
    isFieldValid(field: string) {
        return !this.form.get(field).valid && this.form.get(field).touched;
    }

    /* Functionality to check value decimal with 2 digit */
    isFieldValidDecimal() {
        this.rateValid = this.validateTwoDecimal(this.taxRate);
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

    onSubmit(bool: boolean) {
        //console.log(this.form);
        this.isSubmitted = true;
        if (this.form.valid && !this.rateValid) {
            this.save(bool);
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
        this.tax = new CreateTaxInput();
        this.rateValid = false;
        this.isSubmitted = false;
        this.taxRate = null;
    }
    
}

