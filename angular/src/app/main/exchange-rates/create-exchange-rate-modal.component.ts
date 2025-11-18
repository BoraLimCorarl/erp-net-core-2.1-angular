import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { CreateClassInput, UpdateClassInput, PaymentMethodServiceProxy, CreatePaymentMethodInput, PaymentMethodDetailOutput, CreatePaymentMethodBaseInput, CreateExchangeInput, CreateOrUpdateExchangeInput, ExChangeServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ChartAccountComboComponent, ChartAccountCombo } from '../shared/chart-account-combo.component';
import * as moment from 'moment';
@Component({
    selector: 'createExchangeRateMethodModal',
    templateUrl: './create-exchange-rate-modal.component.html',
    styleUrls: ['./exchange-rate.component.css'],
})
export class CreateExchangeRateModalComponent extends AppComponentBase implements OnInit{


    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createExchangeRateMethodModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: string;
    listItems : CreateOrUpdateExchangeInput[] = []; 
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateExchangeInput;
    fromDate : Date = new Date();
    toDate :Date = new Date();
    loading : boolean = false;
    bid : number  = 0;
    ask : number = 0;
    fromCurrency : number;
    toCurrency : number;
    constructor(
        injector: Injector,
        private _classService: ExChangeServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.model = new CreateExchangeInput();
        this.listItems = [];
    }
   
    public show() {
        this.active = true;
        this.bid = 0;
        this.ask = 0;
        this.listItems = [];
        this.model = new CreateExchangeInput();
        this.model.exchangeItem = [];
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

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.fromDate = moment(this.toUTCDate(this.fromDate));
        this.model.toDate = moment(this.toUTCDate(this.toDate));
        this.model.exchangeItem = this.listItems;
        this._classService.create(this.model)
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
        if (form.valid && this.listItems.length > 0) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateExchangeInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }

}
