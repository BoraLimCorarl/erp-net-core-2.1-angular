import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { PaymentMethodServiceProxy, CreatePaymentMethodInput, CreatePaymentMethodBaseInput, GroupItems } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ChartAccountComboComponent, ChartAccountCombo } from '../shared/chart-account-combo.component';

@Component({
    selector: 'createPaymentMethodModal',
    templateUrl: './create-payment-method-modal.component.html'
})
export class CreatePaymentMethodModalComponent extends AppComponentBase implements OnInit{


    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createPaymentMethodModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    textPlaceholder: string = this.l("SelectParentClass");
    isSubmitted: boolean = false;
    model: CreatePaymentMethodInput;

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
        this.model = new CreatePaymentMethodInput();
        this.model.paymentMethodBase = new CreatePaymentMethodBaseInput();
    }
    public getAccountId(id: string) {
        this.model.accountId = id;
    }
    public show() {
        this.active = true;

        this.model = new CreatePaymentMethodInput();
        this.model.paymentMethodBase = new CreatePaymentMethodBaseInput();
        this.model.member = 1;
        this.model.userGroups = [];
        this.modal.show();
    }

    public onShown(): void {
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this._service.create(this.model)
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
