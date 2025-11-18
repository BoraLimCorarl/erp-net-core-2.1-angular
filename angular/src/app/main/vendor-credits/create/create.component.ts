/// <reference path="../import-excel.component.ts" />
import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    VendorCreditServiceProxy, CAddress as Address, CreateVendorCreditInput,
    ChartAccountDetailOutput, VendorCreditDetailInput, ItemSummaryDetailOutput, MultiCurrencyDetailOutput, ItemIdsListInput, ItemServiceProxy, ItemIssueServiceProxy, GetListItemReceiptInput, ItemIssueSummaryOutput, ItemIssueVendorCreditServiceProxy, ItemIssueVendorCreditSummaryOutput, ItemReceiptSummaryOutput, ItemReceiptServiceProxy, VendorDetailOutput, VendorSummaryDetailOutput, ChartAccountSummaryOutput, ItemReceiptItemSummaryOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CreateOrUpdateExchangeInput, ExChangeServiceProxy, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';

import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';
import { Title } from '@angular/platform-browser';

import { VendorCreditEditItemComponent } from '@app/main/vendor-credits/edit-popup/vendor-credit-item-edit-popup.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { fail } from 'assert';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { ViewItemReceiptComponent } from '@app/main/bill/view-receipt-popup/view-receipt-popup.component';
import { ViewItemIssueVendorCreditComponent } from '@app/main/vendor-credits/view-item-issue-vendor-credit-popup/view-item-issue-vendor-credit-popup.component';
import { ViewItemReceiptPurchaseComponent } from '@app/main/vendor-credits/view-receipt-popup/view-receipt-popup.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/primeng';
import { SwitchViewIssueComponent } from '@app/main/vendor-credits/switch-view -Issue-vendor-credit/switch-view-issue.component';
import { forEach } from '@angular/router/src/utils/collection';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./../vendor-credits.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateComponent extends AppComponentBase implements OnInit {

    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    @ViewChild('viewItemReceiptPurchaseModal') viewItemReceiptPurchaseModal: ViewItemReceiptPurchaseComponent;
    @ViewChild('switchViewIssueComponent') switchViewIssueComponent: SwitchViewIssueComponent;
    @ViewChild('viewItemIssueVendorCreditModal') viewItemIssueVendorCreditModal: ViewItemIssueVendorCreditComponent;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('chartOfAccountInfo') chartOfAccountInfo: ChartAccountComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('staticTabs') staticTabs: TabsetComponent;
    @ViewChild('vendorCreditEditItem') editModal: VendorCreditEditItemComponent;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.vendorCreditChooseAccounts);
    canEditQty: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditQty);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.editExchangeRate);
    
    canIssueVendorCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.getItemIssueVendorCrdit)
    canItemRceiptPurchase: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.getItemReceiptPurchase)

    isAutoSequence: boolean = false;
    status: string = this.l("Publish");
    chartOfAccountObj: ChartAccountCombo;
    isSubmitted: boolean = false;
    receiveFrom: string;
    hide: boolean = false;
    moreSetting: boolean = false;
    totalItemReceipt: number = 0;
    saving: boolean = false;
    errorList = [];
    hideMultiCurrency: boolean;
    itemReceiptInput: GetListItemReceiptInput;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    Iscurrency: boolean = false;
    date: Date = new Date();
    dueDate: Date = new Date();
    vendors: Array<string>;
    issueDate: Date = new Date();
    activeTap: number;
    locationId: number;
    locationIds: any;
    itemIssueListItem: ItemReceiptSummaryOutput[];
    itemIssueVendorCreditListItem: ItemIssueVendorCreditSummaryOutput[];
    disabledItem: boolean = false;
    disabledVendor: boolean = false;
    classId: string = "";
    itemObj: any;
    itemId: string;
    index: number;
    qty: number;
    isDisabled: boolean = false;
    itemList: VendorCreditDetailInput[];
    model: CreateVendorCreditInput;
    loadingOrder: boolean = false;
    chartOfAccountId: string;
    accountId: string;
    accountObj: ChartAccountDetailOutput;
    disableAutoConvert: boolean;
    requireReference: boolean;
    isItemIssueVendorCredit: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");
   
    constructor(
        injector: Injector,
        private _itemService: ItemServiceProxy,
        private _itemReceiptService: ItemReceiptServiceProxy,
        private _itemIssueVendorCredit: ItemIssueVendorCreditServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _vendorCreditService: VendorCreditServiceProxy, private titleService: Title,
        private modalService: BsModalService,
        private _lockService: LockServiceProxy,
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewVendorCredit") + this.corarlApp);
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

    autoInventory() {
        if (this.model.convertToItemIssueVendor) {
            //this.itemCombo.isFilterAverageCost = true;
            //this.itemCombo.isShowAvg = true;
            //this.itemCombo.isHasBalance = true;
        } else {
            //this.itemCombo.isFilterAverageCost = false;
            //this.itemCombo.isShowAvg = false;
            //this.itemCombo.isHasBalance = false;
        }
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [3];
        this.getLockTransaction();    
    }

    referenceSameAsGoodsMovement(): boolean {
        return this.model.receiveFrom != 9 ||
            this.appSession.tenant.billSetting == undefined ||
            this.appSession.tenant.billSetting.referenceSameAsGoodsMovement;
    }

    confirmPassword(form: NgForm, bool: boolean, event? : number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        this.confirm(this.model);
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId &&
            this.model.accountId && this.model.vendorId &&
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

                if (days <= 0  && (checks != undefined && checks.length)){
                    this.confirmPasswordModal.show(checks);
                    this.isValidate = true;
                    return;
                }
                else {
                    this.isValidate = false;
                }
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

    initVariable() {

        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 5;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        if (this.IsMultiCurrency) {
            this.hideMultiCurrency = true;
            this.multiCurrencyId = String(this.appSession.tenant.currencyId);
            this.symbolMultiCurrrency = this.currency;
        }
        this.qty = 1;
        this.model = new CreateVendorCreditInput();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.itemIssueVendorCreditListItem = Array<ItemIssueVendorCreditSummaryOutput>();
        this.itemIssueListItem = Array<ItemReceiptSummaryOutput>();
        this.model.receiveFrom = 1;
        this.receiveFrom = this.l("None");
        this.model.vendorCreditDetail = [];
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.model.reference = "";
        this.model.itemIssueReference = "";
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.vendors = [];
        this.activeTap = 1;
        this.model.status = 2;
        this.status = this.l("Publish");
        this.model.total = 0;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<VendorCreditDetailInput>();
        this.itemList = [];
        this.classId = String(this.appSession.tenant.classId);

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];
        this.disableAutoConvert = this.appSession.tenant.autoPostVendorCredit;
        if (this.disableAutoConvert == true) {
            this.model.convertToItemIssueVendor = true;
        }
    }

    locationChange(id) {
        if (this.activeTap == 0) {
            this.model.vendorId = undefined;
            this.locationIds = [id];
            let itemInput = new ItemIdsListInput();
            itemInput.date = moment(this.date);
            itemInput.locations = this.locationIds;
            itemInput.itemIds = [];
            this.itemList.map(x => {
                x.fromLotId = null;
                itemInput.itemIds.push(x.itemId);
            });
            setTimeout(() => {
                this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
                this.vendorCombo.filterVendor("");
            }, 10);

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

        //if (this.model.receiveFrom == 9) {          
        //    this.getItemIssueVendorCreditListItem();
        //}
        //if (this.model.receiveFrom == 12) {

        //    this.getItemReceiptList();

        //}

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
                        this.model.subTotal = 0;
                        this.model.convertToItemIssueVendor = this.activeTap == 0 && this.disableAutoConvert;
                        this.model.tax = 0;
                        this.model.total = 0;
                    } else {
                        //this.staticTabs.tabs[number == 1 ? 0 : 1].active = true;
                    }
                }
            );
        } else {
            this.activeTap = number;
            this.model.convertToItemIssueVendor = this.activeTap == 0 && this.disableAutoConvert;
          
        }
    }

    getVendorObjChange(params) {
        if (params) {
            this.model.vendorId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
            this.vendors = [];
            this.vendors.push(this.model.vendorId);

            this.chartOfAccountObj = {
                accountCode: params.obj.chartOfAccount ? params.obj.chartOfAccount.accountCode : "",
                accountName: params.obj.chartOfAccount ? params.obj.chartOfAccount.accountName : "",
                id: params.obj.chartOfAccount ? params.obj.chartOfAccount.id : "",
                item: params.obj.chartOfAccount
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.accountId = params.obj.chartOfAccount ? params.obj.chartOfAccount.id : "";
        }
        else {
            this.model.vendorId = undefined;
            this.model.accountId = undefined;
            this.vendors = [];
        }

        //if (this.model.receiveFrom == 9) {         
        //    this.getItemIssueVendorCreditListItem();
        //}
        //if (this.model.receiveFrom == 12) {          
        //    this.getItemReceiptList();

        //}

    }

    getAccountId(id: string) {
        this.model.accountId = id;
    }

    selectedAccount(params) {
        this.accountObj = params instanceof Object ? params.item : null;
    }

    addAccount() {
        if (!this.accountObj || !this.accountObj.accountName) return;
        let obj = VendorCreditDetailInput.fromJS({
            id: null,
            itemId: null,
            item: null,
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
        //let existing = this.checkIfExist(this.itemList, "inventoryAccountId", this.accountObj.id);
        //if (!existing.bool) {
        //    this.itemList.push(obj);
        //} else {
        //    this.itemList[existing.key].qty += obj.qty;
        //}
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
    addItem(params) {
        if (!params || params.length == 0) {
            return;
        }

        if (this.model.receiveFrom == 1) {
            let accId, acc;
            accId = this.appSession.tenant.itemIssueVendorCreditId;
            acc = this.appSession.tenant.itemIssueVendorCredit;
            for (let i of params) {
                let obj = VendorCreditDetailInput.fromJS({
                    id: null,
                    itemId: i.id,
                    item: i,
                    description: "",
                    taxId: i.purchaseTaxId,
                    tax: i.purchaseTax,
                    qty: this.qty,
                    unitCost: i.purchaseCost ? i.purchaseCost : 0,
                    multiCurrencyUnitCost: 0,
                    discountRate: 0,
                    total: i.purchaseCost,
                    accountId: i.purchaseAccountId,
                    account: i.purchaseAccount,
                    fromLotId: i.lotId,
                    purchaseCost: null,
                    useBatchNo: i.useBatchNo,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration
                });
                this.itemList.push(obj);
            }

            this.calculateTotalItem();
            this.calculateMultiCurrencyTotalItem();
            this.itemId = null;
            this.itemObj = null;
            this.qty = 1;
        }
        else if (this.model.receiveFrom == 9) {
            var id = params[0].id;
            this.isDisabled = true;
            this.addItemFromItemIssueVendorCredit(id);
        }
        else if (this.model.receiveFrom == 12) {
            var id = params[0].itemReceiptId;
            this.addItemFromReceipt(id, params);
        }

    }

    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        if (this.model.receiveFrom == 9) {

            this.isItemIssueVendorCredit = true;
        } else {
            this.isItemIssueVendorCredit = false;
        }
        this.editModal.show(obj, params.itemReceiptId, params.orderNumber ? true : false, this.symbolMultiCurrrency, this.IsMultiCurrency, Number(this.locationId), this.isItemIssueVendorCredit, this.model.useExchangeRate);
        this.index = index;
    }

    updateItem(params: VendorCreditDetailInput, index) {
        let obj = VendorCreditDetailInput.fromJS({
            id: params.id,
            itemId: params.itemId,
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
            fromLotId: this.activeTap != 1 ? params.fromLotId : null,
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
            this.disabledVendor = false;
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
        this.disabledVendor = false;
        this.hide = false;
        this.itemId = null;
        this.disabledItem = false;
        this.isDisabled = false;
        // this.vendors = [];
        // this.model.vendorId = null;
        this.model.accountId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.tax = 0;
        this.model.subTotal = 0;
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

        if(this.showExchangeRate) this.getExchange();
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
        this.model.dueDate = moment(this.toUTCDate(this.dueDate));
        this.model.issueDate = moment(this.toUTCDate(this.issueDate));
        // this.model.receiveFrom = 
        this.model.vendorCreditDetail = this.itemList.map(x => {
            let obj = VendorCreditDetailInput.fromJS({
                id: null,
                itemId: x.itemId,
                fromLotId: x.fromLotId,
                description: x.description,
                taxId: x.taxId,
                qty: x.qty,
                oginalQtyFromPurchase: x.oginalQtyFromPurchase,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                accountId: x.accountId,
                item: x.item,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                itemReceiptItemPurchaseId: x.itemReceiptItemPurchaseId,
                itemIssueItemVendorCreditId: x.itemIssueItemVendorCreditId,
                purchaseCost: x.purchaseCost,
                itemBatchNos: x.itemBatchNos

            });
            return obj;
        });
        this._vendorCreditService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                    this.isDisabled = false;
                } else {
                    this.backToPrevious();
                   
                }
            });
    }


    getItemReceiptList(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);

        this._itemReceiptService.getItemReceiptForVendorCredits(
            this.vendors,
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
        this.viewItemReceiptPurchaseModal.show(id, "");
    };

    switchViewIssue(receiveFrom: number) {
        if (this.model.receiveFrom == 1 && this.model.convertToItemIssueVendor == true) {
            this.model.convertToItemIssueVendor = true;
        } else {
            this.model.convertToItemIssueVendor = false
        }
        let selected: any[] = [];
        this.itemList.map(m => {
            if (m.itemBatchNos && m.itemBatchNos.length) {
                m.itemBatchNos.map(b => selected.push({ id: m.itemReceiptItemPurchaseId, batchNoId: b.batchNoId }));
            }
            else {
                selected.push({ id: m.itemReceiptItemPurchaseId, batchNoId: undefined });
            }
        });
        this.switchViewIssueComponent.show(receiveFrom, selected ,"", "", this.model.convertToItemIssueVendor, this.locationId, this.model.vendorId);

    }
    viewItemIssueVendorCredit(id: string) {
        this.viewItemIssueVendorCreditModal.show(id);
    }
    clearItem() {
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.isDisabled = false;
                        this.model.receiveFrom = 1;
                        this.receiveFrom = this.l("None");
                        this.disableAutoConvert = false;
                        this.itemList = [];
                        // this.clearSelected();
                    } else { return; }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.receiveFrom = this.l("None");
            this.disableAutoConvert = false;
            this.itemList = [];
            //  this.clearSelected();
        }
        //  this.itemCombo.isFilterItemType = false;
        //  this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getItemIssueVendorCreditListItem(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);
        this._itemIssueVendorCredit.getItemIssueForVendorCredit(
            this.vendors,
            this.locationIds,
            null,
            null,
            null,
            this.itemReceiptInput.items,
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
        if (this.model.receiveFrom == 9) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 9;
                        this.receiveFrom = this.l("ItemIssueVendorCredits");
                        this.isDisabled = false;
                        this.activeTap = 0;
                        this.itemList = [];
                    } else { return; }
                }
            );
        }
        else {
            this.model.receiveFrom = 9;
            this.receiveFrom = this.l("ItemIssueVendorCredits");
            this.activeTap = 0;

        }
    }

    getListReceiptItem() {
        if (this.model.receiveFrom == 12) return;
        this.disabledItem = true;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.isDisabled = false;
                        this.model.receiveFrom = 12;
                        this.receiveFrom = this.l('ItemReceiptPurchases');
                        this.activeTap = 0;
                        this.itemList = [];
                        this.disableAutoConvert = false;
                    } else { return; }
                }
            );
        } else {
            this.model.receiveFrom = 12;
            this.receiveFrom = this.l('ItemReceiptPurchases');
            this.activeTap = 0;
        }
    }

    addItemFromReceipt(id: string, params: Array<ItemReceiptItemSummaryOutput>) {
        this.loadingOrder = true;
        this.itemList = [];
        this._itemReceiptService.getItemReceiptItemVendorCredits(id, "")
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.itemReceiptPurchaseId = x.id;

                //this.date = new Date(x.date.toString());              
                //this.dueDate = new Date(x.date.toString());
                this.model.reference = x.reference;
                //clear variable
                this.itemObj = null;
                this.hide = true;
                let values: any[] = [];
                for (var i of params) {
                    let exist = x.itemReceiptItems.find(s => s.id == i.id && (!s.itemBatchNos || s.itemBatchNos.length == 0 || s.itemBatchNos[0].batchNoId == i['batchNoId']));
                    if (exist != null) {
                        let obj = VendorCreditDetailInput.fromJS({
                            id: null,
                            itemId: exist.itemId,
                            fromLotId: exist.toLotId,
                            description: exist.description,
                            taxId: exist.item.purchaseTaxId,
                            qty: i.qty,
                            oginalQtyFromPurchase: exist.qty,
                            unitCost: exist.unitCost,
                            discountRate: exist.discountRate / 100,
                            total: exist.total,
                            accountId: exist.item.purchaseAccountId,
                            account: exist.item.purchaseAccount,
                            item: exist.item,
                            multiCurrencyTotal: exist.total,
                            multiCurrencyUnitCost: exist.unitCost,
                            itemReceiptItemPurchaseId: exist.id,
                            itemIssueItemVendorCreditId: null,
                            purchaseCost: exist.unitCost,
                            useBatchNo: i.useBatchNo,
                            itemBatchNos: i.itemBatchNos,
                            trackSerial: i.trackSerial,
                            trackExpiration: i.trackExpiration
                        })

                        let find = values.find(f => f.itemReceiptItemPurchaseId == i.id);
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
                console.log(this.itemList);
                this.calculateTotalItem();
                this.disabledVendor = false;
                this.disabledItem = true;
                this.model.vendorId = x.vendorId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.reference = x.reference;
                this.model.accountId = x.vendor.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.vendor.chartOfAccount.accountCode,
                    accountName: x.vendor.chartOfAccount.accountName,
                    id: x.vendor.chartOfAccount.id,
                    item: x.vendor.chartOfAccount
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let vendorObj = VendorSummaryDetailOutput.fromJS({
                    accountId: x.vendor.accountId,
                    id: x.vendorId,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.vendor.accountId,
                        accountCode: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountCode : '',
                        accountName: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountName : ''
                    })
                });
                this.vendorCombo.addItem(vendorObj);
            }
            );
    }


    addItemFromItemIssueVendorCredit(id: string) {

        this.loadingOrder = true;
        this._itemIssueVendorCredit.getItemIssueVendorItems(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.itemIssueVendorCreditId = x.id;
                this.date = new Date(x.date.toString());
                this.dueDate = new Date(x.date.toString());
                this.issueDate = new Date(x.date.toString());
                this.model.reference = this.referenceSameAsGoodsMovement() ? x.reference : "";;
                this.model.itemIssueReference = x.reference;
                //clear variable
                this.itemObj = null;
                this.hide = true;
                this.disableAutoConvert = true;
                this.model.convertToItemIssueVendor = false;
                x.items.map(y => {
                    let obj = VendorCreditDetailInput.fromJS({
                        id: null,
                        itemId: y.itemId,
                        fromLotId: y.fromLotId,
                        description: y.description,
                        taxId: y.item.purchaseTaxId,
                        qty: y.qty,
                        unitCost: 0,
                        discountRate: y.discountRate / 100,
                        total: 0,
                        accountId: y.purchaseAccountId,
                        account: y.purchaseAccount,
                        item: y.item,
                        multiCurrencyTotal: 0,
                        multiCurrencyUnitCost: 0,
                        itemIssueItemVendorCreditId: y.id,
                        itemReceiptItemPurchaseId: null,
                        purchaseCost: null,
                        useBatchNo: y.useBatchNo || y.item.useBatchNo,
                        itemBatchNos: y.itemBatchNos,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });

                    this.itemList.push(obj);
                });
                this.calculateTotalItem();
                this.disabledVendor = false;
                this.disabledItem = true;
                this.model.vendorId = x.vendorId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.accountId = x.vendor.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.vendor.chartOfAccount.accountCode,
                    accountName: x.vendor.chartOfAccount.accountName,
                    id: x.vendor.chartOfAccount.id,
                    item: x.vendor.chartOfAccount
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let vendorObj = VendorSummaryDetailOutput.fromJS({
                    accountId: x.vendor.accountId,
                    id: x.vendorId,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.vendor.accountId,
                        accountCode: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountCode : '',
                        accountName: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountName : ''
                    })
                });

                this.vendorCombo.addItem(vendorObj);

            }
            );
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
       
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId &&
            this.model.accountId && this.model.vendorId &&
            this.itemList.length > 0 && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false ){
                this.save(form, bool); 
            }  
        } else {
            this.scrollTop();
        }
    }

    deleteAllItem() {
        this.itemList = [];
        this.hide = false;
        this.disabledVendor = false;
        this.disabledItem = false;
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
        this.isDisabled = false;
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

    onDateChangedCreditDate(date) {
        if (!date) return;
        this.date = date;
        this.dueDate = this.date;

        if (this.model.convertToItemIssueVendor == true && this.model.receiveFrom != 9) {
            this.issueDate = this.date;
        }

        if(this.showExchangeRate) this.getExchange();
    }

    onDateChangedIssueDate(date) {
        if (date < this.date) {
            this.date = date;
        }
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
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
