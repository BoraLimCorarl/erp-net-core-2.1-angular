import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { AccountTypeServiceProxy, UpateAccountTypeInput } from '@shared/service-proxies/service-proxies';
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
    selector: 'editAccountTypeModal',
    templateUrl: './edit-account-type-modal.component.html'
})
export class EditAccountTypeModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editModal') modal: ModalDirective;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active: boolean = false;
    saving: boolean = false;
    accountType: UpateAccountTypeInput;
    isSubmitted: boolean = false;
    typeCode: number;
    form: FormGroup;
    accountTypeCode: GetListOfAccountType[];
    constructor(
        injector: Injector,
        private _accountTypeService: AccountTypeServiceProxy,
        private _commonService: CommonLookupServiceProxy,
        private formBuilder: FormBuilder
    ) {
        super(injector);
    }

    show(params: any): void {
        this.active = true;
        this.typeCode = params.typeCode;
        this.accountType = params;
        this.modal.show();
    }

    onShown(): void {
        //$(this.nameInput.nativeElement).focus();
    }

    save(): void {
        this.saving = true;
        this.accountType.type = this.typeCode;
        this._accountTypeService.update(this.accountType)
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
        this.accountType = new UpateAccountTypeInput();
        this.form = this.formBuilder.group({
            name: [null, Validators.required],
            type: [null, Validators.required],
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

    onSubmit() {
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
