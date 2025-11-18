import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { TransactionLockScheduleServiceProxy, CreateTransactionLockScheduleInput, UpdateTransactionLockScheduleInput, TransactionLockScheduleItemDto, LockServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { NgxBootstrapLocaleMappingService } from '../../../../assets/ngx-bootstrap/ngx-bootstrap-locale-mapping.service';

@Component({
    selector: 'editLockScheduleModal',
    templateUrl: './edit-lock-schedule-modal.component.html',
})
export class EditLockScheduleModalComponent extends AppComponentBase implements OnInit{

    textPlaceholder: string = this.l("SelectLot");
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateTransactionLockScheduleInput;
    modelEdit: UpdateTransactionLockScheduleInput;
    date: Date = new Date();
    transactionLockScheduleItems: TransactionLockScheduleItemDto[];
    chkAll: boolean;

    constructor(
        injector: Injector,
        private _transactionLockScheduleService: TransactionLockScheduleServiceProxy,
        private _lockService: LockServiceProxy,
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateTransactionLockScheduleInput();
        this.model = new CreateTransactionLockScheduleInput();
        this.transactionLockScheduleItems = [];
    }

    public show(params: any) {
        this.active = true;
        this.id = params.id;

        this.model.scheduleDate = params.scheduleDate;       
        this.model.scheduleType = params.scheduleType;
        this.model.transactionLockScheduleItems = params.transactionLockScheduleItems;
        this.date = this.toLocalDate(params.scheduleTime);
        this.model.daysBeforeYesterday = params.daysBeforeYesterday;

        this.transactionLockScheduleItems = [];

        this.saving = true;
        this._lockService.findLockTransactions("")
            .pipe(finalize(() => this.saving = false)).subscribe(result => {

                result.items.map(item => {

                    let editItem = this.model.transactionLockScheduleItems.find(s => s.transactionLockType == item.id);

                    let tran = new TransactionLockScheduleItemDto();
                    tran.id = editItem != undefined ? editItem.id : undefined;
                    tran.transactionLockType = item.id;
                    tran.transactionLockTypeName = item.value;
                    tran['isCheck'] = editItem != undefined;
                    this.transactionLockScheduleItems.push(tran);
                });

            });

        this.modal.show();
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

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
      
        this._transactionLockScheduleService.update(this.modelEdit)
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

        this.modelEdit.init(this.model);
        this.modelEdit.id = this.id;
        this.modelEdit.transactionLockScheduleItems = checkedItems;
        this.modelEdit.scheduleTime = moment(this.toUTCDate(this.date));
        this.modelEdit.daysBeforeYesterday = this.model.daysBeforeYesterday;

        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateTransactionLockScheduleInput();
        this.isSubmitted = false;
        
    }

    daysBeforeYesterdayChange(event: number) {
        if (event > 30) this.model.daysBeforeYesterday = 30;
        else if (event < 0) this.model.daysBeforeYesterday = 0;
    }

}
