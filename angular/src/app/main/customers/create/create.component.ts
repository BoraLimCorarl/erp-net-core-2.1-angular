import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { BsModalService, ModalDirective } from 'ngx-bootstrap';

import { CustomerServiceProxy, CreateCustomerInput, CreateOrUpdateCustomerContactPersonInput, CAddress as Address, GroupItems } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { ChartAccountComboComponent, ChartAccountCombo } from '@app/main/shared/chart-account-combo.component';
import { MessageConfirmComponent } from '@app/main/locations/message-confirm/message-confirm.component';
@Component({
  selector: 'app-customer-create-modal',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.css']
})
export class CreateComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    chartOfAccountObj: ChartAccountCombo;
    activeTap = 1;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    phoneNumberErrorInContact: boolean = true;
    isSubmitted: boolean = false;
    isValidPhoneNumber: boolean;
    model: CreateCustomerInput;
    userMember: any;
    userGroup: any;

    constructor(
        injector: Injector,
        private _customerService: CustomerServiceProxy, 
        private titleService: Title,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewCustomer") + this.corarlApp);
    }

    ngOnInit() {
        
        this.model = new CreateCustomerInput();
        this.model.sameAsShippngAddress = true;
        this.model.isWalkIn = false;
        this.model.member = 1;
        this.model.contactPersons = [];
        this.model.userGroups = [];
        this.model.billingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.billingAddress.country = "KH"; // set default cambodia
        this.model.shippingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.shippingAddress.country = "KH"; // set default cambodia
    }

    customerSelectedTypeChange(id) {
        this.model.customerTypeId = id;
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

    public getAccountId(id: string) {
        this.model.accountId = id;
    }


    public show() {
        this.active = true;
        this.modal.show();
        if (this.appSession.tenant.customerAccount != null) {
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.customerAccount.accountCode,
                accountName: this.appSession.tenant.customerAccount.accountName,
                id: this.appSession.tenant.customerAccount.id,
                item: this.appSession.tenant.customerAccount
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.accountId = this.appSession.tenant.customerAccount.id;
        }

    }
    addMoreContact() {
        let res = {
            id: null,
            title: "",
            firstName: "",
            lastName: "",
            displayNameAs: null,
            phoneNumber: "",
            isPrimary: this.model.contactPersons.length == 0 ? true : false
        };
        this.model.contactPersons.push(CreateOrUpdateCustomerContactPersonInput.fromJS(res));
    }

    deleteContact(index: number) {
        if (this.model.contactPersons[index].isPrimary) {
            this.model.contactPersons.splice(index, 1);
            if (this.model.contactPersons.length > 0) {//verify if remove is primary check then set default primary one for other 
                this.model.contactPersons[0].isPrimary = true;
            }
        } else {
            this.model.contactPersons.splice(index, 1);
        }
    }

    private checkPrimary(i: number): void {
        this.model.contactPersons.map(function (item, index) {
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

    public onShown(): void {
        //$(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;      
        this.checkUseSameAsAddress();
        this._customerService.checkMaxCustomerCount()
        .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                if (result.maxCount > 0 && result.maxCount > 0 && result.maxCount <= result.maxCurrentCount) {
                this.checkValidation(result.maxCount);
            }
            else {
                this._customerService.create(this.model)
                .pipe(finalize(() => this.saving = false))
                .subscribe((result) => {
                    this.notify.info(this.l('SavedSuccessfully'));
                    this.modalSave.emit(null);
                    if (bool) {
                        this.reset(form);
                    } else {
                        this.close(form);
                    }
                });
            }
        });
    }
    checkValidation(count : any) {
        let modalRef = this.modalService.show(
            MessageConfirmComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md modal-dialog-centered',
                initialState: {
                    headerTitle: this.l('MaximumCustomerCount_Error_Detail_Header', count),
                    bodyTilte: this.l("MaximumCustomerCount_Error_Detail_Body"),
                },
                ignoreBackdropClick: true,
            }
        );
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }


    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        this.isValidPhoneNumber = true;
        if (this.model.phoneNumber) {
            this.isValidPhoneNumber = this.phoneNumberError;
        }
        if (form.valid && this.isValidPhoneNumber && this.model.accountId) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateCustomerInput();
        this.isSubmitted = false;
        this.model.sameAsShippngAddress = true;
        this.model.member = 1;
        this.model.contactPersons = [];
        this.model.userGroups = [];
        this.model.isWalkIn = false;
        this.model.billingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.shippingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.billingAddress.country = "KH"; // set default cambodia
        this.model.shippingAddress.country = "KH"; // set default cambodia


        if (this.appSession.tenant.customerAccount != null) {
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.customerAccount.accountCode,
                accountName: this.appSession.tenant.customerAccount.accountName,
                id: this.appSession.tenant.customerAccount.id,
                item: this.appSession.tenant.customerAccount
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.accountId = this.appSession.tenant.customerAccount.id;
        }

    }

    // Start Functionality for check phone number is valid
    hasError($event) {
        //console.log($event);
        this.phoneNumberError = $event;
    }

    getNumber($event) {
        //console.log($event);
        this.model.phoneNumber = $event;
    }

    onCountryChange($event) {
        //console.log($event);
    }


    getTelephoneNumber($event, index: number) {
        this.model.contactPersons[index].phoneNumber = $event;
    }
    hasErrorInContactPhone($event) {
        this.phoneNumberErrorInContact = $event;
    }
}
