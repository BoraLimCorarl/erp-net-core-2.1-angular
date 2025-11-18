import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import { FilterOption } from './../../shared/filter-saction.component';
import { ActivatedRoute } from '@angular/router';
import {
    ChartAccountDetailOutput, CreateReceivePaymentInput, ReceivePaymentServiceProxy, InvoiceSummaryforReceivePayment, CustomerSummaryOutput,
    InvoiceSaleServiceProxy, GetLIstReceivePaymentInput, ReceivePaymentDetail, ReceivePaymentDetailItemOutput, ChartAccountSummaryOutput, GetListInvoiceInput, ReportServiceProxy, UpdateReceivePaymentInput, ReceivePaymentDetailOutput, UpdateReceivePaymentInputReceiveFrom, CustomerSummaryDetailOutput, MultiCurrencyDetailOutput, CurrencyDetailOutput, ReceivePaymentExpenseItem, ListCustomerCreditInput, CustomerCreditServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GetExchangeRateDto, ExChangeServiceProxy, FindExchangeInput, ExchangeLossGainDto
} from '@shared/service-proxies/service-proxies';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { FilterSactionComponent } from './../../shared/filter-saction.component';
import { ReceivePaymentListDetail } from '@app/main/receive-payment/create-receive-payment/create-receive-payment.component';
import { customerCreditCombo, CustomerCreditComboComponent } from '@app/main/shared/customer-credit-combo.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { forkJoin } from 'rxjs';
import { ExpensePayBillModalComponent } from '@app/main/pay-bills/expense-popup/expense-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
@Component({
    selector: 'app-edit-receive-payment',
    templateUrl: './edit-receive-payment.component.html',
    styleUrls: ['./../receive-payment.component.css'],
    animations: [appModuleAnimation()]
})
export class EditReceivePaymentComponent extends AppComponentBase implements OnInit {
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.canViewAccount);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.editExchangeRate);
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('customerCredit') customerCredit: CustomerCreditComboComponent;
    moreSetting: boolean;
    originalTotalPayment: number;
    fifo: boolean;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    chartOfAccountObj: ChartAccountCombo;
    @ViewChild('expensePopupModal') expensePopupModal: ExpensePayBillModalComponent;
    chartOfAccountId: string;
    customerId: string;
    isMultiCustomerSelect: boolean = true;
    customerCreditObj: any;
    accountId: string;
    displayCustomerFilter: boolean = true;
    advanceFilter: boolean;
    disableFromDate: boolean = true;
    countSelected: number = 0;
    disableToDate: boolean = true;
    filter: GetLIstReceivePaymentInput;
    displayDateFilter: boolean = true;
    selectDefaultDateName: string = "asOfToday";
    monthDisplay: string;
    locationId: number;
    itemDetail: ReceivePaymentListDetail[] = [];
    customerCreditItems: ReceivePaymentListDetail[] = [];
    accountObj: ChartAccountDetailOutput;
    status: string = this.l("Draft");
    model: ReceivePaymentDetailOutput;
    modelEdit: UpdateReceivePaymentInput;
    date: Date = new Date();
    classId: string = "";
    clearanceAccountId: string = "";
    isSubmitted: boolean = false;
    saving: boolean = false;
    isCheckAll: boolean = false;
    hide: boolean = false;
    errorList = [];
    loading: boolean = false;
    isValueCredit: boolean;
    totalPayment: number;
    invoiceId: any;
    customerCreditDate: moment.Moment;
    isValidPayDate: Array<any> = [];
    isValidCreditDate: boolean;
    itemCustomerCreditDetailCopy: Array<any> = [];
    multiCurrencyOriginalTotalPayment: number = 0;
    multiTotalPayment: number = 0;
    IsCurrency: boolean = false;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    receivePaymentId: string;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];

    isAutoSequence: boolean = false;
    requireReference: boolean;
    itemDetailCopy: ReceivePaymentListDetail[];
    disableDisplayCombo: boolean;

    innerHeight = 200;
    cols: Array<any>;
    checkBoxWidth = "40px";
    noWidth = "150px";
    countSelectedCustomerCredit: number = 0;
    currencySwitch = this.currency;
    isCheckAllCustomerCredit: boolean;
    validateChangeOfExpense: boolean;
    validateMultiPayment: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;

    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");
    exchangeRates: GetExchangeRateDto[] = [];

    constructor(
        injector: Injector,
        private _receivePaymentSevice: ReceivePaymentServiceProxy,
        private _invoiceService: InvoiceSaleServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private modalService: BsModalService,
        private _lockService: LockServiceProxy,
        private _customerCreditService: CustomerCreditServiceProxy
    ) {
        super(injector);
        this.receivePaymentId = this._route.snapshot.params['id'];
        this.titleService.setTitle(this.l("EditReceivePayment") + this.corarlApp);
    }

    ngOnInit() {
        this.initVariable();
        this.getDetail();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [8, 13];
        this.getLockTransaction();

        if (this.model.useExchangeRate) this.getExchanges();
    }
    get displayExchangeRate(): string {

        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        //Use Payment/CashTransaction Exchange
        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.ask : this.model.exchangeRate.bid}`;
    }

    displayInvoiceExchangeRate(bill: ReceivePaymentListDetail) {

        if (!bill.exchangeRate || !bill.multiCurrencyId || +this.multiCurrencyId == bill.multiCurrencyId) return "";

        //Use Credit/Transaction Exchange
        return `${bill.exchangeRate.fromCurrencyCode}/${bill.exchangeRate.toCurrencyCode} = ${bill.exchangeRate.isInves ? "1/" + bill.exchangeRate.bid : bill.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.multiCurrencyId && +this.multiCurrencyId != this.model.currencyId;
    }

    getExchanges() {
        this.loading = true;

        let input = new FindExchangeInput();
        input.date = moment(this.date);

        this._exchangeService.find(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.exchangeRates = result.items;

                this.applyExchange();
            });
    }

    applyExchange() {
        this.applyPaymentExchange();
        this.applyBillExchanges();
        this.calculateSubtotalCustomerCredit();
        this.calculateSubtotal();
        this.calculateChange();
    }

    applyPaymentExchange() {

        this.model.exchangeRate = undefined;

        if (this.showExchangeRate && this.exchangeRates && this.exchangeRates.length) {
            let find = this.exchangeRates.find(f =>
                (f.fromCurrencyId == +this.multiCurrencyId && f.toCurrencyId == this.model.currencyId) ||
                (f.fromCurrencyId == this.model.currencyId && f.toCurrencyId == +this.multiCurrencyId));
            if (find) {
                this.model.exchangeRate = new GetExchangeRateDto(find);
                this.model.exchangeRate.isInves = find.fromCurrencyId == this.model.currencyId;
            }
        }

        this.calculateTotalPaymentWithExchange();
    }

    calculateTotalPaymentWithExchange() {
        let rate = 1;
        if (this.model.exchangeRate) {
            rate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.ask : this.model.exchangeRate.bid;
        }

        this.model.totalPayment = this.trimRoundValue(this.model.multiCurrencyTotalPayment * rate);
    }

    applyBillExchanges() {

        if (!this.model.useExchangeRate || !this.exchangeRates || !this.exchangeRates.length) return;

        for (let bill of this.itemDetail) {
            let find = this.exchangeRates.find(f =>
                (f.fromCurrencyId == +this.multiCurrencyId && f.toCurrencyId == bill.multiCurrencyId) ||
                (f.fromCurrencyId == bill.multiCurrencyId && f.toCurrencyId == +this.multiCurrencyId));
            if (find) {
                bill.exchangeRate = new GetExchangeRateDto(find);
                bill.exchangeRate.isInves = find.fromCurrencyId != bill.multiCurrencyId;
            }
            else {
                bill.exchangeRate = undefined;
            }

            this.calculateLinePaymentWithExchange(bill);
        }

        for (let bill of this.customerCreditItems) {
            let find = this.exchangeRates.find(f =>
                (f.fromCurrencyId == +this.multiCurrencyId && f.toCurrencyId == bill.multiCurrencyId) ||
                (f.fromCurrencyId == bill.multiCurrencyId && f.toCurrencyId == +this.multiCurrencyId));
            if (find) {
                bill.exchangeRate = new GetExchangeRateDto(find);
                bill.exchangeRate.isInves = find.fromCurrencyId != bill.multiCurrencyId;
            }
            else {
                bill.exchangeRate = undefined;
            }

            this.calculateLinePaymentWithExchange(bill);
        }
    }

    validateExchangeRate(): boolean {

        if (!this.model.useExchangeRate) return false;

        if (this.showExchangeRate && (!this.model.exchangeRate || !this.model.exchangeRate.id)) {
            this.message.error(this.l("IsRequired", this.l("ExchangeRate")));
            return true;
        }

        if (this.customerCreditItems && this.customerCreditItems.length) {
            let find = this.customerCreditItems.find(f => f.isCheck && f.multiCurrencyId != +this.multiCurrencyId && !f.exchangeRate);
            if (find) {
                this.message.error(this.l("IsRequired", this.l("ExchangeRate")));
                return true;
            }
        }

        if (this.itemDetail && this.itemDetail.length) {
            let find = this.itemDetail.find(f => f.isCheck && f.multiCurrencyId != +this.multiCurrencyId && !f.exchangeRate);
            if (find) {
                this.message.error(this.l("IsRequired", this.l("ExchangeRate")));
                return true;
            }
        }

        if (this.model.exchangeLossGain && !this.model.exchangeLossGain.accountId) {
            this.message.error(this.l("IsRequired", this.l("ExchangeLossGainAccount")));
            return true;
        }

        return false;
    }

    calculateLossGain() {

        let lossGain = this.trimRoundValue(this.model.totalLossGainInvoice - this.model.totalLossGainCustomerCredit);

        if (lossGain != 0) {

            if (!this.model.exchangeLossGain) {
                this.model.exchangeLossGain = new ExchangeLossGainDto();
                this.model.exchangeLossGain.accountId = this.appSession.tenant.exchangeLossAndGainId;
                this.model.exchangeLossGain.amount = lossGain;
            }
            else {
                this.model.exchangeLossGain.amount = lossGain;
            }
        }
        else if (this.model.exchangeLossGain) {
            this.model.exchangeLossGain = undefined;
        }
    }

    calculateChange() {

        this.model.change = this.trimRoundValue(this.model.totalPaymentInvoice - this.model.totalPaymentCustomerCredit - this.model.totalPayment);

        if (this.model.useExchangeRate) {

            this.model.multiCurrencyChange = this.trimRoundValue(this.model.multiCurrencyTotalPaymentInvoice - this.model.multiCurrencyTotalPaymentCustomerCredit - this.model.multiCurrencyTotalPayment);

            //Loss Gain for Change
            if (!this.model.receivePaymentExpenseItems) this.model.receivePaymentExpenseItems = [];
            let lossGain = this.model.receivePaymentExpenseItems.find(f => f.description == this.exchangeLossGainKey);

            if (this.model.multiCurrencyChange == 0 && this.model.change != 0) {

                if (!lossGain) {
                    lossGain = new ReceivePaymentExpenseItem();
                    lossGain.description = this.exchangeLossGainKey;
                    lossGain.accountId = this.appSession.tenant.exchangeLossAndGainId;
                    lossGain.account = this.appSession.tenant.exchangeLossAndGain;
                    lossGain.amount = this.model.change;
                    lossGain.multiCurrencyAmount = 0;
                    this.model.receivePaymentExpenseItems.push(lossGain);
                }
                else {
                    lossGain.amount = this.model.change;
                    lossGain.multiCurrencyAmount = 0;
                }
            }
            else if (lossGain) {
                let totalMultiCurrencyChange = this.trimRoundValue(this.model.receivePaymentExpenseItems.reduce(function (a, b) { return a + b.multiCurrencyAmount; }, 0));

                if (this.model.multiCurrencyChange != totalMultiCurrencyChange) {
                    this.model.receivePaymentExpenseItems = this.model.receivePaymentExpenseItems.filter(f => f.description != this.exchangeLossGainKey);
                }
            }

            //Loss Gain for Bill
            this.calculateLossGain();
        }
       
    }

    calculateLinePaymentWithExchange(rowData: ReceivePaymentListDetail) {

        let rate = 1;

        if (rowData.exchangeRate) {
            //Use Payment/CashTransaction Exchange
            rate = rowData.exchangeRate.isInves ? 1 / rowData.exchangeRate.bid : rowData.exchangeRate.ask;
        }

        rowData.cashInPaymentCurrency = this.trimRoundValue(rowData.multiCurrencyCash * rate);
        rowData.creditInPaymentCurrency = this.trimRoundValue(rowData.multiCurrencyCredit * rate);
        rowData.expenseInPaymentCurrency = this.trimRoundValue(rowData.multiCurrencyExpense * rate);

        rowData.openBalanceInPaymentCurrency = +this.multiCurrencyId == this.model.currencyId ? rowData.openBalance : this.trimRoundValue(rowData.multiCurrencyOpenBalance * rate);
        rowData.paymentInPaymentCurrency = this.trimRoundValue(rowData.multiCurrencyPayment * rate);
        rowData.totalAmountInPaymentCurrency = this.trimRoundValue(rowData.openBalanceInPaymentCurrency - rowData.paymentInPaymentCurrency);

        let comRate = 1;
        if (this.model.exchangeRate) {
            //Use Credit/Transaction Exchange
            comRate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.ask : this.model.exchangeRate.bid;
        }

        rowData.cash = this.trimRoundValue(rowData.cashInPaymentCurrency * comRate);
        rowData.credit = this.trimRoundValue(rowData.creditInPaymentCurrency * comRate);
        rowData.expense = this.trimRoundValue(rowData.expenseInPaymentCurrency * comRate);

        rowData.payment = this.trimRoundValue(rowData.paymentInPaymentCurrency * comRate);
    }

    /** Functionality for update each payment from check FIFO with Total of payment **/
    applyFIFO() {

        if (!this.model.fiFo == true || this.model.receiveFrom != 1) return;

        this.model.useExchangeRate ? this.applyFIFOWithExchange() : this.applyFIFONoExchange();
    }

    applyFIFONoExchange() {

        if (!this.model.fiFo == true || this.model.receiveFrom != 1) return;

        let tempTotal = 0;
        let remain = 0;
        let i = 0;

        this.model.totalOpenBalance = 0;
        this.model.totalPaymentInvoice = 0;
        this.model.totalPaymentDue = 0;
        this.model.multiCurrencyTotalOpenBalance = 0;
        this.model.multiCurrencyTotalPaymentInvoice = 0;
        this.model.multiCurrencyTotalPaymentDue = 0;

        this.model.totalCashInvoice = 0;
        this.model.totalCreditInvoice = 0;
        this.model.totalExpenseInvoice = 0;
        this.model.multiCurrencyTotalCashInvoice = 0;
        this.model.multiCurrencyTotalCreditInvoice = 0;
        this.model.multiCurrencyTotalExpenseInvoice = 0;

        this.countSelected = 0;

        let totalPayment = this.trimRoundValue(this.model.totalPayment + this.model.totalPaymentCustomerCredit);
        for (let p of this.itemDetail) {
            if (i > 0 && tempTotal == 0) {//check second index and with temp total equal to zero than every payment must be zero
                p.payment = 0;
                p.multiCurrencyPayment = 0;
                p.isCheck = false;
                p.amount = p.openBalance;
                p.multiCurrencyAmount = p.multiCurrencyOpenBalance;
            } else {
                let balance = p.openBalance;
                p.isCheck = true;
                remain = this.trimRoundValue((tempTotal > 0 ? tempTotal : totalPayment) - balance);// get remain after calculate
                if (remain >= 0) {//if remain bigger than zero assign payment equal balance
                    p.payment = balance;
                    p.multiCurrencyPayment = p.multiCurrencyOpenBalance;
                    tempTotal = remain;
                }
                else {//else after remain is minus so 
                    p.payment = i == 0 ? totalPayment : tempTotal;
                    p.amount = this.trimRoundValue(p.openBalance - p.payment);

                    if (p.multiCurrencyCode == this.currency) {
                        p.multiCurrencyPayment = i == 0 ? totalPayment : tempTotal;
                    } else {
                        p.multiCurrencyPayment = 0;
                    }
                    p.multiCurrencyAmount = this.trimRoundValue(p.multiCurrencyOpenBalance - p.multiCurrencyPayment);

                    tempTotal = 0;//reassign to zero for assign the next list payment
                }

                this.countSelected++;
            }

            if (p.isCheck) {

                if (this.isCreditPayment) {
                    p.cash = 0;
                    p.multiCurrencyCash = 0;
                    p.cashInPaymentCurrency = 0;
                    p.credit = p.payment;
                    p.multiCurrencyCredit = p.multiCurrencyPayment;
                    p.creditInPaymentCurrency = p.paymentInPaymentCurrency;
                }
                else {
                    p.cash = p.payment;
                    p.multiCurrencyCash = p.multiCurrencyPayment;
                    p.cashInPaymentCurrency = p.paymentInPaymentCurrency;
                    p.credit = 0;
                    p.multiCurrencyCredit = 0;
                    p.creditInPaymentCurrency = 0;
                }

                p.expense = 0;
                p.multiCurrencyExpense = 0;
                p.expenseInPaymentCurrency = 0;

                this.model.totalCashInvoice = this.trimRoundValue(this.model.totalCashInvoice + p.cash);
                this.model.totalCreditInvoice = this.trimRoundValue(this.model.totalCreditInvoice + p.credit);
                this.model.totalExpenseInvoice = this.trimRoundValue(this.model.totalExpenseInvoice + p.expense);
                this.model.multiCurrencyTotalCashInvoice = this.trimRoundValue(this.model.multiCurrencyTotalCashInvoice + p.cashInPaymentCurrency);
                this.model.multiCurrencyTotalCreditInvoice = this.trimRoundValue(this.model.multiCurrencyTotalCreditInvoice + p.creditInPaymentCurrency);
                this.model.multiCurrencyTotalExpenseInvoice = this.trimRoundValue(this.model.multiCurrencyTotalExpenseInvoice + p.expenseInPaymentCurrency);

                this.model.totalOpenBalance = this.trimRoundValue(this.model.totalOpenBalance + p.openBalance);
                this.model.totalPaymentInvoice = this.trimRoundValue(this.model.totalPaymentInvoice + p.payment);
            }
            else {
                p.payment = 0;
                p.multiCurrencyPayment = 0;
                p.paymentInPaymentCurrency = 0;
                p.cash = 0;
                p.multiCurrencyCash = 0;
                p.cashInPaymentCurrency = 0;
                p.credit = 0;
                p.multiCurrencyCredit = 0;
                p.creditInPaymentCurrency = 0;
                p.expense = 0;
                p.multiCurrencyExpense = 0;
                p.expenseInPaymentCurrency = 0;

                p.amount = p.openBalance;
                p.multiCurrencyAmount = p.multiCurrencyOpenBalance;
                p.totalAmountInPaymentCurrency = p.openBalanceInPaymentCurrency;
            }

            i++;
        }

        this.model.totalPaymentDue = this.trimRoundValue(this.model.totalOpenBalance - this.model.totalPaymentInvoice);
    }


    applyFIFOWithExchange() {

        if (!this.model.fiFo == true || this.model.receiveFrom != 1) return;

        let tempTotal = 0;
        let remain = 0;
        let i = 0;

        this.model.totalOpenBalance = 0;
        this.model.totalPaymentInvoice = 0;
        this.model.totalPaymentDue = 0;
        this.model.multiCurrencyTotalOpenBalance = 0;
        this.model.multiCurrencyTotalPaymentInvoice = 0;
        this.model.multiCurrencyTotalPaymentDue = 0;
        this.model.totalLossGainInvoice = 0;

        this.model.totalCashInvoice = 0;
        this.model.totalCreditInvoice = 0;
        this.model.totalExpenseInvoice = 0;
        this.model.multiCurrencyTotalCashInvoice = 0;
        this.model.multiCurrencyTotalCreditInvoice = 0;
        this.model.multiCurrencyTotalExpenseInvoice = 0;

        this.countSelected++;

        let totalPayment = this.trimRoundValue(this.model.multiCurrencyTotalPayment + this.model.multiCurrencyTotalPaymentCustomerCredit);

        for (let p of this.itemDetail) {
            if (i > 0 && tempTotal == 0) {//check second index and with temp total equal to zero than every payment must be zero
                p.payment = 0;
                p.multiCurrencyPayment = 0;
                p.isCheck = false;
                p.amount = p.openBalance;
                p.multiCurrencyAmount = p.multiCurrencyOpenBalance;
                p.paymentInPaymentCurrency = 0;
                p.totalAmountInPaymentCurrency = p.openBalanceInPaymentCurrency;
            } else {
                let balance = p.openBalanceInPaymentCurrency;
                p.isCheck = true;
                remain = this.trimRoundValue((tempTotal > 0 ? tempTotal : totalPayment) - balance);// get remain after calculate
                if (remain >= 0) {//if remain bigger than zero assign payment equal balance
                    p.multiCurrencyPayment = p.multiCurrencyOpenBalance;
                    p.paymentInPaymentCurrency = balance;

                    tempTotal = remain;
                }
                else {//else after remain is minus so

                    //Payment in Payment Currency
                    p.paymentInPaymentCurrency = i == 0 ? totalPayment : tempTotal;

                    //Payment in Bill Currency
                    let rate = 1;
                    if (p.exchangeRate) rate = p.exchangeRate.isInves ? p.exchangeRate.bid : 1 / p.exchangeRate.ask;
                    let multiCurrencyPayment = this.trimRoundValue(p.paymentInPaymentCurrency * rate);
                    p.multiCurrencyPayment = multiCurrencyPayment < p.multiCurrencyOpenBalance ? multiCurrencyPayment : p.multiCurrencyOpenBalance;

                    tempTotal = 0;//reassign to zero for assign the next list payment
                }

                //Payment in company currency
                let comRate = 1;
                if (this.model.exchangeRate) comRate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.ask : this.model.exchangeRate.bid;
                p.payment = this.trimRoundValue(p.paymentInPaymentCurrency * comRate);

                p.multiCurrencyAmount = this.trimRoundValue(p.multiCurrencyOpenBalance - p.multiCurrencyPayment);
                p.totalAmountInPaymentCurrency = this.trimRoundValue(p.openBalanceInPaymentCurrency - p.paymentInPaymentCurrency);
                p.amount = this.trimRoundValue(p.openBalance - p.payment);

                this.countSelected++;
            }

            //calculate loss gain
            if (p.isCheck && (p.multiCurrencyAmount <= 0 || p.amount < 0)) {
                //p.payment = this.trimRoundValue(p.payment + p.amount);
                p.lossGain = p.amount;
                //p.amount = 0;
            }
            else {
                p.lossGain = 0;
            }

            if (p.isCheck) {

                if (this.isCreditPayment) {
                    p.cash = 0;
                    p.multiCurrencyCash = 0;
                    p.cashInPaymentCurrency = 0;
                    p.credit = p.payment;
                    p.multiCurrencyCredit = p.multiCurrencyPayment;
                    p.creditInPaymentCurrency = p.paymentInPaymentCurrency;
                }
                else {
                    p.cash = p.payment;
                    p.multiCurrencyCash = p.multiCurrencyPayment;
                    p.cashInPaymentCurrency = p.paymentInPaymentCurrency;
                    p.credit = 0;
                    p.multiCurrencyCredit = 0;
                    p.creditInPaymentCurrency = 0;
                }

                p.expense = 0;
                p.multiCurrencyExpense = 0;
                p.expenseInPaymentCurrency = 0;

                this.model.totalCashInvoice = this.trimRoundValue(this.model.totalCashInvoice + p.cash);
                this.model.totalCreditInvoice = this.trimRoundValue(this.model.totalCreditInvoice + p.credit);
                this.model.totalExpenseInvoice = this.trimRoundValue(this.model.totalExpenseInvoice + p.expense);
                this.model.multiCurrencyTotalCashInvoice = this.trimRoundValue(this.model.multiCurrencyTotalCashInvoice + p.cashInPaymentCurrency);
                this.model.multiCurrencyTotalCreditInvoice = this.trimRoundValue(this.model.multiCurrencyTotalCreditInvoice + p.creditInPaymentCurrency);
                this.model.multiCurrencyTotalExpenseInvoice = this.trimRoundValue(this.model.multiCurrencyTotalExpenseInvoice + p.expenseInPaymentCurrency);

                this.model.multiCurrencyTotalOpenBalance = this.trimRoundValue(this.model.multiCurrencyTotalPaymentInvoice + p.openBalanceInPaymentCurrency);
                this.model.multiCurrencyTotalPaymentInvoice = this.trimRoundValue(this.model.multiCurrencyTotalPaymentInvoice + p.paymentInPaymentCurrency);

                this.model.totalOpenBalance = this.trimRoundValue(this.model.totalOpenBalance + p.openBalance);
                this.model.totalPaymentInvoice = this.trimRoundValue(this.model.totalPaymentInvoice + p.payment);

                this.model.totalLossGainInvoice = this.trimRoundValue(this.model.totalLossGainInvoice + p.lossGain);
            }
            else {
                p.payment = 0;
                p.multiCurrencyPayment = 0;
                p.paymentInPaymentCurrency = 0;
                p.cash = 0;
                p.multiCurrencyCash = 0;
                p.cashInPaymentCurrency = 0;
                p.credit = 0;
                p.multiCurrencyCredit = 0;
                p.creditInPaymentCurrency = 0;
                p.expense = 0;
                p.multiCurrencyExpense = 0;
                p.expenseInPaymentCurrency = 0;

                p.amount = p.openBalance;
                p.multiCurrencyAmount = p.multiCurrencyOpenBalance;
                p.totalAmountInPaymentCurrency = p.openBalanceInPaymentCurrency;
            }

            i++;
        }

        this.model.multiCurrencyTotalPaymentDue = this.trimRoundValue(this.model.multiCurrencyTotalOpenBalance - this.model.multiCurrencyTotalPaymentInvoice);
        this.model.totalPaymentDue = this.trimRoundValue(this.model.totalOpenBalance - this.model.totalPaymentInvoice);
    }

    onFIFOChange() {
        this.applyFIFO();
        this.calculateChange();
    }

    clearCashCreditPayment() {
        for (var b of this.customerCreditItems) {
            if (!this.isRefund) {
                b.cash = 0;
                b.expense = 0;
                b.multiCurrencyCash = 0;
                b.multiCurrencyExpense = 0;
                b.cashInPaymentCurrency = 0;
                b.expenseInPaymentCurrency = 0;
            }
        }
    }

    autoFillPaymentOnCheck(i: ReceivePaymentListDetail) {
        if (i.isCheck) {
            i.multiCurrencyPayment = i.multiCurrencyOpenBalance;
            i.payment = i.openBalance;

            if (this.isCreditPayment) {
                i.multiCurrencyCredit = i.multiCurrencyOpenBalance;
                i.credit = i.openBalance;
                i.multiCurrencyCash = 0;
                i.cash = 0;
            }
            else {
                i.multiCurrencyCash = i.multiCurrencyOpenBalance;
                i.cash = i.openBalance;
                i.multiCurrencyCredit = 0;
                i.credit = 0;
            }

            i.expense = 0;
            i.multiCurrencyExpense = 0;
        }
        else {
            i.multiCurrencyPayment = 0;
            i.payment = 0;

            i.multiCurrencyCash = 0;
            i.multiCurrencyCredit = 0;
            i.multiCurrencyExpense = 0;

            i.cash = i.openBalance;
            i.credit = 0;
            i.expense = 0;
        }
    }

    onCheckAll(): void {
        for (let i of this.itemDetail) {
            if (this.isCheckAll) {
                i.isCheck = true;
            } else {
                i.isCheck = false;
            }

            this.autoFillPaymentOnCheck(i);
        }

        if (this.isSplitCashCreditPayment) {
            this.clearCashCreditPayment();
            this.calculateSubtotalCustomerCredit();
        }

        this.calculateSubtotal();
        this.calculateChange();
    }

    onCheckAllCustomerCredit() {
        for (let i of this.customerCreditItems) {
            if (this.isCheckAllCustomerCredit) {
                i.isCheck = true;
            } else {
                i.isCheck = false;
            }

            this.autoFillPaymentOnCheck(i);
        }
        this.calculateSubtotalCustomerCredit();
        this.calculateChange();
    }

    onCheckInvoiceChange(params: ReceivePaymentListDetail) {

        this.autoFillPaymentOnCheck(params);

        if (this.isSplitCashCreditPayment) {
            this.clearCashCreditPayment();
            this.calculateSubtotalCustomerCredit();
        }

        this.calculateSubtotal();
        this.calculateChange();
    }

    onCheckCustomerCreditChange(params: ReceivePaymentListDetail) {

        this.autoFillPaymentOnCheck(params);

        this.calculateSubtotalCustomerCredit();
        this.calculateChange();
    }

    calculateSubtotal(): void {
        this.model.totalOpenBalance = 0;
        this.model.totalPaymentInvoice = 0;
        this.model.totalPaymentDue = 0;

        this.model.multiCurrencyTotalOpenBalance = 0;
        this.model.multiCurrencyTotalPaymentInvoice = 0;
        this.model.multiCurrencyTotalPaymentDue = 0;
        this.model.totalLossGainInvoice = 0;

        this.model.totalCashInvoice = 0;
        this.model.totalCreditInvoice = 0;
        this.model.totalExpenseInvoice = 0;

        this.model.multiCurrencyTotalCashInvoice = 0;
        this.model.multiCurrencyTotalCreditInvoice = 0;
        this.model.multiCurrencyTotalExpenseInvoice = 0;

        this.countSelected = 0;

        for (let i of this.itemDetail) {
            if (i.isCheck == true) {

                //i.multiCurrencyPayment = (i.multiCurrencyPayment && i.multiCurrencyPayment > 0) == true || this.model.fiFo ? i.multiCurrencyPayment : i.multiCurrencyOpenBalance;
                i.multiCurrencyAmount = this.trimRoundValue(i.multiCurrencyOpenBalance - i.multiCurrencyPayment);

                if (this.model.useExchangeRate) this.calculateLinePaymentWithExchange(i);

                //i.payment = (i.payment != null && i.payment > 0) == true || this.model.fiFo ? i.payment : i.openBalance;//if fifo take payment by calculate auto from function
                i.amount = this.trimRoundValue(i.openBalance - i.payment);

                //calculate loss gain
                if (this.model.useExchangeRate && (i.multiCurrencyAmount <= 0 || i.amount < 0)) {
                    //i.payment = this.trimRoundValue(i.payment + i.amount);
                    i.lossGain = i.amount;
                    //i.amount = 0;
                }
                else {
                    i.lossGain = 0;
                }

                this.model.totalPaymentDue = this.trimRoundValue(this.model.totalPaymentDue + i.amount);
                this.model.totalPaymentInvoice = this.trimRoundValue(this.model.totalPaymentInvoice + i.payment);
                this.model.totalOpenBalance = this.trimRoundValue(this.model.totalOpenBalance + i.openBalance);
                this.countSelected += 1;

                this.model.totalCashInvoice = this.trimRoundValue(this.model.totalCashInvoice + i.cash);
                this.model.totalCreditInvoice = this.trimRoundValue(this.model.totalCreditInvoice + i.credit);
                this.model.totalExpenseInvoice = this.trimRoundValue(this.model.totalExpenseInvoice + i.expense);

                if (this.model.useExchangeRate) {

                    this.model.multiCurrencyTotalCashInvoice = this.trimRoundValue(this.model.multiCurrencyTotalCashInvoice + i.cashInPaymentCurrency);
                    this.model.multiCurrencyTotalCreditInvoice = this.trimRoundValue(this.model.multiCurrencyTotalCreditInvoice + i.creditInPaymentCurrency);
                    this.model.multiCurrencyTotalExpenseInvoice = this.trimRoundValue(this.model.multiCurrencyTotalExpenseInvoice + i.expenseInPaymentCurrency);

                    this.model.multiCurrencyTotalOpenBalance = this.trimRoundValue(this.model.multiCurrencyTotalOpenBalance + i.openBalanceInPaymentCurrency);
                    this.model.multiCurrencyTotalPaymentInvoice = this.trimRoundValue(this.model.multiCurrencyTotalPaymentInvoice + i.paymentInPaymentCurrency);
                    this.model.multiCurrencyTotalPaymentDue = this.trimRoundValue(this.model.multiCurrencyTotalPaymentDue + i.totalAmountInPaymentCurrency);
                    this.model.totalLossGainInvoice = this.trimRoundValue(this.model.totalLossGainInvoice + i.lossGain);
                }
            }
            else {
                i.payment = 0;
                i.multiCurrencyPayment = 0;
                i.amount = i.openBalance;
                i.multiCurrencyAmount = i.multiCurrencyOpenBalance;
                i.paymentInPaymentCurrency = 0;
                i.totalAmountInPaymentCurrency = i.openBalanceInPaymentCurrency;

                i.cash = 0;
                i.credit = 0;
                i.expense = 0;
                i.multiCurrencyCash = 0;
                i.multiCurrencyCredit = 0;
                i.multiCurrencyExpense = 0;
                i.cashInPaymentCurrency = 0;
                i.creditInPaymentCurrency = 0;
                i.expenseInPaymentCurrency = 0;

                i.lossGain = 0;
            }
        }

    }

    calculateSubtotalCustomerCredit(): void {
        this.model.totalOpenBalanceCustomerCredit = 0;
        this.model.totalPaymentCustomerCredit = 0;
        this.model.totalPaymentDueCustomerCredit = 0;

        this.model.multiCurrencyTotalOpenBalanceCustomerCredit = 0;
        this.model.multiCurrencyTotalPaymentCustomerCredit = 0;
        this.model.multiCurrencyTotalPaymentDueCustomerCredit = 0;
        this.model.totalLossGainCustomerCredit = 0;

        this.model.totalCashCustomerCredit = 0;
        this.model.totalCreditCustomerCredit = 0;
        this.model.totalExpenseCustomerCredit = 0;

        this.model.multiCurrencyTotalCashCustomerCredit = 0;
        this.model.multiCurrencyTotalCreditCustomerCredit = 0;
        this.model.multiCurrencyTotalExpenseCustomerCredit = 0;

        this.countSelectedCustomerCredit = 0;

        for (let i of this.customerCreditItems) {
            if (i.isCheck == true) {

                //i.multiCurrencyPayment = (i.multiCurrencyPayment && i.multiCurrencyPayment > 0) == true || this.model.fiFo ? i.multiCurrencyPayment : i.multiCurrencyOpenBalance;
                i.multiCurrencyAmount = this.trimRoundValue(i.multiCurrencyOpenBalance - i.multiCurrencyPayment);

                if (this.model.useExchangeRate) this.calculateLinePaymentWithExchange(i);

                //i.payment = (i.payment != null && i.payment > 0) == true || this.model.fiFo ? i.payment : i.openBalance;//if fifo take payment by calculate auto from function
                i.amount = this.trimRoundValue(i.openBalance - i.payment);

                //calculate loss gain
                if (this.model.useExchangeRate && (i.multiCurrencyAmount <= 0 || i.amount < 0)) {
                    //i.payment = this.trimRoundValue(i.payment + i.amount);
                    i.lossGain = i.amount;
                    //i.amount = 0;
                }
                else {
                    i.lossGain = 0;
                }

                this.model.totalPaymentDueCustomerCredit = this.trimRoundValue(this.model.totalPaymentDueCustomerCredit + i.amount);
                this.model.totalPaymentCustomerCredit = this.trimRoundValue(this.model.totalPaymentCustomerCredit + i.payment);
                this.model.totalOpenBalanceCustomerCredit = this.trimRoundValue(this.model.totalOpenBalanceCustomerCredit + i.openBalance);

                this.countSelectedCustomerCredit += 1;

                this.model.totalCashCustomerCredit = this.trimRoundValue(this.model.totalCashCustomerCredit + i.cash);
                this.model.totalCreditCustomerCredit = this.trimRoundValue(this.model.totalCreditCustomerCredit + i.credit);
                this.model.totalExpenseCustomerCredit = this.trimRoundValue(this.model.totalExpenseCustomerCredit + i.expense);

                if (this.model.useExchangeRate) {

                    this.model.multiCurrencyTotalCashCustomerCredit = this.trimRoundValue(this.model.multiCurrencyTotalCashCustomerCredit + i.cashInPaymentCurrency);
                    this.model.multiCurrencyTotalCreditCustomerCredit = this.trimRoundValue(this.model.multiCurrencyTotalCreditCustomerCredit + i.creditInPaymentCurrency);
                    this.model.multiCurrencyTotalExpenseCustomerCredit = this.trimRoundValue(this.model.multiCurrencyTotalExpenseCustomerCredit + i.expenseInPaymentCurrency);

                    this.model.multiCurrencyTotalOpenBalanceCustomerCredit = this.trimRoundValue(this.model.multiCurrencyTotalOpenBalanceCustomerCredit + i.openBalanceInPaymentCurrency);
                    this.model.multiCurrencyTotalPaymentCustomerCredit = this.trimRoundValue(this.model.multiCurrencyTotalPaymentCustomerCredit + i.paymentInPaymentCurrency);
                    this.model.multiCurrencyTotalPaymentDueCustomerCredit = this.trimRoundValue(this.model.multiCurrencyTotalPaymentDueCustomerCredit + i.totalAmountInPaymentCurrency);
                    this.model.totalLossGainCustomerCredit = this.trimRoundValue(this.model.totalLossGainCustomerCredit + i.lossGain);
                }

            } else {
                i.payment = 0;
                i.amount = i.openBalance;
                i.multiCurrencyPayment = 0;
                i.multiCurrencyAmount = i.multiCurrencyOpenBalance;
                i.paymentInPaymentCurrency = 0;
                i.totalAmountInPaymentCurrency = i.openBalanceInPaymentCurrency;

                i.cash = 0;
                i.credit = 0;
                i.expense = 0;
                i.multiCurrencyCash = 0;
                i.multiCurrencyCredit = 0;
                i.multiCurrencyExpense = 0;
                i.cashInPaymentCurrency = 0;
                i.creditInPaymentCurrency = 0;
                i.expenseInPaymentCurrency = 0;

                i.lossGain = 0;
            }
        }

        this.applyFIFO();
    }

    onInvoicePaymentChange(rowData: ReceivePaymentListDetail) {
        this.checkPaymentValue(rowData);
    }

    checkPaymentValue(item) {
        setTimeout(() => {
            if (item.payment > item.openBalance) {
                item.payment = item.openBalance;
            }
            for (let i of this.itemDetail) {
                if (this.appSession.tenant.currency.code == i.multiCurrencyCode) {

                    i.multiCurrencyPayment = i.payment;
                }
            }

            this.calculateSubtotal();
            this.calculateChange();
        }, 1);
    }

    onInvoicePaymentCashChange(item: ReceivePaymentListDetail) {
        setTimeout(() => {
            let openBalance = this.trimRoundValue(item.openBalance - item.credit - item.expense);

            if (item.cash > openBalance) {
                item.cash = openBalance;
            }

            item.payment = this.trimRoundValue(item.cash + item.credit + item.expense);

            this.setMultiCurrencyPaymentForInvoice(item);

            this.calculateSubtotal();
            this.calculateChange();
        }, 1);
    }

    onInvoiceMultiPaymentCashChange(item: ReceivePaymentListDetail) {
        setTimeout(() => {
            let multiCurrencyOpenBalance = this.trimRoundValue(item.multiCurrencyOpenBalance - item.multiCurrencyCredit - item.multiCurrencyExpense);

            if (item.multiCurrencyCash > multiCurrencyOpenBalance) {
                item.multiCurrencyCash = multiCurrencyOpenBalance;
            }

            item.multiCurrencyPayment = this.trimRoundValue(item.multiCurrencyCash + item.multiCurrencyCredit + item.multiCurrencyExpense);

            this.calculateSubtotal();
            this.calculateChange();
        }, 1);
    }

    onInvoicePaymentCreditChange(item: ReceivePaymentListDetail) {
        setTimeout(() => {
            let openBalance = this.trimRoundValue(item.openBalance - item.cash - item.expense);

            if (item.credit > openBalance) {
                item.credit = openBalance;
            }

            item.payment = this.trimRoundValue(item.cash + item.credit + item.expense);

            this.setMultiCurrencyPaymentForInvoice(item);

            this.calculateSubtotal();
            this.calculateChange();
        }, 1);
    }

    onInvoiceMultiPaymentCreditChange(item: ReceivePaymentListDetail) {
        setTimeout(() => {
            let multiCurrencyOpenBalance = this.trimRoundValue(item.multiCurrencyOpenBalance - item.multiCurrencyCash - item.multiCurrencyExpense);

            if (item.multiCurrencyCredit > multiCurrencyOpenBalance) {
                item.multiCurrencyCredit = multiCurrencyOpenBalance;
            }

            item.multiCurrencyPayment = this.trimRoundValue(item.multiCurrencyCash + item.multiCurrencyCredit + item.multiCurrencyExpense);

            this.calculateSubtotal();
            this.calculateChange();
        }, 1);
    }

    onInvoicePaymentExpenseChange(item: ReceivePaymentListDetail) {
        setTimeout(() => {
            let openBalance = this.trimRoundValue(item.openBalance - item.cash - item.credit);

            if (item.expense > openBalance) {
                item.expense = openBalance;
            }

            item.payment = this.trimRoundValue(item.cash + item.credit + item.expense);

            this.setMultiCurrencyPaymentForInvoice(item);

            this.calculateSubtotal();
            this.calculateChange();
        }, 1);
    }

    onInvoiceMultiPaymentExpenseChange(item: ReceivePaymentListDetail) {
        setTimeout(() => {
            let multiCurrencyOpenBalance = this.trimRoundValue(item.multiCurrencyOpenBalance - item.multiCurrencyCash - item.multiCurrencyCredit);

            if (item.multiCurrencyExpense > multiCurrencyOpenBalance) {
                item.multiCurrencyExpense = multiCurrencyOpenBalance;
            }

            item.multiCurrencyPayment = this.trimRoundValue(item.multiCurrencyCash + item.multiCurrencyCredit + item.multiCurrencyExpense);

            this.calculateSubtotal();
            this.calculateChange();
        }, 1);
    }

    onCustomerCreditPaymentChange(rowData: ReceivePaymentListDetail) {

        if (!this.isSplitCashCreditPayment) {
            if (this.isCreditPayment) {
                rowData.credit = rowData.payment;
                rowData.cash = 0;
                rowData.expense = 0;
            }
            else if (this.isRefund) {
                rowData.cash = rowData.payment;
                rowData.credit = 0;
                rowData.expense = 0;
            }
        }

        this.checkPaymentValueCustomerCredit(rowData);
    }

    checkPaymentValueCustomerCredit(item) {
        setTimeout(() => {
            if (item.payment > item.openBalance) {
                item.payment = item.openBalance;
            }
            for (let i of this.customerCreditItems) {
                if (this.appSession.tenant.currency.code == i.multiCurrencyCode) {
                    i.multiCurrencyPayment = i.payment;
                }
            }

            this.calculateSubtotalCustomerCredit();
            this.calculateChange();
        }, 1);
    }

    onInvoiceMultiCurrencyPaymentChange(rowData: ReceivePaymentListDetail) {
        this.checkMultiPaymentValue();
    }

    checkMultiPaymentValue() {
        setTimeout(() => {
            for (let i of this.itemDetail) {
                if (i.isCheck == true) {
                    i.multiCurrencyAmount = i.multiCurrencyOpenBalance - i.multiCurrencyPayment;
                    if (i.multiCurrencyAmount < 0) {
                        i.multiCurrencyPayment = i.multiCurrencyOpenBalance;
                        i.multiCurrencyAmount = 0;
                    }

                    if (this.model.useExchangeRate) this.calculateLinePaymentWithExchange(i);
                }
            }

            if (this.model.useExchangeRate) {
                this.calculateSubtotal();
                this.calculateChange();
            }

        }, 1);
    }

    onCustomerCreditMultiCurrencyPaymentChange(rowData: ReceivePaymentListDetail) {

        if (!this.isSplitCashCreditPayment) {
            if (this.isCreditPayment) {
                rowData.multiCurrencyCredit = rowData.multiCurrencyPayment;
                rowData.multiCurrencyCash = 0;
                rowData.multiCurrencyExpense = 0;
            }
            else if (this.isRefund) {
                rowData.multiCurrencyCash = rowData.multiCurrencyPayment;
                rowData.multiCurrencyCredit = 0;
                rowData.multiCurrencyExpense = 0;
            }
        }

        this.checkMultiPaymentCustomerCreditValue();
    }

    checkMultiPaymentCustomerCreditValue() {
        setTimeout(() => {
            for (let i of this.customerCreditItems) {
                if (i.isCheck == true) {
                    i.multiCurrencyAmount = i.multiCurrencyOpenBalance - i.multiCurrencyPayment;
                    if (i.multiCurrencyAmount < 0) {
                        i.multiCurrencyPayment = i.multiCurrencyOpenBalance;
                        i.multiCurrencyAmount = 0;
                    }

                    if (this.model.useExchangeRate) this.calculateLinePaymentWithExchange(i);
                }
            }

            if (this.model.useExchangeRate) {
                this.calculateSubtotalCustomerCredit();
                this.calculateChange();
            }

        }, 1);
    }

    setMultiCurrencyPaymentForInvoice(item: ReceivePaymentListDetail) {
        if (item.multiCurrencyId == this.model.currencyId && !this.model.useExchangeRate) {
            item.multiCurrencyPayment = item.payment;
            item.multiCurrencyCash = item.cash;
            item.multiCurrencyCredit = item.credit;
            item.multiCurrencyExpense = item.expense;
        }
    }

    onCustomerCreditPaymentCashChange(item: ReceivePaymentListDetail) {

        setTimeout(() => {
            let openBalance = this.trimRoundValue(item.openBalance - item.credit - item.expense);

            if (item.cash > openBalance) {
                item.cash = openBalance;
            }

            item.payment = this.trimRoundValue(item.cash + item.credit + item.expense);

            this.setMultiCurrencyPaymentForInvoice(item);

            this.calculateSubtotalCustomerCredit();
            this.calculateChange();
        }, 1);
    }

    onCustomerCreditMultiPaymentCashChange(item: ReceivePaymentListDetail) {

        setTimeout(() => {
            let multiCurrencyOpenBalance = this.trimRoundValue(item.multiCurrencyOpenBalance - item.multiCurrencyCredit - item.multiCurrencyExpense);

            if (item.multiCurrencyCash > multiCurrencyOpenBalance) {
                item.multiCurrencyCash = multiCurrencyOpenBalance;
            }

            item.multiCurrencyPayment = this.trimRoundValue(item.multiCurrencyCash + item.multiCurrencyCredit + item.multiCurrencyExpense);

            this.calculateSubtotalCustomerCredit();
            this.calculateChange();
        }, 1);
    }

    onCustomerCreditPaymentCreditChange(item: ReceivePaymentListDetail) {

        setTimeout(() => {
            let openBalance = this.trimRoundValue(item.openBalance - item.cash - item.expense);

            if (item.credit > openBalance) {
                item.credit = openBalance;
            }

            item.payment = this.trimRoundValue(item.cash + item.credit + item.expense);

            this.setMultiCurrencyPaymentForInvoice(item);

            this.calculateSubtotalCustomerCredit();
            this.calculateChange();
        }, 1);
    }

    onCustomerCreditMultiPaymentCreditChange(item: ReceivePaymentListDetail) {

        setTimeout(() => {
            let multiCurrencyOpenBalance = this.trimRoundValue(item.multiCurrencyOpenBalance - item.multiCurrencyCash - item.multiCurrencyExpense);

            if (item.multiCurrencyCredit > multiCurrencyOpenBalance) {
                item.multiCurrencyCredit = multiCurrencyOpenBalance;
            }

            item.multiCurrencyPayment = this.trimRoundValue(item.multiCurrencyCash + item.multiCurrencyCredit + item.multiCurrencyExpense);

            this.calculateSubtotalCustomerCredit();
            this.calculateChange();
        }, 1);
    }

    onCustomerCreditPaymentExpenseChange(item: ReceivePaymentListDetail) {

        setTimeout(() => {

            let openBalance = this.trimRoundValue(item.openBalance - item.cash - item.credit);

            if (item.expense > openBalance) {
                item.expense = openBalance;
            }

            item.payment = this.trimRoundValue(item.cash + item.credit + item.expense);

            this.setMultiCurrencyPaymentForInvoice(item);

            this.calculateSubtotalCustomerCredit();
            this.calculateChange();
        }, 1);
    }

    onCustomerCreditMultiPaymentExpenseChange(item: ReceivePaymentListDetail) {

        setTimeout(() => {

            let multiCurrencyOpenBalance = this.trimRoundValue(item.multiCurrencyOpenBalance - item.multiCurrencyCash - item.multiCurrencyCredit);

            if (item.multiCurrencyExpense > multiCurrencyOpenBalance) {
                item.multiCurrencyExpense = multiCurrencyOpenBalance;
            }

            item.multiCurrencyPayment = this.trimRoundValue(item.multiCurrencyCash + item.multiCurrencyCredit + item.multiCurrencyExpense);

            this.calculateSubtotalCustomerCredit();
            this.calculateChange();
        }, 1);
    }


    onTotalPaymentChange() {
        this.applyFIFO();
        this.calculateChange();
    }

    onMultiCurrencyTotalPaymentChange() {

        if (this.model.useExchangeRate) {
            this.calculateTotalPaymentWithExchange();
            this.applyFIFO();
        }
        this.calculateChange();
    }


    standarColumns = [
        {
            columnTitle: this.l("Date"),
            columnLength: 110,
        },
        {
            columnTitle: this.l("DueDate"),
            columnLength: 110,
        },
        {
            columnTitle: this.l("Customer"),
            columnLength: 160,
        },
        {
            columnTitle: this.l("Currency"),
            columnLength: 120,
        },
        {
            columnTitle: this.l("OpenBalance"),
            columnLength: 140,
        },
        {
            columnTitle: this.l("Payment"),
            columnLength: 150,
        },
        {
            columnTitle: this.l("TotalAmount"),
            columnLength: 140,
        },
        {
            columnTitle: "",//action
            columnLength: 50,
        }
    ];

    splitCashCreditColumns = [
        {
            columnTitle: this.l("Date"),
            columnLength: 110,
        },
        {
            columnTitle: this.l("DueDate"),
            columnLength: 110,
        },
        {
            columnTitle: this.l("Customer"),
            columnLength: 160,
        },
        {
            columnTitle: this.l("Currency"),
            columnLength: 120,
        },
        {
            columnTitle: this.l("OpenBalance"),
            columnLength: 140,
        },
        {
            columnTitle: this.l("Cash"),
            columnLength: 150,
        },
        {
            columnTitle: this.l("Credit"),
            columnLength: 150,
        },
        {
            columnTitle: this.l("Expense"),
            columnLength: 150,
        },
        {
            columnTitle: this.l("TotalAmount"),
            columnLength: 140,
        },
        {
            columnTitle: "",//action
            columnLength: 50,
        }
    ];


    private initVariable() {

        this.cols = this.isSplitCashCreditPayment ? this.splitCashCreditColumns : this.standarColumns;
        
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.multiCurrencyId = String(this.appSession.tenant.currencyId);
        this.symbolMultiCurrrency = this.appSession.tenant.currency.code;

        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 12;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new ReceivePaymentDetailOutput();
        this.modelEdit = new UpdateReceivePaymentInput();
        this.itemDetail = new Array<ReceivePaymentListDetail>();
        this.filter = new GetLIstReceivePaymentInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.filter.fromDate = moment("1970-01-01");
        this.filter.toDate = moment();
        this.status = this.l("Draft");
        this.modelEdit.status = 1;
        this.modelEdit = new UpdateReceivePaymentInput();
        this.customerCreditObj = new customerCreditCombo();
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
    }
    getMultiCurrencyChangeObj(params) {
        this.currencySwitch = params.obj.code;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;
        if (this.currency == params.obj.code) {

            this.IsCurrency = false;
        }
        else {
            this.IsCurrency = true;
        }

        if (this.model.useExchangeRate) this.applyExchange();
    }
  
    resetColumns() {
        if (this.modelEdit.receiveFrom == 2 || !this.isSplitCashCreditPayment) {
            this.cols = this.standarColumns;
        }
        else {
            this.cols = this.splitCashCreditColumns;
        }
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;       
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        let requireAccount = true;
        this.checkPaymentDateWithTransaction();
        this.isValidCreditDate = this.getValidCustomerCreditDate();
        this.validateChangeOfExpense = true;
        if (this.model.change != 0 && this.modelEdit.receiveFrom == 1) {
            let totalOfChange = 0;
            let totalMultiOfChange = 0;
            if (this.model.receivePaymentExpenseItems && this.model.receivePaymentExpenseItems.length > 0) {
                this.model.receivePaymentExpenseItems.map(x => {
                    totalOfChange += x.amount;
                    x.multiCurrencyAmount = (this.currency == this.currencySwitch ? x.amount : x.multiCurrencyAmount);
                    totalMultiOfChange += x.multiCurrencyAmount;
                });

                let roundDigits = this.getDigitFormat();
                totalOfChange = Math.round(totalOfChange * roundDigits[this.roundingDigit]) / roundDigits[this.roundingDigit];
                totalMultiOfChange = Math.round(totalMultiOfChange * roundDigits[this.roundingDigit]) / roundDigits[this.roundingDigit];

                if (this.currency == this.currencySwitch) {
                    this.model.multiCurrencyChange = totalMultiOfChange;
                }
                if (this.model.change == totalOfChange && this.model.multiCurrencyChange == totalMultiOfChange) {
                    this.validateChangeOfExpense = false;
                }
            }
            if (this.model.receivePaymentAccountId != null) {
                requireAccount = false;
            }
        } else {
            this.validateChangeOfExpense = false;
            if (this.model.receivePaymentAccountId != null) {
                requireAccount = false;
            }
        }

        let validateTotalPayment = false;
        this.validateMultiPayment = true;
        if (this.modelEdit.receiveFrom == 2) {
            validateTotalPayment = true;
            requireAccount = false;
            if (this.model.multiCurrencyTotalPaymentInvoice != this.model.multiCurrencyTotalPaymentCustomerCredit ||
                this.model.totalPaymentInvoice != this.model.totalPaymentCustomerCredit
            ) {
                this.validateMultiPayment = false;
            }
        } else if (this.model.totalPayment != null && this.model.totalPayment != 0 && this.modelEdit.receiveFrom == 1) {
            validateTotalPayment = true;
        }
        if (form.valid && this.isValidPayDate.length == 0 && requireReference &&
            !requireAccount && validateTotalPayment && this.isValidCreditDate &&
            (this.countSelectedCustomerCredit > 0 || this.countSelected > 0) &&
            !this.validateChangeOfExpense && this.validateMultiPayment
        ) {      
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
       
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.date);
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.date);
                let olddays = oldDate.diff(lockDate,"days");                

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.receivePaymentNo
                    );

                if ((days <= 0 || olddays <= 0) && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);
                    this.isValidate = true;
                    return;
                }else{this.isValidate = false;}
            }
        }            
    }
   
    getLockTransaction (){
        this.primengTableHelper.showLoadingIndicator();   
        this._lockService.find(       
            this.lockInput
        ).subscribe(result => {                         
             result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id : x.id,
                    lockDate : this.toLocalDate(x.lockDate) ,
                    isLock : x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime : x.expiredTime,                    
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),                    
                    password   : x.password,                    
                });
                this.itemListsLock.push(obj);
            });       
        });
       

    }

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    locationChange(id) {
        this.filter.locations = [id];
        this.filterSaction.updateModel("locations", this.filter.locations);
        let obj = new FilterOption();
        obj.fromDate = new Date(this.filter.fromDate.toString());
        obj.toDate = new Date(this.filter.toDate.toString());
        obj.customerList = this.filter.customers;
        obj.locations = this.filter.locations;
        this.filterSubmit(obj);
    }

    private getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._receivePaymentSevice.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                 if (x.multiCurrency != null && this.IsMultiCurrency == true) {
                    this.multiCurrencyId = String(x.multiCurrency.id);
                    this.symbolMultiCurrrency = x.multiCurrency.code;
                }
                this.currencySwitch = x.multiCurrency.code;
                if (this.currency == x.multiCurrency.code) {

                    this.IsCurrency = false;
                }
                else {
                    this.IsCurrency = true;
                }
                this.locationId = x.locationId;
                this.modelEdit.receiveFrom = x.receiveFrom == 1 ? UpdateReceivePaymentInputReceiveFrom._1 : UpdateReceivePaymentInputReceiveFrom._2;
                this.date = this.toLocalDate(x.receivePaymentDate);
                this.classId = x.classId.toString();
                this.advanceFilter = false;
                this.fifo = x.fiFo;
                this.totalPayment = x.totalPayment;
                this.originalTotalPayment = x.totalPayment;

                this.multiTotalPayment = x.multiCurrencyTotalPayment;
                this.multiCurrencyOriginalTotalPayment = x.multiCurrencyTotalPayment;

                this.isCheckAll = true;
                this.filter.customers = [];
                this.modelEdit.status = x.statusCode == 1 ? 1 : 2;
                this.status = x.statusCode == 1 ? this.l("Draft") : this.l("Publish");
                
                x.receivePaymentDetailItems.map(y => {

                    var found = this.filter.customers.find(x => x == y.customerId);
                    if (!found) {
                        this.filter.customers.push(y.customerId);
                    }

                    let customerObj = CustomerSummaryDetailOutput.fromJS({
                        customerCode: y.customer.customerCode,
                        customerName: y.customer.customerName,
                        id: y.customer.id,
                        accountId: y.customer.accountId
                    });
                    setTimeout(() => {
                        this.customerCombo.addItem(customerObj);
                    }, 10);

                    let obj = ReceivePaymentListDetail.fromJS({
                        id: y.id,
                        isCheck: true,
                        dueDate: y.invoice != null ? this.toLocalDate(y.invoice.dueDate) : this.toLocalDate(y.customerCredit.dueDate),
                        date: y.invoice != null ? this.toLocalDate(y.invoice.date) : this.toLocalDate(y.customerCredit.date),
                        invoiceId: y.invoiceId,
                        customerCreditId: y.customerCreditId,
                        accountId: y.accountId,
                        customerId: y.customerId,
                        customer: y.customer,
                        invoice: y.invoice,                       
                        customerCredit: y.customerCredit,
                        amountTobeSubstract: 0,                      
                        openBalance: y.openBalance,
                        payment: y.payment,
                        originalPayment: y.payment,
                        //totalPaid: y.invoice.totalPaid,
                        amount: y.amount,

                        multiCurrencyCode: y.multiCurrencyCode,
                        multiCurrencyAmountTobeSubstract: 0,
                        multiCurrencyOpenBalance: y.multiCurrencyOpenBalance,
                        multiCurrencyPayment: y.multiCurrencyPayment,
                        multiCurrencyOrginalPayment: y.multiCurrencyPayment,
                        //multiCurrencyTotalPaid: y.invoice.multiCurrencyTotalPaid,
                        multiCurrencyAmount: y.multiCurrencyAmount,
                        cash: y.cash,
                        multiCurrencyCash: y.multiCurrencyCash,
                        credit: y.credit,
                        multiCurrencyCredit: y.multiCurrencyCredit,
                        expense: y.expense,
                        multiCurrencyExpense: y.multiCurrencyExpense,
                        multiCurrencyId: y.multiCurrencyId,
                        exchangeRate: y.exchangeRate,
                        lossGain: y.lossGain,
                        paymentInPaymentCurrency: y.paymentInPaymentCurrency,
                        openBalanceInPaymentCurrency: y.openBalanceInPaymentCurrency,
                        totalAmountInPaymentCurrency: y.totalAmountInPaymentCurrency,
                        cashInPaymentCurrency: y.cashInPaymentCurrency,
                        creditInPaymentCurrency: y.creditInPaymentCurrency,
                        expenseInPaymentCurrency: y.expenseInPaymentCurrency
                    });

                    y.multiCurrencyCode = y.invoice ? y.invoice.multiCurrency.code : y.customerCredit.multiCurrency.code;
                    if (y.invoiceId) {
                        this.itemDetail.push(obj);
                    } else {
                        this.customerCreditItems.push(obj);
                    }
                    
                });
                this.itemDetailCopy = Object.assign([], this.itemDetail);
                
                this.itemCustomerCreditDetailCopy = Object.assign([], this.customerCreditItems);

                if (x.receivePaymentAccount) {
                    this.chartOfAccountObj = {
                        accountCode: x.receivePaymentAccount.accountCode,
                        accountName: x.receivePaymentAccount.accountName,
                        id: x.receivePaymentAccount.id,
                        item: x.receivePaymentAccount
                    };
                    setTimeout(() => {
                        this.chartOfAccount.addAccount(this.chartOfAccountObj);
                    }, 10);
                }
                this.countSelected = this.itemDetail.length;
                this.countSelectedCustomerCredit = this.customerCreditItems.length;

                this.resetColumns();

            });

    }

    filterSubmit(params: FilterOption, check?: boolean) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.customers = params.customerList;
        this.filter.invoiceId = params.invoiceList;
        this.filter.locations = params.locations;
        this.monthDisplay = params.monthSelected;
        //this.model.multiCurrencyTotalPayment = 0;
        this.loading = true;
        
        let invoice = this._invoiceService.getListInvoiceForReceivePayment(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.customers,
            this.filter.invoiceId,
            this.filter.locations,
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        );

        let creditInput = new ListCustomerCreditInput({
            locations: this.filter.locations,
            customers: this.filter.customers,
            filter: this.filter.filter,
            maxResultCount: this.filter.maxResultCount,
            receivePaymentId: null,
            skipCount: this.filter.skipCount,
            sorting: this.filter.sorting
        });
        let customerCredit = this._customerCreditService.find(creditInput);

        forkJoin(customerCredit, invoice).pipe(finalize(() => this.loading = false))
            .subscribe(x => {

                let customerCreditItems = x[0].items.map(x => {
                    let obj = ReceivePaymentListDetail.fromJS(
                        {
                            id: null,
                            date: this.toLocalDate(x.date),
                            dueDate: this.toLocalDate(x.dueDate),
                            customerCreditId: x.id,
                            accountId: x.accountId,
                            customerId: x.customer.id,
                            customer: x.customer,                       
                            customerCredit: InvoiceSummaryforReceivePayment.fromJS({
                                id: x.id,
                                journalNo: x.journalNo,
                                dueDate: this.toLocalDate(x.dueDate),
                                date: this.toLocalDate(x.date),
                                reference : x.reference,
                            }),
                            openBalance: x.openBalance,
                            payment: 0,
                            //totalPaid: x.totalPaid,
                            amount: x.openBalance,
                            amountTobeSubstract: 0,
                            multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                            multiCurrencyPayment: 0,
                            multiCurrencyAmount: x.multiCurrencyOpenBalance,
                            multiCurrencyCode: x.multiCurrency.code,
                            multiCurrencyId: x.multiCurrency.id
                        }
                    );

                    if (this.model.useExchangeRate) {
                        if (this.exchangeRates && this.exchangeRates.length && this.multiCurrencyId && obj.multiCurrencyId != +this.multiCurrencyId) {
                            let find = this.exchangeRates.find(f =>
                                (f.fromCurrencyId == obj.multiCurrencyId && f.toCurrencyId == +this.multiCurrencyId) ||
                                (f.fromCurrencyId == +this.multiCurrencyId && f.toCurrencyId == obj.multiCurrencyId));

                            if (find) {
                                obj.exchangeRate = new GetExchangeRateDto(find);
                                obj.exchangeRate.isInves = find.fromCurrencyId == +this.multiCurrencyId;
                            }
                            else {
                                obj.exchangeRate = undefined;
                            }
                        }
                        this.calculateLinePaymentWithExchange(obj);
                    }


                    return obj;
                });

                let itemDetail = x[1].items.map(x => {
                    let obj = ReceivePaymentListDetail.fromJS(
                        {
                            id: null,
                            date: this.toLocalDate(x.date),
                            dueDate: this.toLocalDate(x.dueDate),
                            invoiceId: x.id,
                            accountId: x.accountId,
                            customerId: x.customerId,
                            customer: x.customer,                          
                            invoice: InvoiceSummaryforReceivePayment.fromJS({
                                id: x.id,
                                journalNo: x.journalNo,
                                dueDate: this.toLocalDate(x.dueDate),
                                date: this.toLocalDate(x.date),
                                reference : x.reference,
                            }),
                            openBalance: x.openBalance,
                            payment: 0,
                            totalPaid: x.totalPaid,
                            amount: x.openBalance,
                            amountTobeSubstract: 0,
                            multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                            multiCurrencyPayment: 0,
                            multiCurrencyAmount: x.multiCurrencyOpenBalance,
                            multiCurrencyCode: x.multiCurrencyCode,
                        }
                    );

                    if (this.model.useExchangeRate) {
                        if (this.exchangeRates && this.exchangeRates.length && this.multiCurrencyId && obj.multiCurrencyId != +this.multiCurrencyId) {
                            let find = this.exchangeRates.find(f =>
                                (f.fromCurrencyId == obj.multiCurrencyId && f.toCurrencyId == +this.multiCurrencyId) ||
                                (f.fromCurrencyId == +this.multiCurrencyId && f.toCurrencyId == obj.multiCurrencyId));

                            if (find) {
                                obj.exchangeRate = new GetExchangeRateDto(find);
                                obj.exchangeRate.isInves = find.fromCurrencyId == +this.multiCurrencyId;
                            }
                            else {
                                obj.exchangeRate = undefined;
                            }
                        }
                        this.calculateLinePaymentWithExchange(obj);
                    }


                    return obj;
                });

                let listInvoiceItems = [];
                let listCustomerCreditItems = [];
                if (this.filter.customers && this.filter.customers.length > 0) {
                    for (let row of this.itemDetailCopy) {
                        var contain = this.filter.customers.find(t => t == row.customerId);
                        if (contain) {
                            listInvoiceItems.push(row);
                        }
                    }
                    for (let row of this.itemCustomerCreditDetailCopy) {
                        var contain = this.filter.customers.find(t => t == row.customerId);
                        if (contain) {
                            listCustomerCreditItems.push(row);
                        }
                    }
                } else {
                    listInvoiceItems = this.itemDetailCopy;
                    listCustomerCreditItems = this.itemCustomerCreditDetailCopy;
                }
                this.itemDetail = this.mergeArrayNoneDuplicate(listInvoiceItems, itemDetail, "invoiceId", "invoiceId");
                this.customerCreditItems = this.mergeArrayNoneDuplicate(listCustomerCreditItems, customerCreditItems, "customerCreditId", "customerCreditId");

                this.calculateSubtotalCustomerCredit();

                if (this.model.fiFo && this.model.receiveFrom == 1) {
                    this.applyFIFO();
                }
                else {
                    this.calculateSubtotal();
                }

                this.calculateChange();

            });

    }

    expense() {
        this.expensePopupModal.show(this.model, this.model.receivePaymentExpenseItems);
    }

    saveExpense(params) {
        this.model.receivePaymentExpenseItems = params;
    }

    updateAdanceFilter(params) {
        this.advanceFilter = params;
        if (params) {
            var id = this.locationId.toString();
            this.filterSaction.updateModel("locations", [id]);
        }
    }

    getAccountId(id: string) {
        this.model.receivePaymentAccountId = id;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }


    onDateChange() {

        this.checkPaymentDateWithTransaction();

        if (this.model.useExchangeRate) this.getExchanges();
    }

    checkPaymentDateWithTransaction() {
        this.isValidPayDate = [];
        for (let i of this.itemDetail) {
            var paymentDate = moment(this.date).format('YYYY-MM-DD');
            var invoiceDate = moment(i.invoice.date).format('YYYY-MM-DD');
            if (i.isCheck == true && paymentDate < invoiceDate) {
                this.isValidPayDate.push({ transactionNo: i.invoice.journalNo });
            }
        }

        for (let i of this.customerCreditItems) {
            var paymentDate = moment(this.date).format('YYYY-MM-DD');
            var invoiceDate = moment(i.customerCredit.date).format('YYYY-MM-DD');
            if (i.isCheck == true && paymentDate < invoiceDate) {
                this.isValidPayDate.push({ transactionNo: i.invoice.journalNo });
            }
        }
    }

    getValidCustomerCreditDate(): boolean {
        if (this.modelEdit.receiveFrom == 2 && this.customerCreditDate) {
            var paymentDate = moment(this.date).format('YYYY-MM-DD');
            var creditDate = moment(this.customerCreditDate).format('YYYY-MM-DD');
            if (paymentDate < creditDate) {
                return false;
            }
        }
        return true;
    }

    onSubmit(form: NgForm, bool: boolean) {

        if (this.model.useExchangeRate) {
            if (this.validateExchangeRate()) return;
        }

        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }

        let requireAccount = true;
        this.checkPaymentDateWithTransaction();
        this.isValidCreditDate = this.getValidCustomerCreditDate();
        this.validateChangeOfExpense = true;
        if (this.model.change != 0 && this.modelEdit.receiveFrom == 1) {
            let totalOfChange = 0;
            let totalMultiOfChange = 0;
            //check validate of add account expense list total must equal model.change
            if (this.model.receivePaymentExpenseItems && this.model.receivePaymentExpenseItems.length > 0) {
                this.model.receivePaymentExpenseItems.map(x => {
                    totalOfChange += x.amount;
                    x.multiCurrencyAmount = (this.currency == this.currencySwitch ? x.amount : x.multiCurrencyAmount);
                    totalMultiOfChange += x.multiCurrencyAmount;
                });

                let roundDigits = this.getDigitFormat();
                totalOfChange = Math.round(totalOfChange * roundDigits[this.roundingDigit]) / roundDigits[this.roundingDigit];
                totalMultiOfChange = Math.round(totalMultiOfChange * roundDigits[this.roundingDigit]) / roundDigits[this.roundingDigit];

                if (this.currency == this.currencySwitch) {
                    this.model.multiCurrencyChange = totalMultiOfChange;
                }
                if (this.model.change == totalOfChange && this.model.multiCurrencyChange == totalMultiOfChange) {
                    this.validateChangeOfExpense = false;
                }
            }
            if (this.model.receivePaymentAccountId != null) {
                requireAccount = false;
            }
        } else {
            this.validateChangeOfExpense = false;
            if (this.model.receivePaymentAccountId != null) {
                requireAccount = false;
            }
        }

        let validateTotalPayment = false;
        this.validateMultiPayment = true;
        if (this.modelEdit.receiveFrom == 2) {
            validateTotalPayment = true;
            requireAccount = false;
            if (this.model.multiCurrencyTotalPaymentInvoice != this.model.multiCurrencyTotalPaymentCustomerCredit ||
                this.model.totalPaymentInvoice != this.model.totalPaymentCustomerCredit
            ) {
                this.validateMultiPayment = false;
            }
        } else if (this.model.totalPayment != null && this.model.totalPayment != 0 && this.modelEdit.receiveFrom == 1) {
            validateTotalPayment = true;
        }
        if (form.valid && this.isValidPayDate.length == 0 && requireReference &&
            !requireAccount && validateTotalPayment && this.isValidCreditDate &&
            (this.countSelectedCustomerCredit > 0 || this.countSelected > 0) &&
            !this.validateChangeOfExpense && this.validateMultiPayment
        ) {
        //if (form.valid && this.model.receivePaymentNo && this.isValidCreditDate &&
        //    this.model.receivePaymentAccountId && this.model.totalPayment > 0 &&
        //    this.itemDetail.length > 0 && this.model.receivePaymentDetailItems.length > 0 &&
        //    this.isValidPayDate.length == 0 && requireReference
        //) {
            this.confirm(this.model);
            if(this.isValidate == false ){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    customerSelectedChangeFromFilter(params): void {
        this.filter.customers = params;
        let obj = new FilterOption();
        obj.fromDate = new Date(this.filter.fromDate.toString());
        obj.toDate = new Date(this.filter.toDate.toString());
        obj.customerList = this.filter.customers;
        obj.invoiceList = this.filter.invoiceId;
        this.filterSubmit(obj);
    }

    selectedCustomerChange(params) {
        // update model in filter component what ever customer combo has change 
        this.filterSaction.updateModel("customerList", this.filter.customers);
        let obj = new FilterOption();
        obj.fromDate = new Date(this.filter.fromDate.toString());
        obj.toDate = new Date(this.filter.toDate.toString());
        obj.customerList = this.filter.customers;
        obj.invoiceList = this.filter.invoiceId;
        this.filterSubmit(obj);
    }

    checkInvoiceInfo() {
        this.model.receivePaymentDetailItems = [];
        this.itemDetail.map(x => {
            if (x.isCheck == true) {
                let obj = ReceivePaymentDetailItemOutput.fromJS({
                    id: null,
                    dueDate: x.invoice.dueDate,
                    invoiceId: x.invoiceId,
                    accountId: x.accountId,
                    customerId: x.customerId,
                    customer: x.customer,
                    openBalance: x.openBalance,
                    payment: x.payment,
                    totalAmount: x.amount,
                    multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                    multiCurrencyPayment: x.multiCurrencyPayment,
                    multiCurrencyTotalAmount: x.multiCurrencyAmount,
                    multiCurrencyCode: x.multiCurrencyCode,
                    multiCurrencyId: x.multiCurrencyId
                });
                this.model.receivePaymentDetailItems.push(obj);
            }
        });
    }

    validateTotal(): boolean {

        if (!this.isSplitCashCreditPayment) return true;

        let result = true;

        let totalCashInvoice = 0;
        let totalCreditInvoice = 0;
        let totalExpenseInvoice = 0;

        this.itemDetail.filter((i) => i.isCheck).map((item) => {
            totalCashInvoice = this.trimRoundValue(totalCashInvoice + item.cash);
            totalCreditInvoice = this.trimRoundValue(totalCreditInvoice + item.credit);
            totalExpenseInvoice = this.trimRoundValue(totalExpenseInvoice + item.expense);
        });


        let totalCashCustomerCredit = 0;
        let totalCreditCustomerCredit = 0;
        let totalExpenseCustomerCredit = 0;

        this.customerCreditItems.filter((i) => i.isCheck).map((item) => {
            totalCashCustomerCredit = this.trimRoundValue(totalCashCustomerCredit + item.cash);
            totalCreditCustomerCredit = this.trimRoundValue(totalCreditCustomerCredit + item.credit);
            totalExpenseCustomerCredit = this.trimRoundValue(totalExpenseCustomerCredit + item.expense);
        });


        if (this.isRefund) {
            if (totalCashCustomerCredit != -this.model.totalPayment) {
                this.message.error(this.l('TotalCashMustBeSameAsTotalPayment'));
                return false;
            }
            else if (totalCreditCustomerCredit != 0) {
                this.message.error(this.l('RefundCannotPayAsCredit'));
                return false;
            }
            else if (totalExpenseCustomerCredit != this.model.change) {
                this.message.error(this.l('TotalExpenseMustBeSameAsChange'));
                return false;
            }
        } else if (this.isInvoicePayment) {
            if (totalCashInvoice != this.model.totalPayment) {
                this.message.error(this.l('TotalCashMustBeSameAsTotalPayment'));
                return false;
            }
            else if (totalCreditInvoice != 0) {
                this.message.error(this.l('CashPaymentCannotPayAsCredit'));
                return false;
            }
            else if (totalExpenseInvoice != this.model.change) {
                this.message.error(this.l('TotalExpenseMustBeSameAsChange'));
                return false;
            }
        } else if (this.isCreditPayment) {
            if (totalCreditInvoice == 0 || totalCreditCustomerCredit == 0) {
                this.message.error(this.l('PleaseEnterCreditAmount'));
                return false;
            }
            else if (totalCashCustomerCredit != 0 || totalExpenseCustomerCredit != 0) {
                this.message.error(this.l('CreditToApplyCannotEnterCashOrExpense'));
                return false;
            }
            else if (this.trimRoundValue(totalCashInvoice - totalCashCustomerCredit - (this.model.totalPayment - totalExpenseInvoice + this.model.change)) != 0) {
                this.message.error(this.l('TotalCashPaymentMustBeTheSame'));
                return false;
            }
            else if (this.trimRoundValue(totalExpenseInvoice - totalExpenseCustomerCredit + this.model.change) != 0) {
                this.message.error(this.l('TotalExpesneMustBeTheSame'));
                return false;
            }
            else if (totalCreditInvoice != totalCreditCustomerCredit) {
                this.message.error(this.l('TotalCreditMustBeTheSame'));
                return false;
            }
        }

        return result;
    }


    save(form, bool) {

        if (!this.validateTotal()) return;

        this.saving = true;
        this.modelEdit.paymentNo = this.model.receivePaymentNo;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.multiCurrencyId = Number(this.multiCurrencyId);
        this.modelEdit.multiCurrencyTotalPayment = this.model.multiCurrencyTotalPayment;
        this.modelEdit.classId = this.model.classId;
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.fiFo = this.modelEdit.receiveFrom == 1 ? this.model.fiFo : false;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.paymentAccountId = this.model.receivePaymentAccountId;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.totalOpenBalance = this.model.totalOpenBalance;
        this.modelEdit.totalOpenBalanceCustomerCredit = this.model.totalOpenBalanceCustomerCredit;
        this.modelEdit.totalPayment = this.model.totalPayment;
        this.modelEdit.totalPaymentInvoice = this.model.totalPaymentInvoice;
        this.modelEdit.multiCurrencyTotalPaymentInvoice = this.model.multiCurrencyTotalPaymentInvoice;
        this.modelEdit.totalPaymentCustomerCredit = this.model.totalPaymentCustomerCredit;
        this.modelEdit.multiCurrencyTotalPaymentCustomerCredit = this.model.multiCurrencyTotalPaymentCustomerCredit;
        this.modelEdit.totalPaymentDue = this.model.totalPaymentDue;
        this.modelEdit.totalPaymentDueCustomerCredit = this.model.totalPaymentDueCustomerCredit;
        this.modelEdit.paymentDate = moment(this.toUTCDate(this.date));
        this.modelEdit.change = this.model.change;
        this.modelEdit.multiCurrencyChange = this.model.multiCurrencyChange;
        this.modelEdit.paymentMethodId = this.model.paymentMethodId;
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.modelEdit.exchangeRate = this.model.exchangeRate;
        this.modelEdit.exchangeLossGain = this.model.exchangeLossGain;
        this.modelEdit.multiCurrencyTotalOpenBalance = this.model.multiCurrencyTotalOpenBalance;
        this.modelEdit.multiCurrencyTotalPaymentDue = this.model.multiCurrencyTotalPaymentDue;
        this.modelEdit.multiCurrencyTotalOpenBalanceCustomerCredit = this.model.multiCurrencyTotalOpenBalanceCustomerCredit;
        this.modelEdit.multiCurrencyTotalPaymentDueCustomerCredit = this.model.multiCurrencyTotalPaymentDueCustomerCredit;
        this.modelEdit.multiCurrencyTotalCashInvoice = this.model.multiCurrencyTotalCashInvoice;
        this.modelEdit.multiCurrencyTotalCreditInvoice = this.model.multiCurrencyTotalCreditInvoice;
        this.modelEdit.multiCurrencyTotalExpenseInvoice = this.model.multiCurrencyTotalExpenseInvoice;
        this.modelEdit.multiCurrencyTotalCashCustomerCredit = this.model.multiCurrencyTotalCashCustomerCredit;
        this.modelEdit.multiCurrencyTotalCreditCustomerCredit = this.model.multiCurrencyTotalCreditCustomerCredit;
        this.modelEdit.multiCurrencyTotalExpenseCustomerCredit = this.model.multiCurrencyTotalExpenseCustomerCredit;
       
        this.modelEdit.receivePaymentDetail = [];
        this.itemDetail.map(x => {
            if (x.isCheck == true) {
                let obj = ReceivePaymentDetail.fromJS({
                    id: x.id,
                    receivePaymentId: this.modelEdit.id,
                    dueDate: x.invoice.dueDate,
                    invoiceId: x.invoiceId,
                    accountId: x.accountId,
                    customerId: x.customerId,
                    customer: x.customer,
                    openBalance: x.openBalance,
                    payment: x.payment,
                    totalAmount: x.amount,
                    amountToBeSubstract: x.amountTobeSubstract ? x.amountTobeSubstract : 0,
                    multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                    multiCurrencyPayment: x.multiCurrencyPayment,
                    multiCurrencyTotalAmount: x.multiCurrencyAmount,
                    multiCurrencyAmountToBeSubstract: x.multiCurrencyAmountTobeSubstract ? x.multiCurrencyAmountTobeSubstract : 0,
                    cash: x.cash,
                    multiCurrencyCash: x.multiCurrencyCash,
                    credit: x.credit,
                    multiCurrencyCredit: x.multiCurrencyCredit,
                    expense: x.expense,
                    multiCurrencyExpense: x.multiCurrencyExpense,
                    multiCurrencyId: x.multiCurrencyId,
                    exchangeRate: x.exchangeRate,
                    lossGain: x.lossGain,
                    openBalanceInPaymentCurrency: x.openBalanceInPaymentCurrency,
                    paymentInPaymentCurrency: x.paymentInPaymentCurrency,
                    totalAmountInPaymentCurrency: x.totalAmountInPaymentCurrency,
                    cashInPaymentCurrency: x.cashInPaymentCurrency,
                    creditInPaymentCurrency: x.creditInPaymentCurrency,
                    expenseInPaymentCurrency : x.expenseInPaymentCurrency
                });
                this.modelEdit.receivePaymentDetail.push(obj);
            }
        });
        this.customerCreditItems.map(x => {
            if (x.isCheck == true) {
                let obj = ReceivePaymentDetail.fromJS({
                    id: x.id,
                    receivePaymentId: this.modelEdit.id,
                    dueDate: x.customerCredit.dueDate,
                    customerCreditId: x.customerCreditId,
                    accountId: x.accountId,
                    customerId: x.customerId,
                    customer: x.customer,
                    openBalance: x.openBalance,
                    payment: x.payment,
                    totalAmount: x.amount,
                    amountToBeSubstract: x.amountTobeSubstract ? x.amountTobeSubstract : 0,
                    multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                    multiCurrencyPayment: x.multiCurrencyPayment,
                    multiCurrencyTotalAmount: x.multiCurrencyAmount,
                    multiCurrencyAmountToBeSubstract: x.multiCurrencyAmountTobeSubstract ? x.multiCurrencyAmountTobeSubstract : 0,
                    cash: x.cash,
                    multiCurrencyCash: x.multiCurrencyCash,
                    credit: x.credit,
                    multiCurrencyCredit: x.multiCurrencyCredit,
                    expense: x.expense,
                    multiCurrencyExpense: x.multiCurrencyExpense,
                    multiCurrencyId: x.multiCurrencyId,
                    exchangeRate: x.exchangeRate,
                    lossGain: x.lossGain,
                    openBalanceInPaymentCurrency: x.openBalanceInPaymentCurrency,
                    paymentInPaymentCurrency: x.paymentInPaymentCurrency,
                    totalAmountInPaymentCurrency: x.totalAmountInPaymentCurrency,
                    cashInPaymentCurrency: x.cashInPaymentCurrency,
                    creditInPaymentCurrency: x.creditInPaymentCurrency,
                    expenseInPaymentCurrency: x.expenseInPaymentCurrency
                });
                this.modelEdit.receivePaymentDetail.push(obj);
            }
        });
        this.modelEdit.receivePaymentExpenseItems = [];
        if (this.model.receivePaymentExpenseItems && this.model.receivePaymentExpenseItems.length > 0) {
            this.model.receivePaymentExpenseItems.map(f => {
                let result = ReceivePaymentExpenseItem.fromJS({
                    account: f.account,
                    accountId: f.accountId,
                    description: f.description,
                    amount: f.amount,
                    creationTime: f.creationTime,
                    id: f.id,
                    multiCurrencyAmount: f.multiCurrencyAmount,
                    isLossGain: f.isLossGain
                });
                this.modelEdit.receivePaymentExpenseItems.push(result);
            });
        }
        this._receivePaymentSevice.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }
    private reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
    }

    deleteItem(index: number) {
        this.itemDetail.splice(index, 1);
        this.calculateSubtotal();
        this.model.multiCurrencyTotalPayment = 0;
        if (this.itemDetail.length == 0) {
            this.hide = false;
        }

        if (this.totalPayment > this.model.totalOpenBalance) {
            this.totalPayment = this.model.totalOpenBalance;
        }
        if (this.totalPayment > this.model.totalOpenBalance) {
            this.totalPayment = this.model.totalOpenBalance;
        }

        this.calculateChange();
    }

    deleteItemCustomerCredit(index: number) {
        this.customerCreditItems.splice(index, 1);
        this.calculateSubtotalCustomerCredit();
        this.model.multiCurrencyTotalPayment = 0;

        this.calculateChange();
    }

    get isInvoicePayment() {
        let bill = this.itemDetail.find((f) => f.isCheck == true) != undefined;
        let credit = this.customerCreditItems.find((f) => f.isCheck == true) != undefined;

        return bill && !credit;
    }

    get isRefund() {
        let bill = this.itemDetail.find((f) => f.isCheck == true) != undefined;
        let credit = this.customerCreditItems.find((f) => f.isCheck == true) != undefined;

        return !bill && credit;
    }

    get isCreditPayment() {
        let bill = this.itemDetail.find((f) => f.isCheck == true) != undefined;
        let credit = this.customerCreditItems.find((f) => f.isCheck == true) != undefined;

        return bill && credit;
    }

    paymentMethodChange(p) {
        if (p && p.obj) this.model.receivePaymentAccountId = p.obj.accountId;
    }


    editExchangeRate(model: GetExchangeRateDto) {
        let modalRef = this.modalService.show(
            EditExchangeRateDialogComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: model,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result: GetExchangeRateDto) => {
            if (result) {

                let find = this.exchangeRates.find(f =>
                    (f.fromCurrencyId == model.fromCurrencyId && f.toCurrencyId == model.toCurrencyId) ||
                    (f.fromCurrencyId == model.toCurrencyId && f.toCurrencyId == model.fromCurrencyId));

                if (find) {
                    find.bid = result.bid;
                    find.ask = result.ask;
                    this.applyExchange();
                }
            }
        });
    }
}
