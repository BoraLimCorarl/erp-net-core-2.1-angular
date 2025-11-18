import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { AccountCycleServiceProxy, CreateOrUpdateAccountCycleInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
@Component({
    selector: 'app-create-close-period',
    templateUrl: './create-close-period.component.html',
    styleUrls: ['./create-close-period.component.css']
})
export class CreateClosePeriodComponent extends AppComponentBase {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    disabledSDate = true;
    model: CreateOrUpdateAccountCycleInput;
    sDate: Date;
    eDate: Date;
    constructor(
        injector: Injector,
        private _closePeriodService: AccountCycleServiceProxy
    ) {
        super(injector);
    }


    init() {
        this.model = new CreateOrUpdateAccountCycleInput();
        this.model.roundingDigit = this.appSession.tenant.accountCycle.roundingDigit;
        this.model.roundingDigitUnitCost = this.appSession.tenant.accountCycle.roundingDigitUnitCost;
        this.eDate = new Date(this.appSession.tenant.accountCycle.startDate.toString());
        this.sDate = new Date(this.appSession.tenant.accountCycle.startDate.toString());
    }

    public selectedRoundChange(number) {
        this.model.roundingDigit = number;
    }

    public selectedRoundUnitCostChange(number) {
        this.model.roundingDigitUnitCost = number;
    }

    public endDateChange(date) {
        if (date < this.sDate) {
            this.eDate = this.sDate;
        }
    }

    public show() {
        this.active = true;
        this.modal.show();
        this.init();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.id = this.appSession.tenant.accountCycleId;
        this.model.endDate = moment(this.toUTCDate(this.eDate));
        this.model.startDate = moment(this.toUTCDate(this.sDate));
        this._closePeriodService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
                window.location.reload();
            });
    }

    private close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    private onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateOrUpdateAccountCycleInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }
}
