import { Component, Injector, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PaymentMethodServiceProxy, GetPaymentMethodListInput, PaymentMethodDetailOutput, POSPaymentSummaryByPaymentMethodInput, POSStoreCreditPaymentInput } from '@shared/service-proxies/service-proxies';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppyCreditComponent } from '../apply-credit/apply-credit.component';

@Component({
    selector: 'pos-payment',
    templateUrl: './pos-payment.component.html',
    styleUrls: ['./pos-payment.component.css']
})
export class POSPaymentComponent extends AppComponentBase implements OnInit {

    paymentMethods: PaymentMethodDetailOutput[];
    selectedPaymentMenthod: PaymentMethodDetailOutput;
    paymentModel: POSPaymentSummaryByPaymentMethodInput;
    paymentCreditModel: POSStoreCreditPaymentInput;
    @Input() paymentListCrdit: POSStoreCreditPaymentInput[] = [];
    @Output() paymentListCreditChange: EventEmitter<POSStoreCreditPaymentInput[]> = new EventEmitter<POSStoreCreditPaymentInput[]>();
    @Input() paymentList: POSPaymentSummaryByPaymentMethodInput[] = [];
    @Output() paymentListChange: EventEmitter<POSPaymentSummaryByPaymentMethodInput[]> = new EventEmitter<POSPaymentSummaryByPaymentMethodInput[]>();
    @Input() symbolCurrency: string;
    @Input() invoiceBalance: number;
    @Input() dispayCharge: number;
    @Output() dispayChargeChange: EventEmitter<number> = new EventEmitter<number>();
    @Input() exchangeRate: number;
    @Output() checkOut: EventEmitter<POSPaymentSummaryByPaymentMethodInput> = new EventEmitter<POSPaymentSummaryByPaymentMethodInput>();
    @Output() paymore: EventEmitter<POSPaymentSummaryByPaymentMethodInput> = new EventEmitter<POSPaymentSummaryByPaymentMethodInput>();

    //@Output() displayPaid: EventEmitter<number> = new EventEmitter<number>();

    @Output() discard: EventEmitter<void> = new EventEmitter<void>();
    @Output() owe: EventEmitter<void> = new EventEmitter<void>();
    @Input() disabledOwe: boolean;
    @Input() locationId: number;
    @Input() customerId: string;

    amountPay: string = '0';
    change: number = 0;
    isCharge: boolean = false;
    isCheckOut: boolean;
    isRefund: boolean = false;
    @ViewChild('applyCreditModal') applyCreditModal: AppyCreditComponent;
    constructor(injector: Injector,
        private _paymenthodService: PaymentMethodServiceProxy) {
        super(injector);
    }

    ngOnInit() {

        this.paymentMethods = [];
        this.symbolCurrency = this.appSession.tenant.posCurrency.symbol;

        this.getPaymentMethod();

        this.isCheckOut = false;
    }

    getPaymentMethod() {
        let input = new GetPaymentMethodListInput();
        input.isActive = true;
        input.locationId = this.locationId;
        this._paymenthodService.find(input).subscribe((result) => {
            this.paymentMethods = result.items;
            result.items.map(x => {
                if (x.isDefault) {
                    this.selectedPaymentMenthod = x;
                }
            });
        });
    }

    paymentMethodClick(paymentMethod: PaymentMethodDetailOutput) {
        this.selectedPaymentMenthod = paymentMethod;
        for (let c of this.paymentMethods) {
            if (c.name == paymentMethod.name) {
                c.isDefault = true;
            } else {
                c.isDefault = false;
            }
        }
    }

    ChangeNumberOnText(id?: string) {
        if (id == 'c') {
            this.amountPay = '0';
            this.change = 0;
            this.isCharge = false;
        }
        else if (id == 'back') {
            var clear = this.amountPay.slice(0, this.amountPay.length - 1);
            if (clear.length > 0) {
                this.amountPay = this.formatNumber(clear);
                this.change = +(this.amountPay.split(",").join(""));
            }
            else {
                this.amountPay = "0";
                this.change = 0;
            }
            this.isCharge = this.change + this.dispayCharge >= this.invoiceBalance;
        }
        else if (id == 'dot') {
            if (this.amountPay.indexOf(".") < 0) {
                this.amountPay = this.amountPay + '.';
            }
        }
        else {

            //limit round digits
            let values = this.amountPay.split('.');
            if (values.length > 1 && values[1].length >= this.roundingDigit) {
                return;
            }
            else if (this.invoiceBalance == 0) {
                return;
            }

            this.amountPay = this.amountPay == "0" ? id : this.amountPay + id;
            this.amountPay = this.formatNumber(this.amountPay);
            this.change = Number(this.amountPay.split(",").join(""));

            this.isCharge = this.change + this.dispayCharge >= this.invoiceBalance;
            if (this.isCharge) {
                this.change = this.invoiceBalance - this.dispayCharge;
                this.amountPay = this.formatNumber(this.change.toString());
            }
        }
    }

    formatNumber(value: string) {
        let numbers = value.split(",").join("").split(".");
        return numbers[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (numbers.length > 1 ? "." + numbers[1] : '');
    }

    discardClick() {
        this.change = 0;
        this.amountPay = "0";
        this.dispayCharge = 0;
        this.paymentList = [];
        this.paymentListChange.emit(this.paymentList);

        this.paymentListCrdit = [];
        this.paymentListCreditChange.emit(this.paymentListCrdit);

        this.dispayChargeChange.emit(this.dispayCharge);
        this.discard.emit();
    }

    payMoreClick() {
        this.addPayment();
        this.dispayCharge = this.dispayCharge + this.change;
        this.change = 0;
        this.amountPay = '0';

        this.dispayChargeChange.emit(this.dispayCharge);
        this.paymore.emit(this.paymentModel);
    }

    checkOutClick() {
        if (!this.isCheckOut) this.addPayment();
        this.checkOut.emit(this.paymentModel);
        this.isCheckOut = true;
    }

    addPayment() {
        if (this.change <= 0) {
            return;
        }
        this.paymentModel = new POSPaymentSummaryByPaymentMethodInput();
        this.paymentModel.accountId = this.selectedPaymentMenthod.accountId;
        this.paymentModel.paymentMethodId = this.selectedPaymentMenthod.id;
        this.paymentModel.multiCurrencyTotal = this.change;
        this.paymentModel.total = this.trimRoundValue(this.paymentModel.multiCurrencyTotal * this.exchangeRate);
        this.paymentList.push(this.paymentModel);
        this.paymentListChange.emit(this.paymentList);
        this.paymentListCreditChange.emit(this.paymentListCrdit);
    }

    oweClick() {
        this.owe.emit();
    }
    applyCredit() {
        this.applyCreditModal.show(this.locationId, this.customerId, this.invoiceBalance - this.change, this.exchangeRate, this.paymentListCrdit,this.paymentList);
    }

    updateItem(params: POSStoreCreditPaymentInput) {
        this.paymentCreditModel = params;
        let obj = POSStoreCreditPaymentInput.fromJS({
            storeCreditId: params.storeCreditId,
            accountId: params.accountId,
            total: this.trimRoundValue(params.total),
            multiCurrencyTotal: this.trimRoundValue(params.multiCurrencyTotal),
        });
        this.paymentListCrdit.push(obj);
        this.dispayCharge += params.multiCurrencyTotal;
        if (this.dispayCharge == this.invoiceBalance) {
            this.isCharge = true;
           this.checkOutClick();
        } else {
            this.isCharge = false;

            this.dispayChargeChange.emit(this.dispayCharge);
            this.paymore.emit(this.paymentModel);
        }
    }
}


