import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { CreateClassInput, UpdateClassInput, PaymentMethodServiceProxy, CreatePaymentMethodInput, PaymentMethodDetailOutput, CreatePaymentMethodBaseInput, GroupItems } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ChartAccountComboComponent, ChartAccountCombo } from '../shared/chart-account-combo.component';

@Component({
    selector: 'editPaymentMethodModal',
    templateUrl: './edit-payment-method-modal.component.html'
})
export class EditPaymentMethodModalComponent extends AppComponentBase implements OnInit{


    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editPaymentMethodModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: string;
    phoneNumberError: boolean = true;
    textPlaceholder: string = this.l("SelectParentClass");
    isSubmitted: boolean = false;
    model: CreatePaymentMethodInput;
    modelEdit: CreatePaymentMethodInput;

    userMember: any;
    userGroup: any;
    isLoading: boolean;
    
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    chartOfAccountObj: ChartAccountCombo;
    constructor(
        injector: Injector,
        private _service: PaymentMethodServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new CreatePaymentMethodInput();
        this.model = new CreatePaymentMethodInput();
        this.model.paymentMethodBase = new CreatePaymentMethodBaseInput();
    }
    public getAccountId(id: string) {
        this.model.accountId = id;
    }
    public show(params: any) {
        this.active = true;
        this.id = params.id;
        
        this.isLoading = true;
        this._service.getDetail(this.id)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe(r => {
                this.model = new CreatePaymentMethodInput();
                this.model.accountId = r.accountId;
                this.model.paymentMethodBase = new CreatePaymentMethodBaseInput();
                this.model.paymentMethodBase.icon = r.paymentMethodBase.icon;
                this.model.paymentMethodBase.name = r.paymentMethodBase.name;
                this.model.paymentMethodBase.id = r.paymentMethodBase.id;
                this.model.member = r.member ? +r.member : 1;
                this.model.userGroups = r.userGroups;
            });

        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.accountId = this.model.accountId;
        this.modelEdit.paymentMethodBase = this.model.paymentMethodBase;
        this.modelEdit.member = this.model.member;
        this.modelEdit.userGroups = this.model.userGroups;
      
        this.modelEdit.id = this.id == null ? undefined : this.id;
        this._service.update(this.modelEdit)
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

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreatePaymentMethodInput();
        this.isSubmitted = false;
        this.parentLocation = false;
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

}
