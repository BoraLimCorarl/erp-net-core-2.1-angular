import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    CustomerCreditServiceProxy, CAddress as Address, CreateCustomerCreditInput,
    CustomerCreditDetailOutput, ChartAccountDetailOutput, CustomerCreditDetailInput, MultiCurrencyDetailOutput, ItemIdsListInput, ItemServiceProxy, GetListItemIssueInput, ItemIssueServiceProxy, ItemIssueSummaryOutput, ItemReceiptCustomerCreditServiceProxy, ItemReceiptCusotmerCreditSummaryOutput, CustomerSummaryOutput, ChartAccountSummaryOutput, CustomerSummaryDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CreateOrUpdateExchangeInput, ExChangeServiceProxy, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';

import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { CustomerCreditEditPopupComponent } from '@app/main/customer-credits/edit-popup/customer-credit-edit-popup.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/primeng';
import { ViewItemIssueSaleComponent } from '@app/main/customer-credits/view-item-issue-sale/view-item-issue-sale.component';
import { ViewItemReceiptCustomerCreditComponent } from '@app/main/customer-credits/view-item-receipt-customer-credit-popup/view-item-receipt-customer-credit-popup.component';
import { DATE } from 'ngx-bootstrap/chronos/units/constants';
import { SwitchViewReceiptComponent } from '@app/main/customer-credits/switch-view -receipt-customer-credit/switch-view-receipt.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./../customer-credits.component.css'],
    animations: [appModuleAnimation()]
})
export class CustomerCreditCreateComponent extends AppComponentBase implements OnInit {

    canItemIssueSale: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.getItemIssueSale);
    canItemReceiptCustomerCredit: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.getItemReceiptCustomerCredit);

    canEditQty: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditQty);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.customerCreditChooseAccounts);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.editExchangeRate);
    @ViewChild('chartOfAccountInfo') chartOfAccountInfo: ChartAccountComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('customerCreditEditItem') editModal: CustomerCreditEditPopupComponent;
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('viewItemIssueSaleModal') viewItemIssueSaleModal: ViewItemIssueSaleComponent;
    @ViewChild('viewItemItemReceiptCustomerCreditModal') viewItemItemReceiptCustomerCreditModal: ViewItemReceiptCustomerCreditComponent;
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    @ViewChild('switchViewReceiptComponent') switchViewReceiptComponent: SwitchViewReceiptComponent;
    status: string = this.l("Publish");
    chartOfAccountObj: ChartAccountCombo;
    isSubmitted: boolean = false;
    hide: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    errorList = [];
    date: Date = new Date();
    dueDate: Date = new Date();
    customers: Array<string>;
    activeTap: number;
    locationId: number;
    isDisabled: boolean = false;
    disabledItem: boolean = false;
    disabledCustomer: boolean = false;
    totalItemReceipt: number = 0;
    classId: string = "";
    isCustomerCredit: boolean;
    itemObj: any;
    itemId: string;
    index: number;
    receiveFrom: string;
    qty: number;
    Iscurrency: boolean = false;
    itemList: CustomerCreditDetailInput[];
    itemIssueListItem: ItemIssueSummaryOutput[];
    itemIssueVendorCreditListItem: ItemReceiptCusotmerCreditSummaryOutput[];
    model: CreateCustomerCreditInput;
    loadingOrder: boolean = false;
    chartOfAccountId: string;
    accountId: string;
    accountObj: ChartAccountDetailOutput;
    disableAutoConvert: boolean;
    receiveDate: Date;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    locationIds: any;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    itemReceiptInput: GetListItemIssueInput;
    hideMultiCurrency: boolean;
    
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");

    constructor(
        injector: Injector,
        private _customerCreditService: CustomerCreditServiceProxy,
        private _itemReceiptCusotmerSevice: ItemReceiptCustomerCreditServiceProxy,
        private _itemService: ItemServiceProxy,
        private _itemIssueService: ItemIssueServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateCustomerCredit") + this.corarlApp);
    }


    get displayExchangeRate(): string {
        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.bid : this.model.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.multiCurrencyId && +this.multiCurrencyId != this.model.currencyId;
    }

    getExchange() {
        this.loadingOrder = true;
        this._exchangeService.getExchangeRate(moment(this.date), +this.multiCurrencyId, this.model.currencyId)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe((result) => {
                this.model.exchangeRate = result;

                this.calculateExchange();
            });
    }


    private calculateExchange() {

        if (!this.showExchangeRate) return;

        let rate = 1;
        if (this.model.exchangeRate) rate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.bid : this.model.exchangeRate.ask;

        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.itemList) {

            let unitCost = this.trimRoundValueUnitCost(i.multiCurrencyUnitCost * rate);
            i.unitCost = unitCost;

            let subTotal = this.trimRoundValue(i.qty * i.unitCost);
            let totaldiscount = this.trimRoundValue((subTotal * i.discountRate) / 100);

            i.total = this.trimRoundValue(subTotal - totaldiscount);// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = this.trimRoundValue(i.total * taxRate);//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
    }

    validateExchangeRate(): boolean {
        if (this.showExchangeRate && (!this.model.exchangeRate || !this.model.exchangeRate.id)) {
            this.message.error(this.l("IsRequired", this.l("ExchangeRate")));

            return true;
        }

        return false;
    }

    updateStatus(status) {
        this.model.status = status;
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [7];
        this.getLockTransaction();     
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }

    referenceSameAsGoodsMovement(): boolean {
        return this.model.receiveFrom != 10 ||
            this.appSession.tenant.invoiceSetting == undefined ||
            this.appSession.tenant.invoiceSetting.referenceSameAsGoodsMovement;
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
        if (form.valid && this.classId && this.locationId &&
            this.model.accountId && this.model.customerId &&
            this.itemList.length > 0 && requireReference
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
                let days = orderDate.diff(lockDate, "days");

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

    locationChange(id) {
      
        this.model.customerId = undefined;
        this.locationIds = [id];
          
        const self = this;

        setTimeout(() => {
            //self.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
            self.customerCombo.filterCustomer("");
        }, 10);

        if (this.activeTap == 0) {
            let itemInput = new ItemIdsListInput();
            itemInput.date = moment(this.date);
            itemInput.locations = this.locationIds;
            itemInput.itemIds = [];
            this.itemList.map(x => {
                x.lotId = null;
                itemInput.itemIds.push(x.itemId);
            });

            this._itemService.checkItemExist(itemInput)
                .subscribe(x => {
                    let existItem = [];
                    x.forEach(x => {
                        var index = this.itemList.findIndex(t => t.itemId === x.id);
                        if (index >= 0) {
                            existItem.push(this.itemList[index]);
                        }
                    });
                    this.itemList = existItem;
                });
        }

    }
    initVariable() {
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;

        if (this.IsMultiCurrency) {

            this.hideMultiCurrency = true;
            this.multiCurrencyId = String(this.appSession.tenant.currencyId);
            this.symbolMultiCurrrency = this.currency;
        }
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 9;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.itemIssueVendorCreditListItem = Array<ItemReceiptCusotmerCreditSummaryOutput>();
        this.itemIssueListItem = Array<ItemIssueSummaryOutput>();
        this.requireReference = checkerAutoNo.requireReference;
        this.qty = 1;
        this.itemReceiptInput = new GetListItemIssueInput();
        this.model = new CreateCustomerCreditInput();
        this.receiveDate = new Date();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.model.subTotal = 0;
        this.model.receiveFrom = 1;
        this.receiveFrom = this.l("None");
        this.model.reference = "";
        this.model.itemReceiptReference = "";
        this.model.tax = 0;
        this.activeTap = 1;
        this.model.status = 2;
        this.status = this.l("Publish");
        this.model.total = 0;
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<CustomerCreditDetailInput>();
        this.classId = String(this.appSession.tenant.classId);
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = (this.appSession.tenant.defaultUserLocationId);
        } else if (this.appSession.tenant.locationId) {
            this.locationId = (this.appSession.tenant.locationId);
        }
        this.locationIds = this.locationId ? [this.locationId] : [];

        this.disableAutoConvert = this.appSession.tenant.autoPostCustomerCredit;
        if (this.disableAutoConvert == true) {
            this.model.convertToItemReceipt = true;
        }
    }

    switchAccount(number: number) {
        if (this.activeTap == number) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherTap'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        //this.staticTabs.tabs[number].active = true;
                        this.activeTap = number;
                        this.itemList = [];
                        this.receiveFrom = this.l("None");
                        this.model.subTotal = 0;
                        this.model.tax = 0;
                        this.model.total = 0;
                        this.model.convertToItemReceipt = this.activeTap == 0 && this.disableAutoConvert;
                    } else {
                        //this.staticTabs.tabs[number == 1 ? 0 : 1].active = true;
                    }
                }
            );
        } else {
            this.activeTap = number;
            this.model.convertToItemReceipt = this.activeTap == 0 && this.disableAutoConvert;
        }
    }

    getCustomerObjChange(params) {
        if (params) {
            this.model.customerId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();

            this.chartOfAccountObj = {
                accountCode: params.obj.account ? params.obj.account.accountCode : "",
                accountName: params.obj.account ? params.obj.account.accountName : "",
                id: params.obj.account ? params.obj.account.id : "",
                item: params.obj.account
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.accountId = params.obj.accountId;
        } else {
            this.model.customerId = undefined;
        }

    }

    getAccountId(id: string) {
        this.model.accountId = id;
    }

    selectedAccount(params) {
        this.accountObj = params instanceof Object ? params.item : null;
    }

    addAccount() {
        if (!this.accountObj || !this.accountObj.accountName) return;
        let obj = CustomerCreditDetailInput.fromJS({
            id: null,
            itemId: null,
            item: null,
            lotId: null,
            description: this.accountObj.description,
            taxId: this.accountObj.tax.id,
            tax: this.accountObj.tax,
            qty: this.qty,
            unitCost: 1,
            multiCurrencyUnitCost: 1,
            discountRate: 0,
            total: this.qty * 1,
            accountId: this.accountObj.id,
            account: this.accountObj
        });
        this.itemList.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        this.accountObj = new ChartAccountDetailOutput();
        this.accountId = "";
        this.chartOfAccountInfo.clearSelected();
    }


    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    journalSelected($event) {
        this.status = $event;
    }
    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/

    switchViewReceipt(receiveFrom: number) {
        let selected: any[] = [];
        this.itemList.map(m => {
            if (m.itemBatchNos && m.itemBatchNos.length) {
                m.itemBatchNos.map(b => selected.push({ id: m.itemIssueSaleItemId, batchNoId: b.batchNoId }));
            }
            else {
                selected.push({ id: m.itemIssueSaleItemId, batchNoId: undefined });
            }
        });

        this.switchViewReceiptComponent.show(receiveFrom, selected, "", "", false, this.locationId, this.model.customerId);       
    }


    //addItem(params) {
    //    if (!params || params.length == 0) {
    //        return;
    //    }

    //    if (this.model.receiveFrom == 1) {
    //        let accId, acc;
    //        accId = this.appSession.tenant.itemIssueVendorCreditId;
    //        acc = this.appSession.tenant.itemIssueVendorCredit;
    //        for (let i of params) {
    //            let obj = VendorCreditDetailInput.fromJS({
    //                id: null,
    //                itemId: i.id,
    //                item: i,
    //                description: "",
    //                taxId: i.purchaseTaxId,
    //                tax: i.purchaseTax,
    //                qty: this.qty,
    //                unitCost: i.purchaseCost ? i.purchaseCost : 0,
    //                multiCurrencyUnitCost: 0,
    //                discountRate: 0,
    //                total: i.purchaseCost,
    //                accountId: i.purchaseAccountId,
    //                account: i.purchaseAccount,
    //                fromLotId: i.lotId,
    //                purchaseCost: null,

    //            });
    //            this.itemList.push(obj);
    //        }

    //        this.calculateTotalItem();
    //        this.calculateMultiCurrencyTotalItem();
    //        this.itemId = null;
    //        this.itemObj = null;
    //        this.qty = 1;
    //    }
    //    else if (this.model.receiveFrom == 9) {
    //        var id = params[0].id;
    //        this.isDisabled = true;
    //        this.addItemFromItemIssueVendorCredit(id);
    //    }
    //    else if (this.model.receiveFrom == 12) {
    //        var id = params[0].itemReceiptId;
    //        this.addItemFromReceipt(id, params);
    //    }

    //}

    addItem(params) {
        if (!params || params.length == 0) {
            return;
        }

        if (this.model.receiveFrom == 1) {
            //let accId, acc;
            //if (params.itemType.name == "Service") {
            //    accId = params.saleAccountId;
            //    acc = params.saleAccount;
            //} else {
            //    accId = params.saleAccountId;
            //    acc = params.saleAccount;
            //}
            for (var i of params) {
                let obj = CustomerCreditDetailInput.fromJS({
                    id: null,
                    itemId: i.id,
                    item: i,
                    description: "",
                    taxId: i.saleTaxId,
                    tax: i.saleTax,
                    qty: this.qty,
                    unitCost: i.salePrice ? i.salePrice : 0,
                    multiCurrencyUnitCost: 0,
                    discountRate: 0,
                    total: i.salePrice,
                    accountId: i.saleAccountId,
                    account: i.saleAccount,
                    salePrice: null,
                    useBatchNo: i.useBatchNo,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration,
                });
                this.itemList.push(obj);
            }
            this.disabledItem = false;
            this.calculateTotalItem();
            this.calculateMultiCurrencyTotalItem();
            this.itemId = null;
            this.itemObj = null;
        }

        else if (this.model.receiveFrom == 10) {
            var id = params[0].id;
            this.isDisabled = true;
            this.addItemFromItemIssueVendorCredit(id);
        }
        else if (this.model.receiveFrom == 11) {
            var id = params[0].itemIssueSaleId;
            this.addItemFromIssueSale(id, params);
        }

    }


    getMultiCurrencyChangeObj(params) {

        this.hideMultiCurrency = false;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;

        if (this.currency == params.obj.code) {

            this.hideMultiCurrency = true;
            this.Iscurrency = false;
        }
        else {
            this.Iscurrency = true;
        }

        if (this.showExchangeRate) this.getExchange();
    }
    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);

        this.isCustomerCredit = this.model.receiveFrom == 10;

        this.editModal.show(obj, params.itemIssueSaleId, params.orderNumber ? true : false, this.symbolMultiCurrrency, this.IsMultiCurrency, Number(this.locationId), this.isCustomerCredit, this.model.useExchangeRate);
        this.index = index;
    }

    updateItem(params: CustomerCreditDetailInput, index) {
        let obj = CustomerCreditDetailInput.fromJS({
            id: params.id,
            itemId: params.itemId,
            lotId: this.activeTap != 1 ? params.lotId : null,
            lotDetail: params.lotDetail,
            item: params.item,
            description: params.description,
            taxId: params.taxId,
            tax: params.tax,
            qty: params.qty,
            unitCost: params.unitCost,
            discountRate: params.discountRate,
            total: params.total,
            accountId: params.accountId,
            account: params.account,
            multiCurrencyUnitCost: params.multiCurrencyUnitCost,
            multiCurrencyTotal: params.multiCurrencyTotal,
            useBatchNo: params.useBatchNo,
            itemBatchNos: params.itemBatchNos,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });
        this.itemList[this.index] = obj;
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }

    deleteItem(index: number) {
        this.itemList.splice(index, 1);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        if (this.itemList.length == 0) {
            this.disabledCustomer = false;
            this.hide = false;
        }
    }

    private calculateTotalItem() {
        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.itemList) {
            let subTotal = i.qty * i.unitCost;
            let totaldiscount = (subTotal * i.discountRate) / 100;

            i.total = subTotal - totaldiscount;// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = i.total * taxRate;//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
    }

    private calculateMultiCurrencyTotalItem() {
        this.model.multiCurrencySubTotal = 0;
        this.model.multiCurrencyTax = 0;
        for (let i of this.itemList) {
            let multisubTotal = i.qty * i.multiCurrencyUnitCost;
            let totaldiscount = (multisubTotal * i.discountRate) / 100;

            i.multiCurrencyTotal = multisubTotal - totaldiscount;// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = i.multiCurrencyTotal * taxRate;//get total tax of item

            this.model.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.model.multiCurrencyTax += totalTaxRate;
        }
        this.model.multiCurrencyTotal = this.model.multiCurrencySubTotal + this.model.multiCurrencyTax;
    }
    /****************************
    /* End Edit table list ******
    /****************************/

    clearSelected() {
        this.isDisabled = false;
        this.disabledCustomer = false;
        this.hide = false;
        this.itemId = null;
        this.disabledItem = false;
        this.isDisabled = false;
        // this.model.customerId = null;
        //this.model.accountId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.tax = 0;
        this.model.subTotal = 0;
    }

    private save(form, bool: boolean): void {
        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();

        this.model.multiCurrencyId = Number(this.multiCurrencyId);
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.creditDate = moment(this.toUTCDate(this.date));
        this.model.receiveDate = moment(this.toUTCDate(this.receiveDate));
        this.model.dueDate = moment(this.toUTCDate(this.dueDate));
        this.model.customerCreditDetail = this.itemList.map(x => {
            let obj = CustomerCreditDetailInput.fromJS({
                id: null,
                itemId: x.itemId,
                lotId: x.lotId,
                description: x.description,
                taxId: x.taxId,
                qty: x.qty,
                oginalQtyFromSale: x.oginalQtyFromSale,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                accountId: x.accountId,
                item: x.item,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                itemIssueSaleItemId: x.itemIssueSaleItemId,
                itemReceiptCustomerCreditItemId: x.itemReceiptCustomerCreditItemId,
                salePrice: x.salePrice,
                orderId: x.orderId,
                itemBatchNos: x.itemBatchNos,
                deliveryId: x.deliveryId,
                oginalQtyFromDeliverySchedule : x.oginalQtyFromDeliverySchedule,
            });
            return obj;
        });
        this._customerCreditService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                    this.deleteAllItem();
                }
            });
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
        
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId &&
            this.model.accountId && this.model.customerId &&
            this.itemList.length > 0 && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false){this.save(form, bool);}
            
        } else {
            this.scrollTop();
        }
    }

    deleteAllItem() {
        this.isDisabled = false;
        this.itemList = [];
        this.hide = false;
        this.disabledCustomer = false;
        this.disabledItem = false;
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
    }

    private reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.clearSelected();

        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }


    onDateChangedDueDate(date) {
        if (!date) return;
        this.dueDate = date;
        if (this.dueDate < this.date) {
            this.date = this.dueDate;
        }
    }

    onDateChangedReceivingDate(date) {
        if (date < this.date) {
            this.date = date;
            this.onDateChangedCreditDate(date);
        }
    }

    onDateChangedCreditDate(date) {
        if (!date) return;
        this.date = date;
        this.dueDate = this.date;

        if (this.model.convertToItemReceipt == true && this.model.receiveFrom != 10) {
            this.receiveDate = this.date;
        }

        if (this.showExchangeRate) this.getExchange();
    }

    getItemReceiptList(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);

        this._itemIssueService.getItemIssueForCutomerCredit(
            this.customers,
            this.locationIds,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount,
            "",
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }


    viewItemReceipt(id: string) {
        this.viewItemIssueSaleModal.show(id, "");
    };

    viewItemIssueVendorCredit(id: string) {

        this.viewItemItemReceiptCustomerCreditModal.show(id);
    }
    clearItem() {
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.receiveFrom = this.l("None");
                        this.itemList = [];
                        this.clearSelected();
                        this.disableAutoConvert = false;
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.itemList = [];
            this.clearSelected();
            this.disableAutoConvert = false;
        }
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getItemIssueVendorCreditListItem(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);
        this._itemReceiptCusotmerSevice.getItemIssueForCustomerCredit(
            this.customers,
            this.locationIds,
            null, null, null, null,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueVendorCreditListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }

    getLisItemIssueVendorCredit() {
        if (this.model.receiveFrom == 10) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 10;
                        this.receiveFrom = this.l("ItemReceiptCustomerCredits");
                        this.activeTap = 0;
                        this.clearSelected();
                        this.itemList = [];

                    }
                }
            );
        } else {
            this.model.receiveFrom = 10;
            this.receiveFrom = this.l("ItemReceiptCustomerCredits");
            this.activeTap = 0;
            this.itemIssueVendorCreditListItem = [];
            this.clearSelected();

        }

    }

    addItemFromItemIssueVendorCredit(id: string) {
        this.loadingOrder = true;
        this._itemReceiptCusotmerSevice.getItemIssueCustomerItems(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.itemReceiptCustomerCreditId = x.id;
                this.date = new Date(x.date.toString());
                this.dueDate = new Date(x.date.toString());
                this.receiveDate = new Date(x.date.toString());
                this.model.reference = this.referenceSameAsGoodsMovement() ? x.reference : "";
                this.model.itemReceiptReference = x.reference;
                //clear variable
                this.itemObj = null;
                this.hide = true;
                this.disableAutoConvert = true;
                x.items.map(y => {
                    let obj = CustomerCreditDetailInput.fromJS({
                        id: null,
                        itemId: y.itemId,
                        lotId: y.lotId,
                        description: y.description,
                        taxId: y.item.purchaseTaxId,
                        qty: y.qty,
                        unitCost: 0,
                        discountRate: y.discountRate / 100,
                        total: 0,
                        accountId: y.item.saleAccountId,
                        item: y.item,
                        multiCurrencyTotal: 0,
                        multiCurrencyUnitCost: 0,
                        itemIssueSaleItemId: null,
                        itemReceiptCustomerCreditItemId: y.id,
                        salePrice: null,
                        orderid: y.orderId,
                        orderNo: y.orderNo,
                        orderRef: y.orderRef,
                        useBatchNo: y.useBatchNo,
                        itemBatchNos: y.itemBatchNos,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration,
                        deliveryId: y.deliveryId,
                        deliveryNo: y.deliveryNo,
                        deliveryRef: y.deliveryRef,
                    });

                    this.itemList.push(obj);
                });
                this.model.convertToItemReceipt = false;
                this.calculateTotalItem();
                this.disabledCustomer = false;
                this.model.customerId = x.customerId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];               
                this.model.accountId = x.customer.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let cObj = CustomerSummaryDetailOutput.fromJS({
                    accountId: x.customer.accountId,
                    id: x.currencyId,
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.customer.accountId,
                        accountCode: x.customer.account ? x.customer.account.accountCode : '',
                        accountName: x.customer.account ? x.customer.account.accountName : ''
                    })
                });

                this.customerCombo.addItem(cObj);

            }
            );
    }

    getListReceiptItem() {
        this.disabledItem == true;
        if (this.model.receiveFrom == 11) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 11;
                        this.receiveFrom = this.l("ItemIssue_SaleOrder");
                        this.activeTap = 0;
                        this.clearSelected();
                        this.itemList = [];
                        this.disableAutoConvert = false;
                    }
                }
            );
        } else {
            this.model.receiveFrom = 11;
            this.receiveFrom = this.l("ItemIssue_SaleOrder");
            this.activeTap = 0;
            this.itemIssueListItem = [];
            this.clearSelected();
            this.disableAutoConvert = false;

        }
        //this.itemCombo.isFilterItemType = true;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
    }

    addItemFromIssueSale(id: string, params: Array<CustomerCreditDetailInput>) {
        this.loadingOrder = true;
        this._itemIssueService.getItemIssueItemForCustomerCredit(id, "")
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.itemIssueSaleId = x.id;
                // this.date = new Date(x.date.toString());
                //  this.dueDate = new Date(x.date.toString());
                this.model.reference = x.reference;
                //clear variable
                this.itemObj = null;
                this.hide = true;
                this.itemList = [];
                let values: any[] = [];

                for (var i of params) {
                    let exist = x.itemIssueItems.find(s => s.id == i.id);
                    if (exist != null) {
                        let obj = CustomerCreditDetailInput.fromJS({
                            id: null,
                            itemId: exist.itemId,
                            lotId: exist.toLotId,
                            description: exist.description,
                            taxId: exist.item.purchaseTaxId,
                            qty: i.qty,
                            oginalQtyFromSale: exist.qty,
                            unitCost: exist.unitCost,
                            discountRate: exist.discountRate / 100,
                            total: exist.total,
                            accountId: exist.item.saleAccountId,
                            item: exist.item,
                            multiCurrencyTotal: exist.total,
                            multiCurrencyUnitCost: exist.unitCost,
                            itemIssueSaleItemId: exist.id,
                            itemReceiptCustomerCreditItemId: null,
                            salePrice: exist.sellingPrice,
                            orderId: i.orderId,
                            orderNo: i.orderNo,
                            orderRef: i.orderRef,
                            useBatchNo: i.useBatchNo,
                            itemBatchNos: i.itemBatchNos,
                            trackSerial: i.trackSerial,
                            trackExpiration: i.trackExpiration,
                            deliveryId: i.deliveryId,
                            deliveryScheduleId : i.deliveryId,
                            deliveryNo: i.deliveryNo,
                            deliveryRef: i.deliveryRef,
                            oginalQtyFromDeliverySchedule: exist.qty,
                        })
                        let find = values.find(f => f.itemIssueSaleItemId == i.id);
                        if (find) {
                            find.itemBatchNos.push(i.itemBatchNos[0]);
                            find.qty += i.qty;
                        }
                        else {
                            this.itemList.push(obj);
                            values.push(obj);
                        }
                    }
                }                
                this.calculateTotalItem();
                this.disabledCustomer = false;
                this.disabledItem = true;
                this.model.itemIssueSaleId = x.id,
                    this.model.customerId = x.customerId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.reference = x.reference;
                this.model.accountId = x.customer.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let cObj = CustomerSummaryDetailOutput.fromJS({
                    accountId: x.customer.accountId,
                    id: x.customerId,
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerCode,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.customer.accountId,
                        accountCode: x.customer.account ? x.customer.account.accountCode : '',
                        accountName: x.customer.account ? x.customer.account.accountName : ''
                    })
                });
                this.customerCombo.addItem(cObj);
            }
            );
    }


    editItemBatchNos(item) {
        let modalRef = this.modalService.show(
            EditItemBatchNoComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: item,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result: boolean) => {
            if (result) this.calculateTotalItem();
        });
    }

    qtyChange(item, event) {
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
    }

    editExchangeRate() {
        let modalRef = this.modalService.show(
            EditExchangeRateDialogComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: this.model.exchangeRate,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result: GetExchangeRateDto) => {
            if (result) {
                if (!this.model.exchangeRate) {
                    this.model.exchangeRate = new GetExchangeRateDto(result);
                }
                else {
                    this.model.exchangeRate.bid = result.bid;
                    this.model.exchangeRate.ask = result.ask;
                }
            }
        });
    }
}
