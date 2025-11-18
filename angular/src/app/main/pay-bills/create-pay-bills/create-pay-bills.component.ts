import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import { FilterOption } from './../../shared/filter-saction.component';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import {
    ChartAccountDetailOutput, CreatePayBillInput, PayBillServiceProxy, BillSummaryPayBillOutput, VendorSummaryOutput,
    BillServiceProxy, GetListPayBillInput, PayBillDetail, PayBillDetailItemOutput, ChartAccountSummaryOutput, MultiCurrencyDetailOutput, VendorCreditServiceProxy, ListVendorCreditInput, VendorCreditSummaryOutput, PayBillExpenseItem, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CreateOrUpdateExchangeInput, ExChangeServiceProxy, GetExchangeRateDto, FindExchangeInput, ExchangeLossGainDto
} from '@shared/service-proxies/service-proxies';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { FilterSactionComponent } from './../../shared/filter-saction.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { forkJoin } from 'rxjs';
import { ExpensePayBillModalComponent } from '../expense-popup/expense-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';

@Component({
    selector: 'app-create-pay-bills',
    templateUrl: './create-pay-bills.component.html',
    styleUrls: ['./create-pay-bills.component.css'],
    animations: [appModuleAnimation()]
})
export class CreatePayBillsComponent extends AppComponentBase implements OnInit {
    @ViewChild('expensePopupModal') expensePopupModal: ExpensePayBillModalComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    chartOfAccountObj: ChartAccountCombo;
    chartOfAccountId: string;
    vendorId: string;
    isMultiVendorSelect: boolean = true;
    vendorCreditObj: any;
    vendorCreditId: string;
    innerHeight = 200;
    accountId: string;
    displayVendorFilter: boolean = true;
    displayAdvanceFilter: boolean = true;
    advanceFilter: boolean;
    disableFromDate: boolean = true;
    countSelected: number = 0;
    disableToDate: boolean = true;
    filter: GetListPayBillInput;
    displayDateFilter: boolean = true;
    selectDefaultDateName: string = "asOfToday";
    monthDisplay: string;
    itemDetail: PayBillListDetail[] = [];
    vendorCreditItems: PayBillListDetail[] = [];
    accountObj: ChartAccountDetailOutput;
    status: string = this.l("Draft");
    model: CreatePayBillInput;
    date: Date = new Date();
    classId: string = "";
    clearanceAccountId: string = "";
    isSubmitted: boolean = false;
    saving: boolean = false;
    isCheckAll: boolean = false;
    isCheckAllVendorCredit: boolean = false;
    hide: boolean = false;
    errorList = [];
    loading: boolean = false;
    isValueCredit: boolean;
    totalPayment: number;
    IsCurrency: boolean = false;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    locationId: number;
    canPayByCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.canPayByCredit);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.canViewAccount);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.editExchangeRate);
    billId: string;//which mean for when we have params in url from short cut of bill to pay
    isValidPayDate: Array<any> = [];
    vendorCreditDate: moment.Moment;
    isValidCreditDate: boolean;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    cols: Array<any>;
    checkBoxWidth = "40px";
    noWidth = "150px";
    countSelectedVendorCredit: number = 0;
    currencySwitch = this.currency;
    validateChangeOfExpense: boolean;
    validateMultiPayment: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");
    exchangeRates: GetExchangeRateDto[]=[];

    constructor(
        injector: Injector,
        private _payBillSevice: PayBillServiceProxy,
        private _billService: BillServiceProxy,
        private _lockService: LockServiceProxy,
        private _vendorCreditService: VendorCreditServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private modalService: BsModalService,
        private _route: ActivatedRoute,
        private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewPayBill") + this.corarlApp)
    }

    ngOnInit() {
        this.initVariable();
        let vendorId = this._route.snapshot.queryParams.vendorId;
        this.billId = this._route.snapshot.queryParams.billId;
        if (vendorId || this.billId) {
            let obj = new FilterOption();
            obj.fromDate = new Date(this.filter.fromDate.toString());
            obj.toDate = new Date(this.filter.toDate.toString());
            obj.vendorList = [vendorId];
            this.filterSubmit(obj);
        }
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [4, 13];
        this.getLockTransaction();

        if (this.model.useExchangeRate) this.getExchanges();
    }

    get displayExchangeRate(): string {

        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        //Use Payment/CashTransaction Exchange
        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.ask : this.model.exchangeRate.bid}`;
    }

    displayBillExchangeRate(bill: PayBillListDetail) {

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
        this.calculateSubtotalVendorCredit();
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

        for (let bill of this.vendorCreditItems) {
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

        if (this.vendorCreditItems && this.vendorCreditItems.length) {
            let find = this.vendorCreditItems.find(f => f.isCheck && f.multiCurrencyId != +this.multiCurrencyId && !f.exchangeRate);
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

        let lossGain = this.trimRoundValue(this.model.totalLossGainBill - this.model.totalLossGainVendorCredit);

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

        this.model.change = this.trimRoundValue(this.model.totalPaymentBill - this.model.totalPaymentVendorCredit - this.model.totalPayment);

        if (this.model.useExchangeRate) {
            this.model.multiCurrencyChange = this.trimRoundValue(this.model.multiCurrencyTotalPaymentBill - this.model.multiCurrencyTotalPaymentVendorCredit - this.model.multiCurrencyTotalPayment);

            //Loss Gain for Change
            if (!this.model.payBillExpenseItem) this.model.payBillExpenseItem = [];
            let lossGain = this.model.payBillExpenseItem.find(f => f.description == this.exchangeLossGainKey);
            
            if (this.model.multiCurrencyChange == 0 && this.model.change != 0) {

                if (!lossGain) {
                    lossGain = new PayBillExpenseItem();
                    lossGain.description = this.exchangeLossGainKey;
                    lossGain.accountId = this.appSession.tenant.exchangeLossAndGainId;
                    lossGain.account = this.appSession.tenant.exchangeLossAndGain;
                    lossGain.amount = this.model.change;
                    lossGain.multiCurrencyAmount = 0;
                    this.model.payBillExpenseItem.push(lossGain);
                }
                else {
                    lossGain.amount = this.model.change;
                    lossGain.multiCurrencyAmount = 0;
                }
            }
            else if (lossGain) {
               
                let totalMultiCurrencyChange = this.trimRoundValue(this.model.payBillExpenseItem.reduce(function (a, b) { return a + b.multiCurrencyAmount; }, 0));

                if (this.model.multiCurrencyChange != totalMultiCurrencyChange) {
                    this.model.payBillExpenseItem = this.model.payBillExpenseItem.filter(f => f.description != this.exchangeLossGainKey);
                }
            }

            //Loss Gain for Bill
            this.calculateLossGain();
        }
    }

    calculateLinePaymentWithExchange(rowData: PayBillListDetail) {

        let rate = 1;

        if (rowData.exchangeRate) {
            //Use Payment/CashTransaction Exchange
            rate = rowData.exchangeRate.isInves ? 1 / rowData.exchangeRate.bid : rowData.exchangeRate.ask;
        }

        rowData.openBalanceInPaymentCurrency = +this.multiCurrencyId == this.model.currencyId ? rowData.openBalance : this.trimRoundValue(rowData.multiCurrencyOpenBalance * rate);
        rowData.paymentInPaymentCurrency = this.trimRoundValue(rowData.multiCurrencyPayment * rate);
        rowData.totalAmountInPaymentCurrency = this.trimRoundValue(rowData.openBalanceInPaymentCurrency - rowData.paymentInPaymentCurrency);

        let comRate = 1;
        if (this.model.exchangeRate) {
            //Use Credit/Transaction Exchange
            comRate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.ask : this.model.exchangeRate.bid;
        }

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
        this.model.totalPaymentBill = 0;
        this.model.totalPaymentDue = 0;
        this.model.multiCurrencyTotalOpenBalance = 0;
        this.model.multiCurrencyTotalPaymentBill = 0;
        this.model.multiCurrencyTotalPaymentDue = 0;

        let totalPayment = this.trimRoundValue(this.model.totalPayment + this.model.totalPaymentVendorCredit);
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
            }

            if (p.isCheck) {
                this.model.totalOpenBalance = this.trimRoundValue(this.model.totalOpenBalance + p.openBalance);
                this.model.totalPaymentBill = this.trimRoundValue(this.model.totalPaymentBill + p.payment);
            }

            i++;
        }

        this.model.totalPaymentDue = this.trimRoundValue(this.model.totalOpenBalance - this.model.totalPaymentBill);
    }


    applyFIFOWithExchange() {

        if (!this.model.fiFo == true || this.model.receiveFrom != 1) return;

        let tempTotal = 0;
        let remain = 0;
        let i = 0;

        this.model.totalOpenBalance = 0;
        this.model.totalPaymentBill = 0;
        this.model.totalPaymentDue = 0;
        this.model.multiCurrencyTotalOpenBalance = 0;
        this.model.multiCurrencyTotalPaymentBill = 0;
        this.model.multiCurrencyTotalPaymentDue = 0;
        this.model.totalLossGainBill = 0;

        let totalPayment = this.trimRoundValue(this.model.multiCurrencyTotalPayment + this.model.multiCurrencyTotalPaymentVendorCredit);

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
                this.model.multiCurrencyTotalOpenBalance = this.trimRoundValue(this.model.multiCurrencyTotalPaymentBill + p.openBalanceInPaymentCurrency);
                this.model.multiCurrencyTotalPaymentBill = this.trimRoundValue(this.model.multiCurrencyTotalPaymentBill + p.paymentInPaymentCurrency);

                this.model.totalOpenBalance = this.trimRoundValue(this.model.totalOpenBalance + p.openBalance);
                this.model.totalPaymentBill = this.trimRoundValue(this.model.totalPaymentBill + p.payment);

                this.model.totalLossGainBill = this.trimRoundValue(this.model.totalLossGainBill + p.lossGain);
            }

            i++;
        }

        this.model.multiCurrencyTotalPaymentDue = this.trimRoundValue(this.model.multiCurrencyTotalOpenBalance - this.model.multiCurrencyTotalPaymentBill);
        this.model.totalPaymentDue = this.trimRoundValue(this.model.totalOpenBalance - this.model.totalPaymentBill);
    }

    onFIFOChange() {
        this.applyFIFO();
        this.calculateChange();
    }

    onCheckAll(): void {
        for (let i of this.itemDetail) {
            if (this.isCheckAll) {
                i.isCheck = true;
            } else {
                i.isCheck = false;
            }
        }
        this.calculateSubtotal();
        this.calculateChange();
    }

    onCheckAllVendorCredit() {
        for (let i of this.vendorCreditItems) {
            if (this.isCheckAllVendorCredit) {
                i.isCheck = true;
            } else {
                i.isCheck = false;
            }
        }
        this.calculateSubtotalVendorCredit();
        this.calculateChange();
    }

    onCheckBillChange(params: PayBillListDetail) {
        if (params.isCheck == true) {

            params.multiCurrencyPayment = params.multiCurrencyOpenBalance;

            if (this.model.useExchangeRate) {
                this.calculateLinePaymentWithExchange(params);
            }
            else {
                params.payment = params.openBalance;
            }

            params.amount = this.trimRoundValue(params.openBalance - params.payment);
            params.multiCurrencyAmount = 0;
        } else {
            params.payment = 0;
            params.multiCurrencyPayment = 0;
            params.amount = params.openBalance;
            params.multiCurrencyAmount = params.multiCurrencyOpenBalance;
        }

        this.calculateSubtotal();
        this.calculateChange();
    }

    calculateSubtotal(): void {
        this.model.totalOpenBalance = 0;
        this.model.totalPaymentBill = 0;
        this.model.totalPaymentDue = 0;

        this.model.multiCurrencyTotalOpenBalance = 0;
        this.model.multiCurrencyTotalPaymentBill = 0;
        this.model.multiCurrencyTotalPaymentDue = 0;
        this.model.totalLossGainBill = 0;

        this.countSelected = 0;

        for (let i of this.itemDetail) {
            if (i.isCheck == true) {

                i.multiCurrencyPayment = (i.multiCurrencyPayment && i.multiCurrencyPayment > 0) == true || this.model.fiFo ? i.multiCurrencyPayment : i.multiCurrencyOpenBalance;
                i.multiCurrencyAmount = this.trimRoundValue(i.multiCurrencyOpenBalance - i.multiCurrencyPayment);

                if (this.model.useExchangeRate) this.calculateLinePaymentWithExchange(i);

                i.payment = (i.payment != null && i.payment > 0) == true || this.model.fiFo ? i.payment : i.openBalance;//if fifo take payment by calculate auto from function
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
                this.model.totalPaymentBill = this.trimRoundValue(this.model.totalPaymentBill + i.payment);
                this.model.totalOpenBalance = this.trimRoundValue(this.model.totalOpenBalance + i.openBalance);
                this.countSelected += 1;

                if (this.model.useExchangeRate) {
                    this.model.multiCurrencyTotalOpenBalance = this.trimRoundValue(this.model.multiCurrencyTotalOpenBalance + i.openBalanceInPaymentCurrency);
                    this.model.multiCurrencyTotalPaymentBill = this.trimRoundValue(this.model.multiCurrencyTotalPaymentBill + i.paymentInPaymentCurrency);
                    this.model.multiCurrencyTotalPaymentDue = this.trimRoundValue(this.model.multiCurrencyTotalPaymentDue + i.totalAmountInPaymentCurrency);
                    this.model.totalLossGainBill = this.trimRoundValue(this.model.totalLossGainBill + i.lossGain);
                }
            }
            else {
                i.payment = 0;
                i.multiCurrencyPayment = 0;
                i.amount = i.openBalance;
                i.multiCurrencyAmount = i.multiCurrencyOpenBalance;
                i.paymentInPaymentCurrency = 0;
                i.totalAmountInPaymentCurrency = i.openBalanceInPaymentCurrency;
                i.lossGain = 0;
            }
        }

    }

    onCheckVendorCreditChange(params: PayBillListDetail) {

        if (params.isCheck == true) {

            params.multiCurrencyPayment = params.multiCurrencyOpenBalance;

            if (this.model.useExchangeRate) {
                this.calculateLinePaymentWithExchange(params);
            }
            else {
                params.payment = params.openBalance;
            }

            params.amount = this.trimRoundValue(params.openBalance - params.payment);
            params.multiCurrencyAmount = 0;

        } else {
            params.payment = 0;
            params.multiCurrencyPayment = 0;
        }

        this.calculateSubtotalVendorCredit();
        this.calculateChange();
    }

    calculateSubtotalVendorCredit(): void {
        this.model.totalOpenBalanceVendorCredit = 0;
        this.model.totalPaymentVendorCredit = 0;
        this.model.totalPaymentDueVendorCredit = 0;

        this.model.multiCurrencyTotalOpenBalanceVendorCredit = 0;
        this.model.multiCurrencyTotalPaymentVendorCredit = 0;
        this.model.multiCurrencyTotalPaymentDueVendorCredit = 0;
        this.model.totalLossGainVendorCredit = 0;

        this.countSelectedVendorCredit = 0;

        for (let i of this.vendorCreditItems) {
            if (i.isCheck == true) {

                i.multiCurrencyPayment = i.multiCurrencyPayment && i.multiCurrencyPayment > 0 ? i.multiCurrencyPayment : i.multiCurrencyOpenBalance;
                i.multiCurrencyAmount = this.trimRoundValue(i.multiCurrencyOpenBalance - i.multiCurrencyPayment);

                if (this.model.useExchangeRate) this.calculateLinePaymentWithExchange(i);

                i.payment = i.payment && i.payment > 0 ? i.payment : i.openBalance;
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

                this.model.totalPaymentDueVendorCredit = this.trimRoundValue(this.model.totalPaymentDueVendorCredit + i.amount);
                this.model.totalPaymentVendorCredit = this.trimRoundValue(this.model.totalPaymentVendorCredit + i.payment);
                this.model.totalOpenBalanceVendorCredit = this.trimRoundValue(this.model.totalOpenBalanceVendorCredit + i.openBalance);

                this.countSelectedVendorCredit += 1;

                if (this.model.useExchangeRate) {
                    this.model.multiCurrencyTotalOpenBalanceVendorCredit = this.trimRoundValue(this.model.multiCurrencyTotalOpenBalanceVendorCredit + i.openBalanceInPaymentCurrency);
                    this.model.multiCurrencyTotalPaymentVendorCredit = this.trimRoundValue(this.model.multiCurrencyTotalPaymentVendorCredit + i.paymentInPaymentCurrency);
                    this.model.multiCurrencyTotalPaymentDueVendorCredit = this.trimRoundValue(this.model.multiCurrencyTotalPaymentDueVendorCredit + i.totalAmountInPaymentCurrency);
                    this.model.totalLossGainVendorCredit = this.trimRoundValue(this.model.totalLossGainVendorCredit + i.lossGain);
                }

            } else {
                i.payment = 0;
                i.amount = i.openBalance;
                i.multiCurrencyPayment = 0;
                i.multiCurrencyAmount = i.multiCurrencyOpenBalance;
                i.paymentInPaymentCurrency = 0;
                i.totalAmountInPaymentCurrency = i.openBalanceInPaymentCurrency;
                i.lossGain = 0;
            }
        }

        this.applyFIFO();
    }

    onBillPaymentChange(rowData: PayBillListDetail) {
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

    onVendorCreditPaymentChange(rowData: PayBillListDetail) {
        this.checkPaymentValueVendorCredit(rowData);
    }

    checkPaymentValueVendorCredit(item) {
        setTimeout(() => {
            if (item.payment > item.openBalance) {
                item.payment = item.openBalance;
            }
            for (let i of this.vendorCreditItems) {
                if (this.appSession.tenant.currency.code == i.multiCurrencyCode) {
                    i.multiCurrencyPayment = i.payment;
                }
            }

            this.calculateSubtotalVendorCredit();
            this.calculateChange();
        }, 1);
    }

    onBillMultiCurrencyPaymentChange(rowData: PayBillListDetail) {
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

    onVendorCreditMultiCurrencyPaymentChange(rowData: PayBillListDetail) {
        this.checkMultiPaymentVendorCreditValue();
    }

    checkMultiPaymentVendorCreditValue() {
        setTimeout(() => {
            for (let i of this.vendorCreditItems) {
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
                this.calculateSubtotalVendorCredit();
                this.calculateChange();
            }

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

    locationChange(id) {       
        this.locationId = id;
        this.filter.locations = [this.locationId];
        this.filter.vendors = null;
        this.filterSaction.updateModel("locations", this.filter.locations);        
        let obj = new FilterOption();
        obj.fromDate = new Date(this.filter.fromDate.toString());
        obj.toDate = new Date(this.filter.toDate.toString());
        obj.vendorList = this.filter.vendors;
        obj.locations = this.filter.locations;
        this.filterSubmit(obj);
    }

    updateStatus(status) {
        this.model.status = status;
    }

    private initVariable() {
        this.cols = [
            {
                columnTitle: this.l("Date"),
                columnLength: 110,
            },
            {
                columnTitle: this.l("DueDate"),
                columnLength: 110,
            },
            {
                columnTitle: this.l("Vendor"),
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
        this.multiCurrencyId = String(this.appSession.tenant.currencyId);
        this.symbolMultiCurrrency = this.appSession.tenant.currency.code;
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 6;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;

        this.model = new CreatePayBillInput();
        this.model.change = 0;
        this.model.totalPayment = 0;
        this.model.multiCurrencyTotalPayment = 0;
        this.model.totalPaymentVendorCredit = 0;
        this.model.totalPaymentBill = 0;
        this.model.multiCurrencyTotalPaymentVendorCredit = 0;
        this.model.multiCurrencyTotalPaymentBill = 0;
        this.model.reference = '';
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        this.monthDisplay = this.l("asOfToday");
        this.model.payBillDetail = [];
        this.model.fiFo = false;
        this.itemDetail = new Array<PayBillListDetail>();
        this.vendorCreditItems = new Array<PayBillListDetail>();
        this.filter = new GetListPayBillInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.filter.fromDate = moment("1970-01-01");
        this.filter.toDate = moment();
        this.status = this.l("Publish");
        this.model.status = 2;
        this.model.receiveFrom = 1;
        this.classId = String(this.appSession.tenant.classId);
        this.model.paymentAccountId = this.appSession.tenant.billPaymentAccountId;
        if (this.model.paymentAccountId) {
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.billPaymentAccount.accountCode,
                accountName: this.appSession.tenant.billPaymentAccount.accountName,
                id: this.appSession.tenant.billPaymentAccountId,
                item: this.appSession.tenant.billPaymentAccount
            };

            setTimeout(() => {
                if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
            }, 10);
            
        }
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.IsCurrency = this.IsMultiCurrency;
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId;
        }
    }

    expense() {
        this.expensePopupModal.show(this.model, this.model.payBillExpenseItem);
    }

    saveExpense(params) {
        if (params && params.length > 0) {
            this.model.payBillExpenseItem = params.map(x => {
                let result = PayBillExpenseItem.fromJS({
                    account: x.account,
                    accountId: x.accountId,
                    amount: x.amount,
                    creationTime: x.creationTime,
                    description: x.description,
                    id: x.id,
                    multiCurrencyAmount: x.multiCurrencyAmount,
                    isLossGain: x.isLossGain
                });
                return result;
            });
        }
        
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

    
    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        //let isValid = this.isValidCreditValue();
        this.checkPaymentDateWithTransaction();
        this.isValidCreditDate = this.getValidVendorCreditDate();
        this.validateChangeOfExpense = true;
        if (this.model.change != 0 && this.model.receiveFrom == 1) {
            let totalOfChange = 0;
            let totalMultiOfChange = 0;
            //check validate of add account expense list total must equal model.change
            if (this.model.payBillExpenseItem && this.model.payBillExpenseItem.length > 0) {
                this.model.payBillExpenseItem.map(x => {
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
        } else {
            this.validateChangeOfExpense = false;
        }

        this.validateMultiPayment = true;
        let validateTotalPayment = false;
        if (this.model.receiveFrom == 2) {
            validateTotalPayment = true;
            if (
                this.model.multiCurrencyTotalPaymentBill != this.model.multiCurrencyTotalPaymentVendorCredit ||
                this.model.totalPaymentBill != this.model.totalPaymentVendorCredit
            ) {
                this.validateMultiPayment = false;
            }
        } else if (this.model.totalPayment != null && this.model.totalPayment != 0) {
            validateTotalPayment = true;
        }


        if (form.valid && this.isValidPayDate.length == 0 && requireReference &&
            this.model.paymentAccountId && validateTotalPayment &&
            this.isValidCreditDate &&
            
            (this.countSelectedVendorCredit > 0 || this.countSelected > 0) && 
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
                              
                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 1 &&
                        s.locationId == this.locationId &&
                        s.permissionDate != undefined &&
                        orderDate.year() == s.permissionDate.year() &&
                        orderDate.month() == s.permissionDate.month() &&
                        orderDate.date() == s.permissionDate.date()
                    );

                if (days <= 0 && checks != undefined && checks.length) {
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

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.vendors = params.vendorList;
        this.filter.billIds = params.billList;
        this.filter.locations = params.locations;
          
        this.monthDisplay = params.monthSelected;
        this.loading = true;
        let creditInput = new ListVendorCreditInput({
            filter: this.filter.filter,
            vendors: this.filter.vendors,
            locations: this.filter.locations,
            maxResultCount: this.filter.maxResultCount,
            payBillId: null,
            skipCount: this.filter.skipCount,
            sorting: this.filter.sorting
        });

        let vendorCredit = this._vendorCreditService.find(creditInput);
        let bill = this._billService.getListBillForPayBill(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.vendors,
            this.filter.billIds,
            this.filter.locations,
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        );

        forkJoin(vendorCredit, bill).pipe(finalize(() => this.loading = false))
            .subscribe(x => {

                this.vendorCreditItems = x[0].items.map(x => {
                    let obj = PayBillListDetail.fromJS(
                        {
                            id: null,
                            isCheck: x.id == this.billId ? true : false,
                            dueDate: this.toLocalDate(x.dueDate),
                            date: this.toLocalDate(x.date),
                            billId: x.id,
                            accountId: x.accountId,
                            vendorId: x.vendorId,
                            vendor: x.vendor,
                            bill: BillSummaryPayBillOutput.fromJS({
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
                            multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                            multiCurrencyPayment: 0,
                            multiCurrencyAmount: x.multiCurrencyOpenBalance,
                            multiCurrencyCode: x.multiCurrencyCode,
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

                this.itemDetail = x[1].items.map(x => {
                    let obj = PayBillListDetail.fromJS(
                        {
                            id: null,
                            isCheck: x.id == this.billId ? true : false,
                            dueDate: this.toLocalDate(x.dueDate),
                            date: this.toLocalDate(x.date),
                            billId: x.id,
                            accountId: x.accountId,
                            vendorId: x.vendorId,
                            vendor: x.vendor,
                            bill: BillSummaryPayBillOutput.fromJS({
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
                            multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                            multiCurrencyPayment: 0,
                            multiCurrencyAmount: x.multiCurrencyOpenBalance,
                            multiCurrencyCode: x.multiCurrencyCode,
                            multiCurrencyId: x.multiCurrencyId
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

                      
                this.calculateSubtotalVendorCredit();

                if (this.model.fiFo && this.model.receiveFrom == 1) {
                    this.applyFIFO();
                }
                else {
                    this.calculateSubtotal();
                }

                this.calculateChange();
            });


    }

    updateAdanceFilter(params) {
        this.advanceFilter = params;
        if (params)
        {
            var id = this.locationId.toString();           
            this.filterSaction.updateModel("locations", [id]); 
        }
       
    }

    getAccountId(id: string) {
        this.model.paymentAccountId = id;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    //isValidCreditValue(): boolean {
    //    let creditAmount = this.vendorCreditObj ? this.vendorCreditObj.openBalance : 0;
    //   // let multCreditAmount = this.vendorCreditObj ? this.vendorCreditObj.multiCurrencyOpenBalance : 0;
    //    if ((this.model.receiveFrom == 2 && this.model.totalPayment > creditAmount)) {
    //        return false;
    //    } else {
    //        return true;
    //    }
    //}

    onDateChange() {

        this.checkPaymentDateWithTransaction();

        if (this.model.useExchangeRate) this.getExchanges();
    }

    checkPaymentDateWithTransaction() {
        this.isValidPayDate = [];
        for (let i of this.itemDetail) {
            var paymentDate = moment(this.date).format('YYYY-MM-DD');
            var billDate = moment(i.bill.date).format('YYYY-MM-DD');
            if (i.isCheck == true && paymentDate < billDate) {
                this.isValidPayDate.push({ transactionNo: i.bill.journalNo });
            }
        }
        for (let i of this.vendorCreditItems) {
            var paymentDate = moment(this.date).format('YYYY-MM-DD');
            var billDate = moment(i.bill.date).format('YYYY-MM-DD');
            if (i.isCheck == true && paymentDate < billDate) {
                this.isValidPayDate.push({ transactionNo: i.bill.journalNo });
            }
        }
       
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
       
        //let isValid = this.isValidCreditValue();
        this.checkPaymentDateWithTransaction();
        this.isValidCreditDate = this.getValidVendorCreditDate();
        this.validateChangeOfExpense = true;
        if (this.model.change != 0 && this.model.receiveFrom == 1) {
            let totalOfChange = 0;
            let totalMultiOfChange = 0;
            //check validate of add account expense list total must equal model.change
            if (this.model.payBillExpenseItem && this.model.payBillExpenseItem.length > 0) {
                this.model.payBillExpenseItem.map(x => {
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
        } else {
            this.validateChangeOfExpense = false;
        }

        this.validateMultiPayment = true;
        let validateTotalPayment = false;
        if (this.model.receiveFrom == 2) {
            validateTotalPayment = true;
            if (
                this.model.multiCurrencyTotalPaymentBill != this.model.multiCurrencyTotalPaymentVendorCredit ||
                this.model.totalPaymentBill != this.model.totalPaymentVendorCredit
            ) {
                this.validateMultiPayment = false;
            }
        } else if (this.model.totalPayment != null && this.model.totalPayment != 0) {
            validateTotalPayment = true;
        }


        if (form.valid && this.isValidPayDate.length == 0 && requireReference &&
            this.model.paymentAccountId && validateTotalPayment &&
            this.isValidCreditDate &&
            
            (this.countSelectedVendorCredit > 0 || this.countSelected > 0) && 
            !this.validateChangeOfExpense && this.validateMultiPayment 
        ) {
            this.confirm(this.model);
            if(this.isValidate == false){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    getVendorSelectedChangeFromFilter(params): void {
        this.filter.vendors = params;
        let obj = new FilterOption();
        obj.fromDate = new Date(this.filter.fromDate.toString());
        obj.toDate = new Date(this.filter.toDate.toString());
        obj.vendorList = this.filter.vendors;
        obj.billList = this.filter.billIds;
        this.filterSubmit(obj);
    }

    selectedVendorChange(params): void{
        // update model in filter component what ever vendor combo has change 
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        let obj = new FilterOption();
        obj.fromDate = new Date(this.filter.fromDate.toString());
        obj.toDate = new Date(this.filter.toDate.toString());
        obj.vendorList = this.filter.vendors;
        obj.billList = this.filter.billIds;
        this.filterSubmit(obj);
    }

    getVendorCredit(params) {
        this.vendorCreditId = params.value;
        this.vendorCreditObj = params.obj;
        this.vendorCreditDate = params.obj.date;
        this.multiCurrencyId = String(params.obj.multiCurrency.id);
        this.symbolMultiCurrrency = String(params.obj.multiCurrency.code);
        //console.log(params);
    }

    getValidVendorCreditDate(): boolean {
        if (this.model.receiveFrom == 2 && this.vendorCreditDate) {
            var paymentDate = moment(this.date).format('YYYY-MM-DD');
            var creditDate = moment(this.vendorCreditDate).format('YYYY-MM-DD');
            if (paymentDate < creditDate) {
                return false;
            }
        }
        return true;
    }

    save(form, bool) {
        this.saving = true;
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.multiCurrencyId = Number(this.multiCurrencyId);
        this.model.locationId = Number(this.locationId);
        this.model.paymentDate = moment(this.toUTCDate(this.date));
        this.model.classId = Number(this.classId);

        this.model.payBillDetail = [];
        this.itemDetail.map(x => {
            if (x.isCheck == true) {
                let obj = PayBillDetail.fromJS({
                    id: null,
                    dueDate: x.bill.dueDate,
                    billId: x.billId,
                    accountId: x.accountId,
                    vendorId: x.vendorId,
                    vendor: x.vendor,
                    openBalance: x.openBalance,
                    payment: x.payment,
                    totalAmount: x.amount,
                    multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                    multiCurrencyPayment: x.multiCurrencyPayment,
                    multiCurrencyTotalAmount: x.multiCurrencyAmount,
                    multiCurrencyCode: x.multiCurrencyCode,
                    multiCurrencyId: x.multiCurrencyId,
                    exchangeRate: x.exchangeRate,
                    lossGain: x.lossGain,
                    openBalanceInPaymentCurrency: x.openBalanceInPaymentCurrency,
                    paymentInPaymentCurrency: x.paymentInPaymentCurrency,
                    totalAmountInPaymentCurrency: x.totalAmountInPaymentCurrency
                });
                this.model.payBillDetail.push(obj);
            }
        });
        this.vendorCreditItems.map(x => {
            if (x.isCheck == true) {
                let obj = PayBillDetail.fromJS({
                    id: null,
                    dueDate: x.bill.dueDate,
                    vendorCreditId: x.billId,
                    accountId: x.accountId,
                    vendorId: x.vendorId,
                    vendor: x.vendor,
                    openBalance: x.openBalance,
                    payment: x.payment,
                    totalAmount: x.amount,
                    multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                    multiCurrencyPayment: x.multiCurrencyPayment,
                    multiCurrencyTotalAmount: x.multiCurrencyAmount,
                    multiCurrencyCode: x.multiCurrencyCode,
                    multiCurrencyId: x.multiCurrencyId,
                    exchangeRate: x.exchangeRate,
                    lossGain: x.lossGain,
                    openBalanceInPaymentCurrency: x.openBalanceInPaymentCurrency,
                    paymentInPaymentCurrency: x.paymentInPaymentCurrency,
                    totalAmountInPaymentCurrency: x.totalAmountInPaymentCurrency
                });
                this.model.payBillDetail.push(obj);
            }
        });

        this._payBillSevice.create(this.model)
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
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
    }

    deleteItem(index: number) {
        this.itemDetail.splice(index, 1);
        this.calculateSubtotal();
        if (this.itemDetail.length == 0) {
            this.hide = false;
        }
     
        this.calculateChange();
    }

    deleteItemVendorCredit(index: number) {
        this.vendorCreditItems.splice(index, 1);
        this.calculateSubtotalVendorCredit();
        if (this.vendorCreditItems.length == 0) {
            this.hide = false;
        }

        this.calculateChange();
    }

    paymentMethodChange(p) {
        if (p && p.obj) this.model.paymentAccountId = p.obj.accountId;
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

/**Custom class from service proxies */
export class PayBillListDetail extends PayBillDetailItemOutput {
    isCheck: boolean;
    totalPaid: number;
    date: moment.Moment;
    originalPayment: number;
    amountTobeSubstract: number;
    multiCurrencyOrginalPayment: number;
    multiCurrencyAmountTobeSubstract: number;
    multiCurrencyCode: string;
    multiCurrencyId: number;
    init(data?: any) {
        super.init(data);

        if (data) {
            this.multiCurrencyCode = data["multiCurrencyCode"];
            this.amountTobeSubstract = data["amountTobeSubstract"];
            this.originalPayment = data["originalPayment"];
            this.multiCurrencyAmountTobeSubstract = data["multiCurrencyAmountTobeSubstract"];
            this.multiCurrencyOrginalPayment = data["multiCurrencyOrginalPayment"];
            this.creationTime = data["creationTime"] ? moment(data["creationTime"].toString()) : <any>undefined;
            this.id = data["id"];
            this.isCheck = data["isCheck"];
            this.billId = data["billId"];
            this.bill = data["bill"] ? BillSummaryPayBillOutput.fromJS(data["bill"]) : <any>undefined;
            this.vendorCreditId = data["vendorCreditId"];
            this.vendorCredit = data["vendorCredit"] ? VendorCreditSummaryOutput.fromJS(data["vendorCredit"]) : <any>undefined;
            this.openBalance = data["openBalance"];
            this.payment = data["payment"];
            this.amount = data["amount"];
            this.accountId = data["accountId"];
            this.date = data["date"];
            this.totalPaid = data["totalPaid"];
            this.account = data["account"] ? ChartAccountSummaryOutput.fromJS(data["account"]) : <any>undefined;
            this.vendorId = data["vendorId"];
            this.vendor = data["vendor"] ? VendorSummaryOutput.fromJS(data["vendor"]) : <any>undefined;            
            this.multiCurrencyOpenBalance = data["multiCurrencyOpenBalance"];
            this.multiCurrencyPayment = data["multiCurrencyPayment"];
            this.multiCurrencyAmount = data["multiCurrencyAmount"];
            this.multiCurrencyId = data["multiCurrencyId"];
            this.exchangeRate = data['exchangeRate'];
            this.lossGain = data['lossGain'];
        }
    }

    static fromJS(data: any): PayBillListDetail {
        let result = new PayBillListDetail();
        result.init(data);
        return result;
    }

}
