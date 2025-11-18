import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { TransactionLockScheduleServiceProxy, CreateTransactionLockScheduleInput, TransactionLockScheduleItemDto, LockServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import * as moment from 'moment';
import { Guid } from '../../../../../node_modules/guid-typescript';


@Component({
    selector: 'createLockScheduleModal',
    templateUrl: './create-lock-schedule-modal.component.html',
})
export class CreateLockScheduleModalComponent extends AppComponentBase implements OnInit{
    locationId: any;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateTransactionLockScheduleInput;
    textPlaceholder: string = this.l("SelectLocation");
    date: Date = new Date();
    chkAll: boolean;
    transactionLockScheduleItems: TransactionLockScheduleItemDto[];

    constructor(
        injector: Injector,
        private _transactionLockScheduleService: TransactionLockScheduleServiceProxy,
        private _lockService: LockServiceProxy,
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new CreateTransactionLockScheduleInput();
        this.model.scheduleType = 1;
        this.model.scheduleDate = 1;
        this.date = new Date();
        this.date.setHours(6);
        this.date.setMinutes(0);

        this.model.transactionLockScheduleItems = [];
        this.transactionLockScheduleItems = [];

        this.saving = true;
        this._lockService.findLockTransactions("")
            .pipe(finalize(() => this.saving = false)).subscribe(result => {
           
            result.items.map(item => {
                let tran = new TransactionLockScheduleItemDto();
                tran.transactionLockType = item.id;
                tran.transactionLockTypeName = item.value;
                tran['isCheck'] = false;
                this.transactionLockScheduleItems.push(tran);
            });
        });
    }
    
    public show() {
        this.active = true;
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }
      

    onDateChanged(value) {

    }

   
    chkAllChange(event) {
        this.transactionLockScheduleItems.map(s => s['isCheck'] = this.chkAll);
    }

    rowCheckChange(rowData, $event) {

        let checkAll = true;
        this.transactionLockScheduleItems.map(s => {
            if (!s['isCheck']) checkAll = false;
        });
        this.chkAll = checkAll;
    }

    private save(form, bool: boolean): void {
        this.saving = true;
      
        this._transactionLockScheduleService.create(this.model)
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

        let checkedItems = this.transactionLockScheduleItems.filter(s => s['isCheck']);
        if (!checkedItems.length) {
            this.message.error(this.l("PleaseSelect", this.l("Transaction")));
            return;
        }
        if (this.model.scheduleDate == 3 && this.model.daysBeforeYesterday == undefined) {
            this.message.error(this.l("PleaseEtner", this.l("Days")));
            return;
        }


        this.model.transactionLockScheduleItems = checkedItems;
        this.model.scheduleTime = moment(this.toUTCDate(this.date));

        if (form.valid ) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.initModel();
        this.isSubmitted = false;       
    }

    daysBeforeYesterdayChange(event: number) {
        if (event > 30) this.model.daysBeforeYesterday = 30;
        else if (event < 0) this.model.daysBeforeYesterday = 0;
    }
}

