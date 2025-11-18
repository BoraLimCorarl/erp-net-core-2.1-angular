import { Component, Injector, Output, EventEmitter, OnInit } from '@angular/core';

import { InventoryCalculationScheduleServiceProxy, InventoryCalculationScheduleDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
    selector: 'createScheduleModal',
    templateUrl: './create-schedule-modal.component.html',
})
export class CreateScheduleModalComponent extends AppComponentBase implements OnInit{
   
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: InventoryCalculationScheduleDto;
    date: Date = new Date();

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _scheduleService: InventoryCalculationScheduleServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new InventoryCalculationScheduleDto();      
        this.date = new Date();
        this.date.setHours(23);
        this.date.setMinutes(30);
       
    }
    

    onDateChanged(value) {

    }

    private save(form, bool: boolean): void {
        this.saving = true;
      
        this._scheduleService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.bsModalRef.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;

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

}

