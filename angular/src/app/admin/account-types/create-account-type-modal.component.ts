import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { AccountTypeServiceProxy, CreateAccountTypeInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    FormGroup,
    FormBuilder,
    Validators,
    FormControl
} from '@angular/forms';
import { CommonLookupServiceProxy, GetListOfAccountType } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'createAccountTypeModal',
    templateUrl: './create-account-type-modal.component.html'
})
export class CreateAccountTypeModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active: boolean = false;
    saving: boolean = false;
    accountType: CreateAccountTypeInput;
    isSubmitted: boolean = false;
    accountTypeCode: GetListOfAccountType[]
    form: FormGroup;
    constructor(
        injector: Injector,
        private _accountTypeService: AccountTypeServiceProxy,
        private formBuilder: FormBuilder,
        private _commonService: CommonLookupServiceProxy
    ) {
        super(injector);
    }

    show() {
        this.active = true;
        this.accountType = new CreateAccountTypeInput();
        this.modal.show();
    }

    onShown(): void {
        //$(this.nameInput.nativeElement).focus();
    }

    save(bool: boolean): void {
        this.saving = true;
        this._accountTypeService.create(this.accountType)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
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
        this.accountType = new CreateAccountTypeInput();
        this.accountType.type = null;
        this.form = this.formBuilder.group({
            type: [null, Validators.required],
            name: [null, Validators.required],
            description: null
        });
        this.accountTypeCode = new Array<GetListOfAccountType>();
        this._commonService.getAccountTypeCode().subscribe(x => { this.accountTypeCode = x; });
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

    onSubmit(bool: boolean) {
        this.isSubmitted = true;
        if (this.form.valid) {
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
        this.isSubmitted = false;
    }
}
