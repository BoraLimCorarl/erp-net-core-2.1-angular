import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo, ChartAccountComboComponent } from '../../shared/chart-account-combo.component';
import { CustomerServiceProxy, CreateCustomerInput, UpdateCustomerInput, CAddress as Address, CustomerDetailOutput, CustomerContactPersonDetailOutput, GroupItems, UpdateCustomerInputMember } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'edit-customer-modal',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css']
})
export class EditCustomerComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editCustomerModal') modal: ModalDirective;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    activeTap = 1;
    active: boolean = false;
    saving: boolean = false;
    isValidPhoneNumber: boolean;
    loading: boolean;
    phoneNumberError: boolean = true;
    phoneNumberErrorInContact: boolean = true;
    isSubmitted: boolean = false;
    model: CustomerDetailOutput;
    modelEdit: UpdateCustomerInput;
    chartOfAccountObj: ChartAccountCombo;
    userMember: any;
    userGroup: any;

    constructor(
        injector: Injector,
        private _customerService: CustomerServiceProxy, private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("EditCustomer") + this.corarlApp);
    }

    ngOnInit() {
        this.model = new CustomerDetailOutput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.model.customerContactPersons = [];
        this.model.billingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.shippingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.modelEdit = new UpdateCustomerInput();
    }

    public addUserGroups() {
        if (this.userMember) {
            let checkExist = this.checkIfExist(this.model.userGroups, "userGroupId", this.userMember.value);
            if (!checkExist.bool) {
                this.model.userGroups.push(new GroupItems({
                    id: null,
                    userGroupId: this.userMember.value,
                    userGroupName: this.userMember.label,
                }));
            }
        }
        this.userGroup = undefined;
        this.userMember = null;
    }

    public removeUserGroup(index: number) {
        this.model.userGroups.splice(index, 1);
    }

    public deleteAllUserGroups() {
        this.model.userGroups = [];
    }

    public selectedMember(params) {
        this.userMember = params;
        this.userGroup = params.value;
    }

    customerSelectedTypeChange(id) {
        this.modelEdit.customerTypeId = id;
    }

    getAccountId(id: string) {
        this.model.accountId = id;
    }
    addMoreContact() {
        let res = {
            id: null,
            title: "",
            firstName: "",
            lastName: "",
            displayNameAs: null,
            phoneNumber: "",
            isPrimary: this.model.customerContactPersons.length == 0 ? true : false
        };
        this.model.customerContactPersons.push(CustomerContactPersonDetailOutput.fromJS(res));
    }
    deleteContact(index: number) {
        this.model.customerContactPersons.splice(index, 1);
    }
    private checkPrimary(i: number): void {
        this.model.customerContactPersons.map(function (item, index) {
            if (i === index) {
                item.isPrimary = true;
            } else {
                item.isPrimary = false;
            }
        });
    }
    private checkUseSameAsAddress(): void {
        this.model.shippingAddress = this.model.sameAsShippngAddress ? this.model.billingAddress : this.model.shippingAddress;
    }
    public show(id: string) {
        this.active = true;
        this.modal.show();
        this.loading = true;
        this._customerService.getDetail(id).subscribe((result) => {
            this.model = result;
            if (result.customerType != null) {
                this.modelEdit.customerTypeId = result.customerType.id;
            } else {
                this.modelEdit.customerTypeId = null;
            }
            this.loading = false;
            this.chartOfAccountObj = {
                accountCode: result.account.accountCode,
                accountName: result.account.accountName,
                id: result.account.id,
                item: result.account
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
        });
    }

    public onShown(): void {
        //$(this.nameInput.nativeElement).focus();
    }
    private save(form): void {
        this.saving = true;
        this.checkUseSameAsAddress();
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.contactPersons = this.model.customerContactPersons;
        this.modelEdit.email = this.model.email;
        this.modelEdit.id = this.model.id;
        this.modelEdit.member = this.model.member == 1 ? UpdateCustomerInputMember._1 : UpdateCustomerInputMember._2;
        this.modelEdit.userGroups = this.model.userGroups;
        this.modelEdit.phoneNumber = this.model.phoneNumber;
        this.modelEdit.remark = this.model.remark;
        this.modelEdit.sameAsShippngAddress = this.model.sameAsShippngAddress;
        this.modelEdit.isWalkIn = this.model.isWalkIn;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.customerCode = this.model.customerCode;
        this.modelEdit.customerName = this.model.customerName;
        this.modelEdit.website = this.model.website;
        this.modelEdit.accountId = this.model.accountId;
        this._customerService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                this.close(form);
            });
    }
    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm) {
        this.isSubmitted = true;
        this.isValidPhoneNumber = true;
        if (this.model.phoneNumber) {
            this.isValidPhoneNumber = this.phoneNumberError;
        }
        if (form.valid && this.isValidPhoneNumber) {
            this.save(form);
        }
    }
    private reset(form: NgForm) {
        form.reset();
        this.model = new CustomerDetailOutput();
        this.isSubmitted = false;
        this.model.customerContactPersons = [];

        this.model.billingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.shippingAddress = new Address();// need to initialize it from class address other wise it will error frontend
    }
    // Start Functionality for check phone number is valid
    hasError($event) {
        this.phoneNumberError = $event;
    }

    getNumber($event) {
        this.model.phoneNumber = $event;
    }

    onCountryChange($event) {
        //console.log($event);
        // @todo
    }

    getTelephoneNumber($event, index: number) {
        this.model.customerContactPersons[index].phoneNumber = $event;
    }
    hasErrorInContactPhone($event) {
        this.phoneNumberErrorInContact = $event;
    }
}
