import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo, ChartAccountComboComponent } from './../shared/chart-account-combo.component';
import { VendorServiceProxy, CreateVendorInput, UpdateVendorInput, CAddress as Address, VendorDetailOutput, ContactPersonDetailOut, UpdateVendorInputMember, GroupItems } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'edit-vendor-modal',
    templateUrl: './edit-modal.component.html',
    styleUrls: ['./vendors.component.css'],
})
export class EditVendorModalComponent extends AppComponentBase implements OnInit {

   // vendorTypes = [{ id: 1, name: this.l('Supplier') }, { id: 2, name: this.l("Employee") }];
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editVendorModal') modal: ModalDirective;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    activeTap = 1;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean;
    phoneNumberError: boolean = true;
    phoneNumberErrorInContact: boolean = true;
    isSubmitted: boolean = false;
    model: VendorDetailOutput;
    modelEdit: UpdateVendorInput;
    chartOfAccountObj: ChartAccountCombo;
    isValidPhoneNumber: boolean;
    userGroup: any;
    userMember: any;

    constructor(
        injector: Injector,
        private _vendorService: VendorServiceProxy, private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("EditVendor") + this.corarlApp);
    }

    public ngOnInit() {
        this.model = new VendorDetailOutput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.model.contactPersons = [];
        this.model.billingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.shippingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.modelEdit = new UpdateVendorInput();
    }

    vendorSelectedTypeChange(id) {
        this.model.vendorTypeId = id;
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
            isPrimary: this.model.contactPersons.length == 0 ? true : false
        };
        this.model.contactPersons.push(ContactPersonDetailOut.fromJS(res));
    }

    deleteContact(index: number) {
        this.model.contactPersons.splice(index, 1);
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

    public show(id: string) {
        this.active = true;
        this.modal.show();
        this.loading = true;
        this._vendorService.getDetail(id).subscribe((result) => {
            this.model = result;
            this.loading = false;
            this.chartOfAccountObj = {
                accountCode: result.chartOfAccount.accountCode,
                accountName: result.chartOfAccount.accountName,
                id: result.chartOfAccount.id,
                item: result.chartOfAccount
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
        });
    }

    public onShown(): void {
      //  $(this.nameInput.nativeElement).focus();
    }

    private save(form): void {
        this.saving = true;
        this.checkUseSameAsAddress();
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.contactPersons = this.model.contactPersons;
        this.modelEdit.email = this.model.email;
        this.modelEdit.id = this.model.id;
        this.modelEdit.phoneNumber = this.model.phoneNumber;
        this.modelEdit.remark = this.model.remark;
        this.modelEdit.sameAsShippngAddress = this.model.sameAsShippngAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.vendorCode = this.model.vendorCode;
        this.modelEdit.vendorName = this.model.vendorName;
        this.modelEdit.userGroups = this.model.userGroups;
        this.modelEdit.website = this.model.websit;
        this.modelEdit.member = this.model.member == 1 ? UpdateVendorInputMember._1 : UpdateVendorInputMember._2;
        this.modelEdit.accountId = this.model.accountId;
        this.modelEdit.vendorTypeId = this.model.vendorTypeId;
        this._vendorService.update(this.modelEdit)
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

        if (form.valid && this.isValidPhoneNumber && this.model.vendorTypeId) {
            this.save(form);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new VendorDetailOutput();
        this.isSubmitted = false;
        this.model.contactPersons = [];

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
        this.model.contactPersons[index].phoneNumber = $event;
    }
    hasErrorInContactPhone($event) {
        this.phoneNumberErrorInContact = $event;
    }
}

