import {
    Component, ViewChild, Injector, Output, EventEmitter,
    OnInit, Input
} from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';

@Component({
    selector: 'expensePayBillModal',
    templateUrl: './expense-popup.component.html',
})
export class ExpensePayBillModalComponent extends AppComponentBase implements OnInit  {
    
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    isCurrency: boolean = true;

    @Input() multiCurrency: string;
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    items: any = [];
    isSubmitted: boolean = false;
    accountId: any;
    innerHeight = 300;
    accountObj: any;
    total: number = 0;
    totalMultiCurrency: number = 0;
    currencySwitch: string;
    amount = 0;
    viewReadOnly: boolean;
    model: any;

    constructor(
        injector: Injector
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.currencySwitch = this.multiCurrency ? this.multiCurrency : this.currency;
        this.model = {};
    }
    
    addItem() {
        let amount = this.amount;
        let multiCurrencyAmount = 0;
        if (this.model.useExchangeRate) {
            var rate = 1;
            if (this.model.exchangeRate) {
                rate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.bid : this.model.exchangeRate.ask;
            }

            multiCurrencyAmount = this.amount;
            amount = this.trimRoundValue(multiCurrencyAmount * rate);            
        }

        if (this.accountObj) {
            this.items.push({
                account: this.accountObj,
                accountId: this.accountId,
                amount: amount,
                multiCurrencyAmount: multiCurrencyAmount,
                description: "",
                id: null,
                isLossGain: false
            });
        }
        this.accountObj = null;
        this.amount = 0;
        this.accountId = null;
        this.calculateTotalItem();
    }

    deleteAllItem() {

        let exchagneLossGain = undefined;
        if (this.model.useExchangeRate) exchagneLossGain = this.items.find(f => f.isLossGain || f.description == this.exchangeLossGainKey);

        this.items = [];

        if (exchagneLossGain) this.items.push(exchagneLossGain);

        this.calculateTotalItem();
    }

    deleteItem(index: number) {
        this.items.splice(index, 1);
        this.calculateTotalItem();
    }

    calculateTotalItem() {
        this.total = 0;
        this.totalMultiCurrency = 0;
        for (let i of this.items) {

            i.amount = i.amount ? i.amount : 0;

            if (this.model.useExchangeRate) {
                i.multiCurrencyAmount = i.multiCurrencyAmount ? i.multiCurrencyAmount : 0;

                if (!i.isLossGain && i.description != this.exchangeLossGainKey) {
                    var rate = 1;
                    if (this.model.exchangeRate) {
                        rate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.ask : this.model.exchangeRate.bid;
                    }

                    i.amount = this.trimRoundValue(i.multiCurrencyAmount * rate); 
                }
            }
            else if (this.multiCurrency == this.currency) {
                i.multiCurrencyAmount = i.amount;
            } else {
                i.multiCurrencyAmount = i.multiCurrencyAmount ? i.multiCurrencyAmount : 0;
            }

            this.total = this.trimRoundValue(this.total + i.amount);
            this.totalMultiCurrency = this.trimRoundValue(this.totalMultiCurrency + i.multiCurrencyAmount);
        }

        //Loss Gain for Change
        if (this.model.useExchangeRate && this.model.multiCurrencyChange != 0) {
           
            let lossGain = this.items.find(f => f.description == this.exchangeLossGainKey);

            if (this.model.multiCurrencyChange == this.totalMultiCurrency && this.model.change != this.total) {

                let amount = this.trimRoundValue(this.model.change - this.total);

                if (!lossGain) {
                    this.items.push({
                        account: this.appSession.tenant.exchangeLossAndGain,
                        accountId: this.appSession.tenant.exchangeLossAndGainId,
                        amount: amount,
                        multiCurrencyAmount: 0,
                        description: this.exchangeLossGainKey,
                        id: null,
                        isLossGain: false
                    });
                }
                else {
                    lossGain.amount = this.model.change;
                    lossGain.multiCurrencyAmount = 0;
                }

                this.total = this.trimRoundValue(this.total + amount);
            }
            else if (this.model.multiCurrencyChange != this.totalMultiCurrency && lossGain) {
                this.items = this.items.filter(f => f.description != this.exchangeLossGainKey);
            }
        }
    }

    public show(model?: any, list?:any[]) {
        this.active = true;
        this.model = model;
        this.items = list ? list : [];

        if (model.useExchangeRate) {
            this.currencySwitch = this.multiCurrency;
            this.isCurrency = false;
        }

        this.modal.show();
        this.calculateTotalItem();
    }

    public viewExpense(model?:any, data?:any[]) {
        this.model = model;
        this.items = data;
        this.active = true;
        this.viewReadOnly = true;
        this.modal.show();
        this.calculateTotalItem();
    }

    getAccount(params) {
        if (params) {
            this.accountId = params.value;
            this.accountObj = params.item;
        } else {
            this.accountId = null;
            this.accountObj = null;
        }
    }

    public onShown(): void {
        // $(this.nameInput.nativeElement).focus();
    }

    private save(form): void {
        this.modalSave.emit(this.items);
        this.modal.hide();
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let validMultipayment = true;
        if (this.multiCurrency != this.currency && this.totalMultiCurrency != this.model.multiCurrencyChange) {
            validMultipayment = false;
        }
        if (this.total == this.model.change && validMultipayment) {
            this.save(form);
        }
    }

    private reset(form: NgForm) {
        //form.reset();
        this.isSubmitted = false;
        this.items = [];
    }

}

