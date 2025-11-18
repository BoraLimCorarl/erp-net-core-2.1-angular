import { Component, Injector, Output, EventEmitter, OnInit } from '@angular/core';

import { GeneralJournalServiceProxy, UpdateJournalDateInput, ChangeJournalCurrencyInput, ChangeJournalClassInput, ChangeJournalLocationInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';
import { PrimengTableHelper } from '@shared/helpers/PrimengTableHelper';


@Component({
    selector: 'change-location-class-currency-modal',
    templateUrl: './change-location-class-currency-modal.component.html',
})
export class ChangeLocationClassCurrencyModalComponent extends AppComponentBase implements OnInit {

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    journalId: any;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    isLocation: boolean;
    isClass : boolean;
    isCurrency : boolean;
    modelCurrency : ChangeJournalCurrencyInput = new ChangeJournalCurrencyInput();
    modelLocation : ChangeJournalLocationInput = new ChangeJournalLocationInput();
    modelClass : ChangeJournalClassInput = new ChangeJournalClassInput();
    currencyId?: any;
    locationId? :any;
    classId? : any;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,  
        private journalservice : GeneralJournalServiceProxy     
    ) {
        super(injector);
    }

    public ngOnInit() {
       this.isSubmitted = false;  
       this.modelClass.classId = this.classId;
       this.modelLocation.locationId = this.locationId;
       this.modelCurrency.currencyId = this.currencyId;    
    }

    private saveCalss(form): void {
        this.saving = true;    
        this.modelClass.id = this.journalId;   
        this.journalservice.changeJournalClass(this.modelClass)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.modelClass);
                this.close();
            });    
    }
    
    private saveLocation (form): void{

        this.saving = true;    
        this.modelLocation.id = this.journalId;   
        this.journalservice.changeJournalLocation(this.modelLocation)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.modelLocation);
                this.close();
            });    
    }
    private saveCurrency (form): void{
        this.saving = true;    
        this.modelCurrency.id = this.journalId;   
        this.journalservice.changeJournalCurrency(this.modelCurrency)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.modelCurrency);
                this.close();
            });    
    }
    close(): void {
        this.modelCurrency = new ChangeJournalCurrencyInput();
        this.modelLocation = new ChangeJournalLocationInput();
        this.modelClass = new ChangeJournalClassInput();
        this.bsModalRef.hide();
    }
    onSubmit(form: NgForm) {
        this.isSubmitted = true; 
        if (form.valid && this.isClass && this.modelClass.classId) {
            this.saveCalss(form);
        } 
        else if(form.valid && this.isLocation && this.modelLocation.locationId){
            this.saveLocation(form);
        } 
        else if(form.valid && this.isCurrency && this.modelCurrency.currencyId) {
            this.saveCurrency(form);
        }
    }
   
}

