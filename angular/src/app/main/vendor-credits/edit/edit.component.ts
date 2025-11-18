import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    VendorCreditServiceProxy, CAddress as Address, VendorCreditDetailOutput,
    ChartAccountDetailOutput, VendorCreditDetailInput, UpdateVendorCreditInput, UpdateVendorCreditInputStatus, ItemSummaryDetailOutput, MultiCurrencyDetailOutput, ItemServiceProxy, ItemIdsListInput, VendorSummaryDetailOutput, ChartAccountSummaryOutput, GetListItemReceiptInput, ItemReceiptServiceProxy, ItemIssueVendorCreditServiceProxy, ItemReceiptSummaryOutput, ItemIssueVendorCreditSummaryOutput, UpdateVendorCreditInputReceiveFrom, ItemReceiptItemSummaryOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CreateOrUpdateExchangeInput, ExChangeServiceProxy, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';

import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';

import { ActivatedRoute } from '@angular/router';
import { VendorCreditEditItemComponent } from '@app/main/vendor-credits/edit-popup/vendor-credit-item-edit-popup.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { Paginator, LazyLoadEvent } from 'primeng/primeng';
import { ViewItemReceiptPurchaseComponent } from '@app/main/vendor-credits/view-receipt-popup/view-receipt-popup.component';
import { ViewItemIssueVendorCreditComponent } from '@app/main/vendor-credits/view-item-issue-vendor-credit-popup/view-item-issue-vendor-credit-popup.component';
import { SwitchViewIssueComponent } from '@app/main/vendor-credits/switch-view -Issue-vendor-credit/switch-view-issue.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
@Component({
  selector: 'app-edit',
  templateUrl: './edit.component.html',
    styleUrls: ['./../vendor-credits.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.vendorCreditChooseAccounts);
    canIssueVendorCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.getItemIssueVendorCrdit)
    canItemRceiptPurchase: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.getItemReceiptPurchase);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.editExchangeRate);

    isAutoSequence: boolean = false;
    canEditQty: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditQty);
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    @ViewChild('switchViewIssueComponent') switchViewIssueComponent: SwitchViewIssueComponent;
    @ViewChild('viewItemReceiptPurchaseModal') viewItemReceiptPurchaseModal: ViewItemReceiptPurchaseComponent;
    @ViewChild('viewItemIssueVendorCreditModal') viewItemIssueVendorCreditModal: ViewItemIssueVendorCreditComponent;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('chartOfAccountInfo') chartOfAccountInfo: ChartAccountComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('staticTabs') staticTabs: TabsetComponent;
    @ViewChild('vendorCreditEditItem') editModal: VendorCreditEditItemComponent;
    //@ViewChild('viewOrderItem') viewOrderModal: ViewOrderItemComponent;
    //@ViewChild('viewItemReceiptModal') viewItemReceiptModal: ViewItemReceiptComponent;
    status: string = this.l("Draft");
    chartOfAccountObj: ChartAccountCombo;
    isSubmitted: boolean = false;
    hide: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    isDisabled: boolean = false;
    errorList = [];
    receiveFrom: string;
    isItemIssueVendorCredit: boolean;
    date: Date = new Date();
    dueDate: Date = new Date();
    issueDate: Date = new Date();
    lockDate : Date = new Date();
    vendors: Array<string>;
    activeTap: number;
    locationId: number;
    locationIds: any;
    itemIssueListItem: ItemReceiptSummaryOutput[];
    itemIssueVendorCreditListItem: ItemIssueVendorCreditSummaryOutput[];
    itemReceiptInput: GetListItemReceiptInput;
    disabledItem: boolean = false;
    disabledVendor: boolean = false;
    classId: string = "";
    itemObj: any;   
    itemId: string;
    index: number;
    qty: number = 1;
    loading: boolean;
    hideMultiCurrency: boolean;
    itemListOriginalList: VendorCreditDetailInput[];
    itemList: VendorCreditDetailInput[];
    model: VendorCreditDetailOutput;
    modelEdit: UpdateVendorCreditInput;
    loadingOrder: boolean = false;
    chartOfAccountId: string;
    accountId: string;
    accountObj: ChartAccountDetailOutput;
    disableAutoConvert: boolean;
    requireReference: boolean;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    totalItemReceipt: number = 0;
    sybolCurrency: string;
    @ViewChild('location') locationCombo: LocationComboComponent;
    updateItemIssueIds: string;
    locationData: LocationCustomDto[] = [];
    Iscurrency: boolean = false;
    disableDisplayCombo: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");
   
    constructor(
        injector: Injector,
        private _vendorCreditService: VendorCreditServiceProxy,
        private _route: ActivatedRoute,
        private _itemReceiptService: ItemReceiptServiceProxy,
        private _itemIssueVendorCredit: ItemIssueVendorCreditServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _itemService: ItemServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _lockService: LockServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("EditVendorCredit") + this.corarlApp);
       // this.updateItemIssueIds = this._route.snapshot.params['id'];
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
        this.modelEdit.status = status;
    }

    ngOnInit() {
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.initVariable();
        this.getDetail();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [3];
        this.getLockTransaction();   
    }

    referenceSameAsGoodsMovement(): boolean {
        return this.model.receiveFrom != 9 ||
            this.appSession.tenant.billSetting == undefined ||
            this.appSession.tenant.billSetting.referenceSameAsGoodsMovement;
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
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
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.creditDate);
                let olddays = oldDate.diff(lockDate, "days");
                
                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.creditNo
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


    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._vendorCreditService.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                this.updateItemIssueIds = x.itemIssueVendorCreditId;              
                this.locationIds = [x.locationId];

                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                if (x.multiCurrency != null && this.IsMultiCurrency == true) {
                    this.multiCurrencyId = String(x.multiCurrency.id);
                    this.symbolMultiCurrrency = x.multiCurrency.code;
                }
                if (this.currency == x.multiCurrency.code) {
                    this.hideMultiCurrency = true;
                    this.Iscurrency = false;
                }
                else {
                    this.Iscurrency = true;
                }
               this.lockDate = this.toLocalDate(x.creditDate);
                this.date = this.toLocalDate(x.creditDate);
                this.dueDate = this.toLocalDate(x.dueDate);
                this.itemList = x.itemDetail.map(x => {
                    let obj = VendorCreditDetailInput.fromJS({
                        id: x.id,
                        itemId: x.itemId,
                        item: x.item,
                        description: x.description,
                        taxId: x.taxId,
                        tax: x.tax,
                        qty: x.qty,
                        unitCost: x.unitCost,
                        discountRate: x.discountRate * 100,
                        total: x.total,
                        accountId: x.accountId,
                        account: x.account,
                        fromLotId: x.fromLotId,
                        lotDetail: x.lotDetail,
                        multiCurrencyTotal: x.multiCurrencyTotal,
                        multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                        itemReceiptItemPurchaseId: x.itemReceiptItemPurchaseId,
                        itemIssueItemVendorCreditId: x.itemIssueItemVendorCreditId,
                        purchaseCost: x.purchaseCost,
                        useBatchNo: x.useBatchNo,
                        itemBatchNos: x.itemBatchNos,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration
                    });
                    return obj;
                });
                this.itemListOriginalList = Object.assign([], this.itemList);
                if (x.receiveFrom == 9) {
                    this.issueDate = this.toLocalDate(x.issueDate);
                    this.disabledItem = true;
                    this.disabledVendor = true;
                    this.hide = false;
                    this.isDisabled = true;
                    this.receiveFrom = this.l("ItemIssueVendorCredits");                
                }
                else if (x.receiveFrom == 12) {
                    this.disabledItem = true;
                    this.disabledVendor = true;
                    this.hide = true;                   
                    this.receiveFrom = this.l("ItemReceiptPurchases");

                } else {
                    this.hide = false;                   
                    this.receiveFrom = this.l("None");
                }



                this.modelEdit.status = x.status == 1 ? UpdateVendorCreditInputStatus._1 : x.status == 2 ? UpdateVendorCreditInputStatus._2 : UpdateVendorCreditInputStatus._3;
                let check = this.checkIfExist(x.itemDetail, "itemId", null);
                if (check.bool) {
                    //this.staticTabs.tabs[1].active = true;
                    this.activeTap = 1;
                } else {
                    //this.staticTabs.tabs[0].active = true;
                    this.activeTap = 0;
                }
                this.chartOfAccountObj = {
                    accountCode: x.account.accountCode,
                    accountName: x.account.accountName,
                    id: x.account.id,
                    item: x.account
                };             
                this.chartOfAccount.addAccount(this.chartOfAccountObj);
                this.locationId = x.locationId;
                this.classId = x.classId.toString();
                let vendorObj = new VendorSummaryDetailOutput({
                    accountId: x.vendor.accountId,
                    chartOfAccount: x.account,
                    id: x.vendorId,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName
                });
                setTimeout(() => {
                    this.vendorCombo.addItem(vendorObj);
                    if (this.model.convertToItemIssueVendor) {
                        this.autoInventory();
                    }
                }, 10);
        });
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

       
    }

    initVariable() {
        this.model = new VendorCreditDetailOutput();
        this.modelEdit = new UpdateVendorCreditInput();
        this.modelEdit.status = 1;
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.vendors = [];
        this.itemIssueListItem = Array<ItemReceiptSummaryOutput>();
        this.itemIssueVendorCreditListItem = Array<ItemIssueVendorCreditSummaryOutput>();
        this.activeTap = 0;
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.modelEdit.status = 1;
        this.status = this.l("Draft");
        this.model.total = 0;
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<VendorCreditDetailInput>();

        this.disableAutoConvert = this.appSession.tenant.autoPostVendorCredit;
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 5;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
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
        } else {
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
            taxId: this.accountObj.tax ? this.accountObj.tax.id : null,
            tax: this.accountObj.tax,
            qty: this.qty,
            unitCost: 1,
            multiCurrencyUnitCost: 1,  
            discountRate: 0,
            total: 1,
            accountId: this.accountObj.id,
            account: this.accountObj,
        });
        this.itemList.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        this.accountObj = new ChartAccountDetailOutput();
        this.accountId = "";
        this.chartOfAccountInfo.clearSelected();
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

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    journalSelected($event) {
        this.status = $event;
    }
    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/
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
        this.switchViewIssueComponent.show(receiveFrom, selected, this.model.id, this.itemList.length > 0 ? this.model.itemReceiptPurchaseNo : "", this.model.convertToItemIssueVendor, this.locationId, this.model.vendorId);
    }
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

    //addItem(params) {
    //    if (!params) return;
    //    let accId, acc;
    //    if (params.itemType.name == "Service") {
    //        accId = params.purchaseAccountId;
    //        acc = params.purchaseAccount;
    //    } else {
    //        accId = params.purchaseAccountId;
    //        acc = params.purchaseAccount;
    //    }
    //    let obj = VendorCreditDetailInput.fromJS({
    //        id: null,
    //        itemId: params.id,
    //        item: params,
    //        description: "",
    //        taxId: params.purchaseTaxId,
    //        tax: params.purchaseTax,
    //        qty: this.qty,
    //        unitCost: params.purchaseCost ? params.purchaseCost : 0,
    //        multiCurrencyUnitCost: 0,  
    //        discountRate: 0,
    //        total: params.purchaseCost,
    //        fromLotId: params.lotId,
    //        accountId: params.purchaseAccountId,
    //        account: params.purchaseAccount,
    //        purchaseCost:null,
    //    });
    //    this.disabledItem = false;
    //    this.itemList.push(obj);
    //    this.calculateTotalItem();
    //    this.calculateMultiCurrencyTotalItem();
    //    this.itemId = null;
    //    this.itemObj = null;
    //    this.qty = 1;
    //}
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
            multiCurrencyUnitCost: params.multiCurrencyUnitCost,
            multiCurrencyTotal: params.multiCurrencyTotal,
            discountRate: params.discountRate,
            total: params.total,
            fromLotId: this.activeTap != 1 ? params.fromLotId : null,
            lotDetail: params.lotDetail,
            accountId: params.accountId,
            account: params.account,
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
        //this.vendors = [];
        //this.model.vendorId = null;
       // this.model.accountId = null;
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

        this.modelEdit.itemIssueVendorCreditId = this.model.itemIssueVendorCreditId;
        this.modelEdit.itemReceiptPurchaseId = this.model.itemReceiptPurchaseId;          
        this.modelEdit.multiCurrencyId = Number(this.multiCurrencyId);
        this.modelEdit.multiCurrencySubTotal = this.model.multiCurrencySubTotal;
        this.modelEdit.multiCurrencyTotal = this.model.multiCurrencyTotal;       
        this.modelEdit.receiveFrom = this.model.receiveFrom == 1 ? UpdateVendorCreditInputReceiveFrom._1 : (this.model.receiveFrom == 9 ? UpdateVendorCreditInputReceiveFrom._9 : UpdateVendorCreditInputReceiveFrom._12);
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.itemIssueReference = this.model.itemIssueReference;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.accountId = this.model.accountId;
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.subTotal = this.model.subTotal;
        this.modelEdit.total = this.model.total;
        this.modelEdit.tax = this.model.tax;
        this.modelEdit.vendorCreditNo = this.model.creditNo;
        this.modelEdit.vendorId = this.model.vendorId;
        this.modelEdit.creditDate = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.dueDate = moment(this.toUTCDate(this.dueDate));
        this.modelEdit.issueDate = moment(this.toUTCDate(this.issueDate));
        this.modelEdit.convertToItemIssueVendor = this.model.convertToItemIssueVendor;
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.modelEdit.exchangeRate = this.model.exchangeRate;

        this.modelEdit.vendorCreditDetail = this.itemList.map(x => {
            let obj = VendorCreditDetailInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                taxId: x.taxId,
                qty: x.qty,
                fromLotId: x.fromLotId,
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
        this._vendorCreditService.update(this.modelEdit)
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
            this.model.id,
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }


    viewItemReceipt(id: string) {
        this.viewItemReceiptPurchaseModal.show(id, this.model.id);
    };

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
                        this.itemList = [];                      
                    } else { return; }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.receiveFrom = this.l("None");
            this.itemList = [];
           
        }      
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

        if (this.model.id == null) {
            this.itemList = [];
        }
        this._itemReceiptService.getItemReceiptItemVendorCredits(id, this.model.id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                if (this.model.itemReceiptPurchaseId != x.id) {
                    this.model.reference = x.reference;
                    this.model.itemReceiptPurchaseNo = x.receiveNo;
                }
                this.model.itemReceiptPurchaseId = x.id;                
                this.hide = true;
                this.itemList = [];
                let values: any[] = [];
                for (var i of params) {
                    let exist = x.itemReceiptItems.find(s => s.id == i.id && (!s.itemBatchNos || s.itemBatchNos.length == 0 || s.itemBatchNos[0].batchNoId == i['batchNoId']));
                    if (exist != null) {
                        let existingOriginalItem = this.itemListOriginalList.find(s => s.itemReceiptItemPurchaseId == i.id);                       
                        let obj = VendorCreditDetailInput.fromJS({
                            id: existingOriginalItem != null ? existingOriginalItem.id : null,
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
                        //this.itemList.push(obj);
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


    addItemFromItemIssueVendorCredit(id: string) {

        this.loadingOrder = true;
        this._itemIssueVendorCredit.getItemIssueVendorItems(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.itemIssueVendorCreditId = x.id;
                this.date = new Date(x.date.toString());
                this.dueDate = new Date(x.date.toString());
                this.issueDate = new Date(x.date.toString());
                this.model.reference = x.reference;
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
                        useBatchNo: y.item.useBatchNo,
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
                this.model.reference = x.reference;
                this.model.itemIssueReference = x.reference;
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

    //addItemFromReceipt(id: string) {
    //    this.loadingOrder = true;
    //    this._itemReceiptService.getItemReceiptItemVendorCredits(id, this.model.id)
    //        .pipe(finalize(() => this.loadingOrder = false))
    //        .subscribe(x => {
    //            this.model.itemReceiptPurchaseId = x.id;
    //           // this.date = new Date(x.date.toString());
    //           // this.dueDate = new Date(x.date.toString());
    //            this.model.reference = x.reference;
    //            //clear variable
    //            this.itemObj = null;
    //            this.hide = true;
    //            x.itemReceiptItems.map(y => {
    //                let obj = VendorCreditDetailInput.fromJS({
    //                    id: null,
    //                    itemId: y.itemId,
    //                    fromLotId: y.toLotId,
    //                    description: y.description,
    //                    taxId: y.item.purchaseTaxId,
    //                    qty: y.qty,
    //                    unitCost: y.unitCost,
    //                    discountRate: y.discountRate / 100,
    //                    total: y.total,
    //                    accountId: y.item.purchaseAccountId,
    //                    item: y.item,
    //                    multiCurrencyTotal: y.total,
    //                    multiCurrencyUnitCost: y.unitCost,
    //                    itemReceiptItemPurchaseId: y.id,
    //                    itemIssueItemVendorCreditId: null,
    //                    purchaseCost: y.unitCost,
    //                });

    //                this.itemList.push(obj);
    //            });
    //            this.calculateTotalItem();
    //            this.disabledVendor = false;
    //            this.disabledItem = true;
    //            this.model.vendorId = x.vendorId;
    //            this.model.sameAsShippingAddress = x.sameAsShippingAddress;
    //            this.model.billingAddress = x.billingAddress;
    //            this.model.shippingAddress = x.shippingAddress;
    //            this.classId = String(x.classId);
    //            this.locationId = x.locationId;
    //            this.locationIds = [this.locationId];
    //            this.model.reference = x.reference;
    //            this.model.accountId = x.vendor.accountId;
    //            this.chartOfAccountObj = {
    //                accountCode: x.vendor.chartOfAccount.accountCode,
    //                accountName: x.vendor.chartOfAccount.accountName,
    //                id: x.vendor.chartOfAccount.id,
    //                item: x.vendor.chartOfAccount
    //            };
    //            this.chartOfAccount.addAccount(this.chartOfAccountObj);

    //            let vendorObj = VendorSummaryDetailOutput.fromJS({
    //                accountId: x.vendor.accountId,
    //                id: x.vendorId,
    //                vendorCode: x.vendor.vendorCode,
    //                vendorName: x.vendor.vendorName,
    //                chartOfAccount: ChartAccountSummaryOutput.fromJS({
    //                    id: x.vendor.accountId,
    //                    accountCode: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountCode : '',
    //                    accountName: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountName : ''
    //                })
    //            });
    //            this.vendorCombo.addItem(vendorObj);
    //        }
    //        );
    //}


    //addItemFromItemIssueVendorCredit(id: string) {

    //    this.loadingOrder = true;
    //    this._itemIssueVendorCredit.getItemIssueVendorItems(id)
    //        .pipe(finalize(() => this.loadingOrder = false))
    //        .subscribe(x => {
    //            this.model.itemIssueVendorCreditId = x.id;
    //            this.date = new Date(x.date.toString());
    //            this.dueDate = new Date(x.date.toString());
    //            this.issueDate = new Date(x.date.toString());
    //            this.model.reference = x.reference;
    //            //clear variable
    //            this.itemObj = null;
    //            this.hide = true;
    //            this.model.convertToItemIssueVendor = false;
    //            this.disableAutoConvert = true;
    //            x.items.map(y => {
    //                let obj = VendorCreditDetailInput.fromJS({
    //                    id: null,
    //                    itemId: y.itemId,
    //                    fromLotId: y.fromLotId,
    //                    description: y.description,
    //                    taxId: y.item.purchaseTaxId,
    //                    qty: y.qty,
    //                    unitCost: 0,
    //                    discountRate: y.discountRate / 100,
    //                    total: 0,
    //                    accountId: y.purchaseAccountId,
    //                    item: y.item,
    //                    multiCurrencyTotal: 0,
    //                    multiCurrencyUnitCost: 0,
    //                    itemIssueItemVendorCreditId: y.id,
    //                    itemReceiptItemPurchaseId: null,
    //                    purchaseCost: null,
    //                });

    //                this.itemList.push(obj);
    //            });
               
    //            this.calculateTotalItem();
    //            this.disabledVendor = false;
    //            this.disabledItem = true;
    //            this.model.vendorId = x.vendorId;
    //            this.model.sameAsShippingAddress = x.sameAsShippingAddress;
    //            this.model.billingAddress = x.billingAddress;
    //            this.model.shippingAddress = x.shippingAddress;
    //            this.classId = String(x.classId);
    //            this.locationId = x.locationId;
    //            this.locationIds = [this.locationId];
    //            this.model.reference = x.reference;
    //            this.model.accountId = x.vendor.accountId;
    //            this.chartOfAccountObj = {
    //                accountCode: x.vendor.chartOfAccount.accountCode,
    //                accountName: x.vendor.chartOfAccount.accountName,
    //                id: x.vendor.chartOfAccount.id,
    //                item: x.vendor.chartOfAccount
    //            };
    //            this.chartOfAccount.addAccount(this.chartOfAccountObj);

    //            let vendorObj = VendorSummaryDetailOutput.fromJS({
    //                accountId: x.vendor.accountId,
    //                id: x.vendorId,
    //                vendorCode: x.vendor.vendorCode,
    //                vendorName: x.vendor.vendorName,
    //                chartOfAccount: ChartAccountSummaryOutput.fromJS({
    //                    id: x.vendor.accountId,
    //                    accountCode: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountCode : '',
    //                    accountName: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountName : ''
    //                })
    //            });

    //            this.vendorCombo.addItem(vendorObj);

    //        }
    //        );
    //}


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
        this.isDisabled = false;
        this.disabledVendor = false;
        this.disabledItem = false;
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
    }

    private reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.initVariable();
        this.clearSelected();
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
