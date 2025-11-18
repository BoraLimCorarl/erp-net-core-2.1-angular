import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { PromotionServiceProxy, PromotionDto, CommonLookupServiceProxy, PromotionCampaignDto, PromotionCampaignServiceProxy, PromotionCampaignEditionDto, PackageServiceProxy, GeneralJournalServiceProxy, UpdateJournalDateInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';
import * as moment from 'moment';
import { unescape } from 'lodash';
import { Guid } from 'guid-typescript';


@Component({
    selector: 'change-date-journal-modal',
    templateUrl: './change-date-journal-modal.component.html',
})
export class ChangeDateJournalModalComponent extends AppComponentBase implements OnInit {

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    journalId: any;

    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    date: Date;
    model : UpdateJournalDateInput = new UpdateJournalDateInput();
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,  
        private journalservice : GeneralJournalServiceProxy     
    ) {
        super(injector);
    }

    public ngOnInit() {
       
    }

    initModel() {     
        this.isSubmitted = false;  
    }

    private save(form): void {
        this.saving = true;   
        this.saving = true;    
        this.model.date = moment(this.toUTCDate(this.date));   
        this.model.id = this.journalId;   
        this.journalservice.updateJournalDate(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);
                this.close();
            });    
    }
    close(): void {
        this.bsModalRef.hide();
    }
    onSubmit(form: NgForm) {
        this.isSubmitted = true; 
        if (form.valid && this.date) {
            this.save(form);
        }  
    }
   
}

