import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import {  CreateOrUpdateExchangeInput, UpdateExchangeInput, ExChangeServiceProxy, GetDetailExchangeOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';

@Component({
    selector: 'editExchangeRateModal',
    templateUrl: './edit-exchange-rate-modal.component.html',
    styleUrls: ['./exchange-rate.component.css'],
})
export class EditExchangeRateModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editExchangeRateModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: string;
    listItems : CreateOrUpdateExchangeInput[] = []; 
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: GetDetailExchangeOutput;
    modelEdit : UpdateExchangeInput;
    fromDate : Date = new Date();
    toDate :Date = new Date();
    loading : boolean = false;
    bid : number  = 0;
    ask : number = 0;
    fromCurrency : number;
    toCurrency : number;
    constructor(
        injector: Injector,
        private _exchangeService: ExChangeServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateExchangeInput();
        this.model = new GetDetailExchangeOutput();
    }
   
    public show(params: any) {
        this.active = true;
        this.id = params.id;
        this.bid = 0;
        this.ask = 0;
        this.listItems = [];
        this.getDetail();
        this.modal.show();
    }

    addItem(params) {
        // if (!params) return;
         if(this.fromCurrency == null || this.toCurrency == null) return;
         let obj = CreateOrUpdateExchangeInput.fromJS({
             id: null,
             fromCurrencyId: this.fromCurrency,         
             toCurrencyId: this.toCurrency,         
             bid: this.bid,
             ask: this.ask,             
         });       
         this.listItems.push(obj);
         this.bid = 0;
         this.ask = 0;
         this.fromCurrency = null;
         this.toCurrency = null;
       
     }

     deleteItem(index: number) {
        this.listItems.splice(index, 1);
    }
    
    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }
    getDetail (){

        this.loading = true;
        this.modelEdit.id = this.id;
        this._exchangeService.getDetail(this.modelEdit.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;          
            this.model.fromDate = x.fromDate;
            this.modelEdit.toDate = x.toDate;
            this.toDate  = this.toLocalDate(x.toDate);
            this.fromDate =this.toLocalDate(x.fromDate)
            this.listItems = x.exchangeItems.map(x => {
                let obj = CreateOrUpdateExchangeInput.fromJS({
                    id: x.id,
                    fromCurrencyId: x.fromCurrencyId,
                    fromCurrency: x.fromCurrency,
                    toCurrencyId: x.toCurrencyId,
                    toCurrency : x.toCurrency,
                    bid: x.bid,
                    ask: x.ask,
                });
                return obj;
            });       
        });
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.fromDate = moment(this.toUTCDate(this.fromDate));
        this.modelEdit.toDate = moment(this.toUTCDate(this.toDate));
        this.modelEdit.exchangeItem = this.listItems;
        this.modelEdit.id = this.id == null ? undefined : this.id;
        this._exchangeService.update(this.modelEdit)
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
        if (form.valid && this.listItems.length > 0 ) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new GetDetailExchangeOutput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }

}
