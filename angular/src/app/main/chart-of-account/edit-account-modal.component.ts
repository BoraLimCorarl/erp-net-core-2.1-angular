import { Component, ViewChild, Injector, Output, EventEmitter, OnInit, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import {
    TaxServiceProxy, GetTaxListInput, AccountTypeServiceProxy, GetAccountTypeListInput,
    ChartOfAccountServiceProxy, UpateChartAccountInput, GetChartAccountListInput,
    EntityDtoOfGuid, EntityDto, EntityDtoOfString
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    FormGroup,
    FormBuilder,
    Validators,
    FormControl
} from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editChartofAccountModal',
    templateUrl: './edit-account-modal.component.html'
})

export class EditAccountModalComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountCodeInput') nameInput: ElementRef;
    @ViewChild('editModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    form: FormGroup;
    subAccount: boolean = false;
    saving: boolean = false;
    model: UpateChartAccountInput;
    isSubmitted: boolean = false;
    isChartAccountSelected: boolean = false;
    accountTypeId: string;
    taxId: string;
    constructor(
        injector: Injector,
        private _chartOfAccountService: ChartOfAccountServiceProxy,
        private _taxServiceProxy: TaxServiceProxy,
        private _accountTypeServiceProxy: AccountTypeServiceProxy,
        private formBuilder: FormBuilder
    ) {
        super(injector);
    }

    show(params: any) {
        this.model = new UpateChartAccountInput(params);
        this.accountTypeId = String(params.accountType.id);
        this.taxId = String(params.tax.id);
        this.model.subAccountType = params.subAccountType;
        if (params.parentAccount){
            this.model.parentAccountId = params.parentAccount.id;
            this.subAccount = true;
            this.isChartAccountSelected = true;
        }        
        this.modal.show();
    }

    ngOnInit(): void {
        this.model = new UpateChartAccountInput();
        this.form = this.formBuilder.group({
            accountCode: [null, Validators.required],
            accountName: [null, Validators.required],
            description: [null],
            sub_account: [null],
        });
    }

    onShown(): void {
        //$(this.nameInput.nativeElement).focus();
    }

    save(): void {
        this.saving = true;
        // verify if sub account is check (true) => parent account id = null
        if (!this.subAccount) {
            this.model.parentAccountId = null;
        }
        this.model.taxId = Number(this.taxId);
        this.model.accountTypeId = Number(this.accountTypeId);
        this._chartOfAccountService.update(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            });
    }

    close(): void {
        this.modal.hide();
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

    onSubmit() {
        //console.log(this.form);
        this.isSubmitted = true;
        if (this.form.valid && this.accountTypeId && this.taxId) {
            //verify parent of account if not selected
            if (!this.checkSelectChartAccount()) return;
            this.save();
        } else {
            this.validateAllFormFields(this.form);
        }
    }

    checkSelectChartAccount(): boolean {
        if (this.subAccount) {// if check parent account
            if (typeof this.model.parentAccountId === 'undefined') {// if value of model undefined
                return false;
            } else {
                return true;
            }
        } else {
            return true;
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

    /* Get Id Chart of Account when selected
     * @todo impletment later to get auto from model
     * @param accountId
     */
    selectedChartAccountChange(accountId: any) {
        this.model.parentAccountId = accountId.value;
        this.isChartAccountSelected = true;
    }
}

