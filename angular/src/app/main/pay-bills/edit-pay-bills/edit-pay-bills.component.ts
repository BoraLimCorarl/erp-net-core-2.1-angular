import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { FilterOption } from './../../shared/filter-saction.component';
import { vendorCreditCombo, VendorCreditComboComponent } from './../../shared/vendor-credit-combo.component';
import {
    ChartAccountDetailOutput, UpdatePayBillInput, PayBillServiceProxy,
    BillSummaryPayBillOutput, VendorSummaryOutput, EntityDtoOfGuid,
    BillServiceProxy, PayBillDetailOutput, GetListPayBillInput, PayBillDetail,
    UpdatePayBillInputReceiveFrom, VendorSummaryDetailOutput, MultiCurrencyDetailOutput, CurrencyDetailOutput, ListVendorCreditInput, VendorCreditServiceProxy, PayBillExpenseItem, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GetExchangeRateDto, ExChangeServiceProxy, FindExchangeInput, ExchangeLossGainDto
} from '@shared/service-proxies/service-proxies';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { FilterSactionComponent } from './../../shared/filter-saction.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { PayBillListDetail } from '../create-pay-bills/create-pay-bills.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { forkJoin } from 'rxjs';
import { ExpensePayBillModalComponent } from '../expense-popup/expense-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
@Component({
    selector: 'app-edit-pay-bills',
    templateUrl: './edit-pay-bills.component.html',
    styleUrls: ['./edit-pay-bills.component.css'],
    animations: [appModuleAnimation()]
})
export class EditPayBillsComponent extends AppComponentBase implements OnInit {

    @ViewChild('expensePopupModal') expensePopupModal: ExpensePayBillModalComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('vendorCredit') vendorCredit: VendorCreditComboComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('location') locationCombo: LocationComboComponent;

    chartOfAccountObj: ChartAccountCombo;
    vendorCreditObj: vendorCreditCombo;
    chartOfAccountId: string;
    accountId: string;
    displayVendorFilter: boolean = true;
    displayAdvanceFilter: boolean = true;
    advanceFilter: boolean;
    disableFromDate: boolean = true;
    countSelected: number = 0;
    disableToDate: boolean = true;
    originalTotalPayment: number = 0;
    filter: GetListPayBillInput;
    displayDateFilter: boolean = true;
    selectDefaultDateName: string = "thisMonth";
    itemDetail: Array<PayBillListDetail> = [];
    vendorCreditItems: Array<PayBillListDetail> = [];
    accountObj: ChartAccountDetailOutput;
    status: string = this.l("Draft");
    model: PayBillDetailOutput;
    modelEdit: UpdatePayBillInput;
    date: Date = new Date();
    classId: string = "";
    clearanceAccountId: string = "";
    isSubmitted: boolean = false;
    saving: boolean = false;
    isCheckAll: boolean = false;
    isCheckAllVendorCredit: boolean = false;
    hide: boolean = false;
    errorList = [];
    locationId: number;
    fifo: boolean = false;
    lockDate: Date = new Date();
    loadingBillInfo: boolean;
    vendorCreditId: string;
    loading: boolean = false;
    moreSetting: boolean = false;
    title: string;
    activeTap: number;
    isAccount: boolean;
    entity: EntityDtoOfGuid;
    symbol: string;
    innerHeight = 200;
    locationData: LocationCustomDto[] = [];
    checkBoxWidth = "40px";
    noWidth = "150px";
    multiCurrencyOriginalTotalPayment: number = 0;
    multiTotalPayment: number = 0;
    IsCurrency: boolean = false;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    payBillId: string;

    countSelectedVendorCredit: number = 0;
    vendorCreditParams: any;
    isAutoSequence: boolean = false;
    canPayByCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.canPayByCredit);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.canViewAccount);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.editExchangeRate);
    isValidPayDate: Array<any> = [];
    vendorCreditDate: moment.Moment;
    isValidCreditDate: boolean;
    requireReference: boolean;
    itemDetailCopy: PayBillListDetail[];
    itemVendorCreditDetailCopy: PayBillListDetail[];
    disableDisplayCombo: boolean;
    cols: any;
    currencySwitch: any;
    validateChangeOfExpense: boolean;
    validateMultiPayment: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");
    exchangeRates: GetExchangeRateDto[] = [];

    constructor(
        injector: Injector, private _payBillSevice: PayBillServiceProxy,
        private titleService: Title,
        private _billService: BillServiceProxy,
        private _vendorCreditService: VendorCreditServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private modalService: BsModalService,
        private _lockService: LockServiceProxy,
        private _route: ActivatedRoute
    ) {
        super(injector);
        this.payBillId = this._route.snapshot.params['id'];
        this.titleService.setTitle(this.l("EditPayBill") + this.corarlApp)
    }


    ngOnInit() {
        this.initVariable();
        this.advanceFilter = false;
        this.getDetail();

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
            if (!this.model.payBillExpenseItems) this.model.payBillExpenseItems = [];
            let lossGain = this.model.payBillExpenseItems.find(f => f.description == this.exchangeLossGainKey);
            
            if (this.model.multiCurrencyChange == 0 && this.model.change != 0) {

                if (!lossGain) {
                    lossGain = new PayBillExpenseItem();
                    lossGain.description = this.exchangeLossGainKey;
                    lossGain.accountId = this.appSession.tenant.exchangeLossAndGainId;
                    lossGain.account = this.appSession.tenant.exchangeLossAndGain;
                    lossGain.amount = this.model.change;
                    lossGain.multiCurrencyAmount = 0;
                    this.model.payBillExpenseItems.push(lossGain);
                }
                else {
                    lossGain.amount = this.model.change;
                    lossGain.multiCurrencyAmount = 0;
                }
            }
            else if (lossGain) {
                let totalMultiCurrencyChange = this.trimRoundValue(this.model.payBillExpenseItems.reduce(function (a, b) { return a + b.multiCurrencyAmount; }, 0));

                if (this.model.multiCurrencyChange != totalMultiCurrencyChange) {
                    this.model.payBillExpenseItems = this.model.payBillExpenseItems.filter(f => f.description != this.exchangeLossGainKey);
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
            if (item.multiCurrencyPayment > item.multiCurrencyOpenBalance) {
                item.multiCurrencyPayment = item.multiCurrencyOpenBalance;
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

    onBillMultiCurrencyPaymentChange(item: PayBillListDetail) {
        item.multiCurrencyAmountTobeSubstract = this.trimRoundValue(item.multiCurrencyPayment - item.multiCurrencyOrginalPayment);
        this.checkMultiPaymentValue();
    }

    checkMultiPaymentValue() {
        setTimeout(() => {
            
            for (let i of this.itemDetail) {
                if (i.isCheck == true) {
                    i.multiCurrencyAmount = this.trimRoundValue(i.multiCurrencyOpenBalance - i.multiCurrencyPayment);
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

    expense() {
        this.expensePopupModal.show(this.model, this.model.payBillExpenseItems);
    }

    saveExpense(params) {
        this.model.payBillExpenseItems = params;
    }

    private initVariable() {
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.multiCurrencyId = String(this.appSession.tenant.currencyId);
        this.symbolMultiCurrrency = this.appSession.tenant.currency.code;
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
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 6;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new PayBillDetailOutput();
        this.modelEdit = new UpdatePayBillInput();
        this.itemDetail = new Array<PayBillListDetail>();
        this.filter = new GetListPayBillInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.filter.fromDate = moment("1970-01-01");
        this.filter.toDate = moment();
        this.status = this.l("Draft");
        this.modelEdit.status = 1;
        this.modelEdit = new UpdatePayBillInput();
        this.vendorCreditObj = new vendorCreditCombo();
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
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
        this.isValidCreditDate = this.getValidVendorCreditDate();
        this.validateChangeOfExpense = true;
        if (this.model.change != 0 && this.modelEdit.receiveFrom == 1) {
            let totalOfChange = 0;
            let totalMultiOfChange = 0;
            //check validate of add account expense list total must equal model.change
            if (this.model.payBillExpenseItems && this.model.payBillExpenseItems.length > 0) {
                this.model.payBillExpenseItems.map(x => {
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
            if (this.model.paymentAccountId != null) {
                requireAccount = false;
            }
        } else {
            this.validateChangeOfExpense = false;
            if (this.model.paymentAccountId != null) {
                requireAccount = false;
            }
        }

        let validateTotalPayment = false;
        this.validateMultiPayment = true;
        if (this.modelEdit.receiveFrom == 2) {
            validateTotalPayment = true;
            requireAccount = false;
            if (​this.model.multiCurrencyTotalPaymentBill != this.model.multiCurrencyTotalPaymentVendorCredit ||
                this.model.totalPaymentBill != this.model.totalPaymentVendorCredit
            ) {
                this.validateMultiPayment = false;
            }
        } else if (this.model.totalPayment != null && this.model.totalPayment != 0 && this.modelEdit.receiveFrom == 1) {
            validateTotalPayment = true;
        }

        if (form.valid && this.isValidPayDate.length == 0 && requireReference &&
            !requireAccount && validateTotalPayment && this.isValidCreditDate &&
            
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
                let oldDate = moment(params.date);
                let olddays = oldDate.diff(lockDate, "days");
                
                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.payBillNo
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

    updateStatus(status) {
        this.modelEdit.status = status;
    }
    

    locationChange(id) {
        this.filter.vendors = null;
        this.filter.locations = [id];
        this.filterSaction.updateModel("locations", this.filter.locations);
        let obj = new FilterOption();
        obj.fromDate = new Date(this.filter.fromDate.toString());
        obj.toDate = new Date(this.filter.toDate.toString());
        obj.vendorList = this.filter.vendors;
        obj.locations = this.filter.locations;
        this.filterSubmit(obj);
    }

    private getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._payBillSevice.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.currencySwitch = x.multiCurrency.code;
                this.disableDisplayCombo = true;
                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                this.locationId = x.locationId;
                if (x.multiCurrency != null && this.IsMultiCurrency == true) {
                    this.multiCurrencyId = String(x.multiCurrency.id);
                    this.symbolMultiCurrrency = x.multiCurrency.code;
                }
                if (this.currency == x.multiCurrency.code) {
                    this.IsCurrency = false;
                }
                else {
                    this.IsCurrency = true;
                }
                //this.vendorCreditId = x.vendorCreditId;
                this.modelEdit.receiveFrom = x.receiveFrom == 1 ? UpdatePayBillInputReceiveFrom._1 : UpdatePayBillInputReceiveFrom._2;
                this.date = this.toLocalDate(x.paymentDate);
                this.lockDate = this.toLocalDate(x.paymentDate);
                this.classId = x.classId.toString();
                this.advanceFilter = false;
                //this.fifo = x.fiFo;

                
                this.multiTotalPayment = x.multiCurrencyTotalPayment;
                this.multiCurrencyOriginalTotalPayment = x.multiCurrencyTotalPayment;
                this.originalTotalPayment = x.totalPayment;
                this.isCheckAll = true;
                this.modelEdit.status = x.statusCode == 1 ? 1 : 2;
                this.filter.vendors = [];
                this.status = x.statusCode == 1 ? this.l("Draft") : this.l("Publish");

                x.payBillDetailItems.map(x => {
                    var found = this.filter.vendors.find(s => s == x.vendorId);
                    if (!found) {
                        this.filter.vendors.push(x.vendorId);
                    }
                    //assign map vendor combo
                    let vendorObj = VendorSummaryDetailOutput.fromJS({
                        accountId: x.vendor.accountId,
                        id: x.vendorId,
                        vendorCode: x.vendor.vendorCode,
                        vendorName: x.vendor.vendorName,
                    });
                    setTimeout(() => {
                        this.vendorCombo.addItem(vendorObj);
                    }, 10);

                    let obj = PayBillListDetail.fromJS(
                        {
                            id: x.id,
                            isCheck: true,
                            billId: x.billId,
                            vendorCreditId: x.vendorCreditId,
                            bill: x.bill || x.vendorCredit,
                            accountId: x.accountId,
                            vendorId: x.vendorId,
                            vendor: x.vendor,
                            vendorCredit: x.vendorCredit,
                            openBalance: x.openBalance,
                            payment: x.payment,
                            originalPayment: x.payment,
                            //totalPaid: x.totalPaid,
                            amount: x.amount,
                            multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                            multiCurrencyPayment: x.multiCurrencyPayment,
                            multiCurrencyOrginalPayment: x.multiCurrencyPayment,
                            multiCurrencyAmount: x.multiCurrencyAmount,
                            //multiCurrencyCode: x.bill ? x.bill.multiCurrency.code : x.vendorCredit.multiCurrency.code,
                            multiCurrencyCode: x.multiCurrencyCode,
                            multiCurrencyId: x.multiCurrencyId,
                            exchangeRate: x.exchangeRate,
                            lossGain: x.lossGain,
                            paymentInPaymentCurrency: x.paymentInPaymentCurrency,
                            openBalanceInPaymentCurrency: x.openBalanceInPaymentCurrency,
                            totalAmountInPaymentCurrency: x.totalAmountInPaymentCurrency
                        }
                    );

                    if (x.billId) {
                        this.itemDetail.push(obj);
                    } else if (x.vendorCreditId) {
                        this.vendorCreditItems.push(obj);
                    }
                });

                if (x.receiveFrom == 1) {
                    this.chartOfAccountObj = {
                        accountCode: x.paymentAccount.accountCode,
                        accountName: x.paymentAccount.accountName,
                        id: x.paymentAccount.id,
                        item: x.paymentAccount
                    };

                    setTimeout(() => {
                        if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
                    }, 10);
                }

                this.countSelected = this.itemDetail.length;
                this.countSelectedVendorCredit = this.vendorCreditItems.length;
                this.itemDetailCopy = Object.assign([], this.itemDetail);
                this.itemVendorCreditDetailCopy = Object.assign([], this.vendorCreditItems);
                
            });

    }

    filterSubmit(params: FilterOption) {
        this.loading = true;
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.loadingBillInfo = true;
        this.filter.vendors = params.vendorList;
        this.filter.billIds = params.billList;
        this.filter.locations = params.locations;
        //this.model.multiCurrencyTotalOpenBalance = 0;
        //this.model.multiCurrencyTotalPayment = 0;
        // this.model.multiCurrencyTotalPaymentDue = 0; 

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
            .subscribe(y => {
                this.itemDetail = [];
                let vendorCreditItems = y[0].items.map(x => {
                    let obj = PayBillListDetail.fromJS(
                        {
                            //isCheck: true,
                            dueDate: this.toLocalDate(x.dueDate),
                            date: this.toLocalDate(x.date),
                            vendorCreditId: x.id,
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

                let itemDetail = y[1].items.map(x => {
                    let obj = PayBillListDetail.fromJS(
                        {
                            //isCheck: true,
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
                            multiCurrencyId: x.multiCurrencyId,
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

                /********************************************
                 * compare to the original one from get detail
                 * by filter vendor if the result is existing
                 * in original then keep there 
                 *********************************************/
                let listBillItems = [];
                let listVendorCreditItems = [];
                if (this.filter.vendors && this.filter.vendors.length > 0) {
                    for (let row of this.itemDetailCopy) {
                        var contain = this.filter.vendors.find(t => t == row.vendorId);
                        if (contain) {
                            listBillItems.push(row);
                        }
                    }
                    for (let row of this.itemVendorCreditDetailCopy) {
                        var contain = this.filter.vendors.find(t => t == row.vendorId);
                        if (contain) {
                            listVendorCreditItems.push(row);
                        }
                    }
                } else {
                    listBillItems = this.itemDetailCopy;
                    listVendorCreditItems = this.itemVendorCreditDetailCopy;
                }
                this.itemDetail = this.mergeArrayNoneDuplicate(listBillItems, itemDetail, "billId", "billId");
                this.vendorCreditItems = this.mergeArrayNoneDuplicate(listVendorCreditItems, vendorCreditItems, "vendorCreditId", "vendorCreditId");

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

    deleteItemVendorCredit(index: number) {
        this.vendorCreditItems.splice(index, 1);
        this.calculateSubtotalVendorCredit();
        this.model.multiCurrencyTotalPayment = 0;
        this.calculateChange();
    }

    deleteItem(index: number) {
        this.itemDetail.splice(index, 1);
        this.calculateSubtotal();
        this.model.multiCurrencyTotalPayment = 0;
        //if (this.itemDetail.length == 0) {
        //    this.hide = false;
        //}
        this.calculateChange();
    }

    updateAdanceFilter(params) {
        this.advanceFilter = params;
        if (params) {
            var id = this.locationId.toString();
            this.filterSaction.updateModel("locations", [id]);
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

    selectedVendorChange(params): void {
        // update model in filter component what ever vendor combo has change 
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        let obj = new FilterOption();
        obj.fromDate = new Date(this.filter.fromDate.toString());
        obj.toDate = new Date(this.filter.toDate.toString());
        obj.vendorList = this.filter.vendors;
        obj.billList = this.filter.billIds;
        this.filterSubmit(obj);
    }

    getAccountId(id: string) {
        this.model.paymentAccountId = id;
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
        let requireAccount = true;
        this.checkPaymentDateWithTransaction();
        this.isValidCreditDate = this.getValidVendorCreditDate();
        this.validateChangeOfExpense = true;
        if (this.model.change != 0 && this.modelEdit.receiveFrom == 1) {
            let totalOfChange = 0;
            let totalMultiOfChange = 0;
            //check validate of add account expense list total must equal model.change
            if (this.model.payBillExpenseItems && this.model.payBillExpenseItems.length > 0) {
                this.model.payBillExpenseItems.map(x => {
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
            if (this.model.paymentAccountId != null) {
                requireAccount = false;
            }
        } else {
            this.validateChangeOfExpense = false;
            if (this.model.paymentAccountId != null) {
                requireAccount = false;
            }
        }

        let validateTotalPayment = false;
        this.validateMultiPayment = true;
        if (this.modelEdit.receiveFrom == 2) {
            validateTotalPayment = true;
            requireAccount = false;
            if (​this.model.multiCurrencyTotalPaymentBill != this.model.multiCurrencyTotalPaymentVendorCredit ||
                this.model.totalPaymentBill != this.model.totalPaymentVendorCredit
            ) {
                this.validateMultiPayment = false;
            }
        } else if (this.model.totalPayment != null && this.model.totalPayment != 0 && this.modelEdit.receiveFrom == 1) {
            validateTotalPayment = true;
        }

        if (form.valid && this.isValidPayDate.length == 0 && requireReference &&
            !requireAccount && validateTotalPayment && this.isValidCreditDate &&
            
            (this.countSelectedVendorCredit > 0 || this.countSelected > 0) &&
            !this.validateChangeOfExpense && this.validateMultiPayment
        ) {
            this.confirm(this.model);
            if(this.isValidate == false ){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    getValidVendorCreditDate(): boolean {
        if (this.modelEdit.receiveFrom == 2 && this.vendorCreditDate) {
            var paymentDate = moment(this.date).format('YYYY-MM-DD');
            var creditDate = moment(this.vendorCreditDate).format('YYYY-MM-DD');
            if (paymentDate < creditDate) {
                return false;
            }
        }
        return true;
    }

    //isValidCreditValue(): boolean {
    //    let isValid = false;
    //    //if (this.modelEdit.receiveFrom == 2) {
    //    //    let original = 0;
    //    //    let multiOriginal = 0;
    //    //    if (this.vendorCreditId == this.model.vendorCreditId) {//check if it is same ID of vendor credit 
    //    //        original = this.originalTotalPayment;
    //    //        multiOriginal = this.multiCurrencyOriginalTotalPayment;
    //    //    }
    //    //    let totalAmount = this.model.totalPayment - original;
    //    //    let openBalance = this.model.vendorCredit ? this.model.vendorCredit.openBalance : 0;

    //    //    let multiTotalAmount = this.model.multiCurrencyTotalPayment - multiOriginal;
    //    //    let multiOpenBalance = this.model.vendorCredit ? this.model.multiCurrencyTotalOpenBalance : 0;

    //    //    if (totalAmount > openBalance || multiTotalAmount > multiOpenBalance) {
    //    //        isValid = true;
    //    //    }
    //    //}
    //    if (this.modelEdit.receiveFrom == 2 && isValid) {
    //        return false;
    //    } else {
    //        return true;
    //    }
    //}

    //checkBillInfo() {
    //    this.modelEdit.payBillDetail = [];
    //    this.itemDetail.map(x => {
    //        if (x.isCheck == true) {
    //            let obj = PayBillDetail.fromJS({
    //                id: x.id,
    //                dueDate: x.bill.dueDate,
    //                billId: x.billId,
    //                accountId: x.accountId,
    //                vendorId: x.vendorId,
    //                vendor: x.vendor,
    //                openBalance: x.openBalance,
    //                payment: x.payment,
    //                totalAmount: x.amount,
    //                multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
    //                multiCurrencyPayment: x.multiCurrencyPayment,
    //                multiCurrencyTotalAmount: x.multiCurrencyAmount,
    //                multiCurrencyCode: x.multiCurrencyCode,
    //                multiCurrencyId: x.multiCurrencyId
    //            });
    //            this.modelEdit.payBillDetail.push(obj);
    //        }
    //    });
    //}

    save(form, bool) {
        this.saving = true;
        this.modelEdit.paymentNo = this.model.payBillNo;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.multiCurrencyId = Number(this.multiCurrencyId);

        this.modelEdit.multiCurrencyChange = this.model.multiCurrencyChange;
        this.modelEdit.change = this.model.change;

        this.modelEdit.multiCurrencyTotalPayment = this.model.multiCurrencyTotalPayment;
        

        this.modelEdit.classId = this.model.classId;
        this.modelEdit.fiFo = this.modelEdit.receiveFrom == 1 ? this.model.fiFo : false;
        
        this.modelEdit.memo = this.model.memo;
        //if (this.modelEdit.receiveFrom == 2) {
        //    this.modelEdit.paymentAccountId = this.vendorCreditParams ? (this.vendorCreditParams.accountId ? this.vendorCreditParams.accountId : this.model.paymentAccountId) : this.model.paymentAccountId;
        //} else {
        //    this.modelEdit.paymentAccountId = this.model.paymentAccountId;
        //}
        this.modelEdit.paymentAccountId = this.model.paymentAccountId;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.totalOpenBalance = this.model.totalOpenBalance;
        this.modelEdit.totalOpenBalanceVendorCredit = this.model.totalOpenBalanceVendorCredit;
        this.modelEdit.totalPayment = this.model.totalPayment;
        this.modelEdit.multiCurrencyTotalPayment = this.model.multiCurrencyTotalPayment;
        this.modelEdit.totalPaymentBill = this.model.totalPaymentBill;
        this.modelEdit.multiCurrencyTotalPaymentBill = this.model.multiCurrencyTotalPaymentBill;
        this.modelEdit.totalPaymentVendorCredit = this.model.totalPaymentVendorCredit;
        this.modelEdit.multiCurrencyTotalPaymentVendorCredit = this.model.multiCurrencyTotalPaymentVendorCredit;
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.totalPaymentDue = this.model.totalPaymentDue;
        this.modelEdit.paymentDate = moment(this.toUTCDate(this.date));
        this.modelEdit.change = this.model.change;
        this.modelEdit.multiCurrencyChange = this.model.multiCurrencyChange;
        this.modelEdit.paymentMethodId = this.model.paymentMethodId;
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.modelEdit.exchangeRate = this.model.exchangeRate;
        this.modelEdit.exchangeLossGain = this.model.exchangeLossGain;
        this.modelEdit.multiCurrencyTotalOpenBalance = this.model.multiCurrencyTotalOpenBalance;
        this.modelEdit.multiCurrencyTotalPaymentDue = this.model.multiCurrencyTotalPaymentDue;
        this.modelEdit.multiCurrencyTotalOpenBalanceVendorCredit = this.model.multiCurrencyTotalOpenBalanceVendorCredit;
        this.modelEdit.multiCurrencyTotalPaymentDueVendorCredit = this.model.multiCurrencyTotalPaymentDueVendorCredit;

        this.modelEdit.payBillExpenseItem = [];
        if (this.model.payBillExpenseItems && this.model.payBillExpenseItems.length > 0) {
            this.model.payBillExpenseItems.map(f => {
                let result = PayBillExpenseItem.fromJS({
                    account: f.account,
                    accountId: f.accountId,
                    amount: f.amount,
                    creationTime: f.creationTime,
                    description: f.description,
                    id: f.id,
                    multiCurrencyAmount: f.multiCurrencyAmount,
                    isLossGain: f.isLossGain
                });
                this.modelEdit.payBillExpenseItem.push(result);
            });
        }
        this.modelEdit.payBillDetail = [];
        this.itemDetail.map(x => {
            if (x.isCheck == true) {
                let obj = PayBillDetail.fromJS({
                    id: x.id,
                    dueDate: x.bill.dueDate,
                    billId: x.billId,
                    accountId: x.accountId,
                    vendorId: x.vendorId,
                    vendor: x.vendor,
                    openBalance: x.openBalance,
                    payment: x.payment,
                    totalAmount: x.amount,
                    amountToBeSubstract: x.originalPayment ? x.payment - x.originalPayment : 0,
                    multiCurrencyAmountToBeSubstract: x.multiCurrencyOrginalPayment ? x.multiCurrencyPayment - x.multiCurrencyOrginalPayment : 0,
                    multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                    multiCurrencyPayment: x.multiCurrencyPayment,
                    multiCurrencyTotalAmount: x.multiCurrencyAmount,
                    multiCurrencyId: x.multiCurrencyId,
                    exchangeRate: x.exchangeRate,
                    lossGain: x.lossGain,
                    openBalanceInPaymentCurrency: x.openBalanceInPaymentCurrency,
                    paymentInPaymentCurrency: x.paymentInPaymentCurrency,
                    totalAmountInPaymentCurrency: x.totalAmountInPaymentCurrency
                });
                this.modelEdit.payBillDetail.push(obj);
            }
        });
        this.vendorCreditItems.map(x => {
            if (x.isCheck == true) {
                let obj = PayBillDetail.fromJS({
                    id: x.id,
                    dueDate: x.bill.dueDate,
                    vendorCreditId: x.vendorCreditId,
                    accountId: x.accountId,
                    vendorId: x.vendorId,
                    vendor: x.vendor,
                    openBalance: x.openBalance,
                    payment: x.payment,
                    totalAmount: x.amount,
                    amountToBeSubstract: x.originalPayment ? x.payment - x.originalPayment :0,
                    multiCurrencyOpenBalance: x.multiCurrencyOpenBalance,
                    multiCurrencyPayment: x.multiCurrencyPayment,
                    multiCurrencyTotalAmount: x.multiCurrencyAmount,
                    multiCurrencyAmountToBeSubstract: x.multiCurrencyOrginalPayment ? x.multiCurrencyPayment - x.multiCurrencyOrginalPayment : 0,
                    multiCurrencyId: x.multiCurrencyId,
                    exchangeRate: x.exchangeRate,
                    lossGain: x.lossGain,
                    openBalanceInPaymentCurrency: x.openBalanceInPaymentCurrency,
                    paymentInPaymentCurrency: x.paymentInPaymentCurrency,
                    totalAmountInPaymentCurrency: x.totalAmountInPaymentCurrency
                });
                this.modelEdit.payBillDetail.push(obj);
            }
        });
        
        this._payBillSevice.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });;
    }

    private reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.initVariable();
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

