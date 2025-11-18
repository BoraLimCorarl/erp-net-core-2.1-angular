import { Component, Injector, Input, ViewChild, OnInit, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ModalDirective } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { audit } from 'rxjs/operators';
import { POSStoreCreditPaymentInput, POSPaymentSummaryByPaymentMethodInput } from '@shared/service-proxies/service-proxies';
import { MergeMapSubscriber } from 'rxjs/internal/operators/mergeMap';

@Component({
    selector: 'apply-credit.',
    templateUrl: './apply-credit.component.html',
    styleUrls: ['./apply-credit.component.css'],
    animations: [appModuleAnimation()]
})

export class AppyCreditComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('applyCreditModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    canSeePrint: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    sidebar: number;
    posCurrency: string;
    customerId: number;
    locationId: number;
    locations: Array<number> = [];
    cusotmers: Array<string> = [];
    amount: number = 0;
    applyAmount: number = 0;
    creditAmount: number = 0;
    model: POSStoreCreditPaymentInput;
    paymentListCrdit: POSStoreCreditPaymentInput[] = [];
    paymentList : POSPaymentSummaryByPaymentMethodInput[] = [];
    exchangeRate: number;
    currencyCode: string;
    multiCurrencyOpenbalance : number;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new POSStoreCreditPaymentInput();
        this.countryCode = this.appSession.tenant.posCurrency.code;
    }

    totalPayment = 0;
    public show(locations?: number, customers?: string, amount?: number, exchangeRate?: number, paymentListCrdit?: POSStoreCreditPaymentInput[],paymentList? : POSPaymentSummaryByPaymentMethodInput[]) {
        this.amount = 0;
        this.creditAmount = amount;
        this.paymentListCrdit = paymentListCrdit == undefined ? [] : paymentListCrdit;
        this.exchangeRate = exchangeRate;
        this.locations = [locations];
        this.cusotmers = [customers];
        this.active = true;
        
        this.totalPayment = 0;
        for (let payment of paymentList)
        {
            this.totalPayment += payment.multiCurrencyTotal;
        }


        this.modal.show();
    }

    public onShown(): void {
        //@todo for init form
    }

    close(form: NgForm): void {
        this.customerId = null;
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        this.model.multiCurrencyTotal = this.amount;
        this.model.total = this.amount * this.exchangeRate;
        if (form.valid && this.model.accountId && this.amount > 0) {
            this.modalSave.emit(this.model);
            this.close(form);
        }


    }


    totalApplyAmount: number = 0;

    getCustomerObjChange(params: any) {
        if (!params) { return };
        this.customerId = params.obj.customerId;
        // this.amount = (this.amount != 0 && this.amount < params.obj.multiOpenBalance) ? this.amount : params.obj.multiOpenBalance;
        this.model.accountId = params.obj.accountId;
        this.model.storeCreditId = params.obj.id;
        this.creditOpenBalance = params.obj.multiOpenBalance;
        this.applyAmount = 0;
        this.totalApplyAmount = 0;
        for (let payment of this.paymentListCrdit) {

            this.applyAmount += payment.storeCreditId == params.obj.id ? payment.multiCurrencyTotal : 0;
            this.totalApplyAmount += payment.multiCurrencyTotal;

        }

        let amoutCanApply = this.creditAmount - this.totalApplyAmount - this.totalPayment;
        let creditCanApply = params.obj.multiOpenBalance - this.applyAmount;

        this.amount =  amoutCanApply > creditCanApply ? creditCanApply : amoutCanApply;
        this.maxAmount = this.amount;
        
    }

    maxAmount: number = 0;
    creditOpenBalance: number = 0;

    validate(event: KeyboardEvent) {

        this.amount = this.amount < 0 ? 0 : this.amount >= this.maxAmount ? this.maxAmount : this.amount;

    }

    private reset(form: NgForm) {
        form.reset();
        this.locations = [];
        this.cusotmers = [];
        this.isSubmitted = false;
    }

}

