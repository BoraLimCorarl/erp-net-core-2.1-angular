import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { PermissionLockServiceProxy, CreateLotInput, CreatePermissionLockInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import * as moment from 'moment';
import { Guid } from '../../../../../node_modules/guid-typescript';


@Component({
    selector: 'createPermissionLockModal',
    templateUrl: './create-permission-lock-modal.component.html',
})
export class CreatePermissionLockModalComponent extends AppComponentBase implements OnInit{
    locationId: any;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreatePermissionLockInput;
    textPlaceholder: string = this.l("SelectLocation");
    date: Date = new Date();

    constructor(
        injector: Injector,
        private _permissionLockService: PermissionLockServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new CreatePermissionLockInput();
        this.model.expiredDuration = 24;
        this.model.permissionCode = this.generatePassword();
        this.date = new Date();
        this.locationId = 0;
        this.model.lockAction = 1;
    }
    
    public show() {
        this.active = true;
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    generatePassword(): string {

        return Guid.create().toString().replace("-", "").substring(0, 10).toLocaleUpperCase();
    }


    transactionChange(id) {
        
    }

    lockActionChange(value) {
       
    }

    locationChange(id) {

    }

    onDateChanged(value) {

    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.permissionDate = moment(this.toUTCDate(this.date));
        this.model.permissionCodeGenerateDate = moment(this.toUTCDate(new Date()));
        
        this._permissionLockService.create(this.model)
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

        if (form.valid ) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.initModel();
        this.isSubmitted = false;
       
    }
    
}

