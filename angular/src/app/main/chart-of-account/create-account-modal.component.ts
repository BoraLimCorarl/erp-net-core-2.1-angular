import { Component, ViewChild, Injector, Output, OnInit, EventEmitter, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartOfAccountServiceProxy, CreateChartAccountInput, GetChartAccountListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FormGroup, FormBuilder, Validators, FormControl} from '@angular/forms';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'createChartofAccountModal',
    templateUrl: './create-account-modal.component.html'
})
export class CreateAccountModalComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountCodeInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    form: FormGroup;
    chartAccountLists: Array<any>;
    subAccount: boolean = false;
    saving: boolean = false;
    model: CreateChartAccountInput;
    isCanCreateTax: boolean = true;
    isSubmitted: boolean = false;
    isChartAccountSelected: boolean = false;
    taxPlaceholder = this.l('SelectTax');
    filter: GetChartAccountListInput;
    constructor(
        injector: Injector,
        private _chartOfAccountService: ChartOfAccountServiceProxy,
        private formBuilder: FormBuilder
    ) {
        super(injector);
    }

    public show() {
        this.modal.show();
    }

    onShown(): void {
        //$(this.nameInput.nativeElement).focus();
    }

    private save(bool: boolean): void {
        this.saving = true;
        // verify if sub account is check (true) => parent account id = null
        if (!this.subAccount) {
            this.model.parentAccountId = null;
        }

        this._chartOfAccountService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset();
                } else {
                    this.close();
                    this.modalSave.emit(null);
                }
            });
    }

    close(): void {
        this.modal.hide();
        this.reset();
        this.model = new CreateChartAccountInput();
    }

    ngOnInit() {
        this.model = new CreateChartAccountInput();
        this.filter = new GetChartAccountListInput(); 
        this.form = this.formBuilder.group({
            accountCode: [null, Validators.required],
            accountName: [null, Validators.required],
            description: [null],
            sub_account: [null],
            subAccount: [null],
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
        //console.log(this.form);
        this.isSubmitted = true;
        if (this.form.valid && this.model.accountTypeId && this.model.taxId) {
            //verify parent of account if not selected
            if (!this.checkSelectChartAccount()) return;
            this.save(bool);
        } else {
            this.validateAllFormFields(this.form);
        }
    }

    checkSelectChartAccount(): boolean{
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

    reset() {
        this.form.reset();
        this.model = new CreateChartAccountInput();
        this.isSubmitted = false;
    }

    /* Get Id Chart of Account when selected
     * @todo impletment later to get auto from model
     * @param accountId
     */
    selectedChartAccountChange(accountId: string) {
        this.model.parentAccountId = accountId;
        this.isChartAccountSelected = true;
    }

}

