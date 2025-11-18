import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { PermissionLockServiceProxy, CreatePermissionLockInput, UpdatePermissionLockInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';

@Component({
    selector: 'editPermissionLockModal',
    templateUrl: './edit-permission-lock-modal.component.html',
})
export class EditPermissionLockModalComponent extends AppComponentBase implements OnInit{

    textPlaceholder: string = this.l("SelectLot");
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreatePermissionLockInput;
    modelEdit: UpdatePermissionLockInput;
    date: Date = new Date();

    constructor(
        injector: Injector,
        private _permissionLockService: PermissionLockServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdatePermissionLockInput();
        this.model = new CreatePermissionLockInput();
    }

    public show(params: any) {
        this.active = true;
        this.id = params.id;
        this.model.lockTransaction = params.lockTransaction;
        this.model.lockAction = params.lockAction;
        this.model.expiredDuration = params.expiredDuration;
        this.model.isActive = params.isActive;
        this.model.locationId = params.locationId;
        this.model.permissionCode = params.permissionCode;
        this.model.permissionDate = params.permissionDate;
        this.model.transactionNo = params.transactionNo;

        this.date = this.toLocalDate(this.model.permissionDate);

        this.modal.show();
    }

    transactionChange(id) {

    }

    lockActionChange(value) {

    }

    locationChange(id) {

    }

    onDateChanged(value) {

    }
    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.locationId = this.model.locationId;
        this.modelEdit.permissionDate = moment(this.toUTCDate(this.date));
        this.modelEdit.id = this.id;
        this.modelEdit.expiredDuration = this.model.expiredDuration;
        this.modelEdit.permissionCode = this.model.permissionCode;
        this.modelEdit.isActive = this.model.isActive;
        this.modelEdit.lockAction = Number(this.model.lockAction);
        this.modelEdit.lockTransaction =  Number(this.model.lockTransaction);
        this.modelEdit.transactionNo = this.model.transactionNo;

        this._permissionLockService.update(this.modelEdit)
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

        if (this.model.lockAction != 1 && this.model.transactionNo == undefined) {
            this.message.error(this.l("PleaseEnter", this.l("TransactionNo")));
            return;
        }

        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreatePermissionLockInput();
        this.isSubmitted = false;
        
    }

}
