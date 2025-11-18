import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    PurchaseOrderServiceProxy, BillServiceProxy, CAddress as Address, PurchaserOrderSummaryOutput,
    CreateBillInput, GetPurchaseOrderListInput,
    ItemReceiptServiceProxy, GetListItemReceiptInput, PurchaseOrderItemSummaryOut, ChartAccountSummaryOutput,
    ChartAccountDetailOutput, ItemReceiptSummaryOutput, VendorSummaryDetailOutput, MultiCurrencyDetailOutput, ItemServiceProxy, ItemIdsListInput, CreateOrUpdateBillItemInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, PurchaseOrderItemFroBillDto, GetSubitemInput, BatchNoItemOutput, GenerateBatchNoInput, BatchNoServiceProxy, GetItemListInputFindFilterType, ExChangeServiceProxy, CreateOrUpdateExchangeInput, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';
import { ViewOrderItemComponent } from '@app/main/item-receipt/view-order-popup/view-order-popup.component';
import { BillEditItemComponent } from './../edit-popup/bill-item-edit-popup.component';
import { ViewItemReceiptComponent } from './../view-receipt-popup/view-receipt-popup.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditPurchaseOrderItemPopupComponent } from '../edit-purchase-order-item-popup/edit-purchase-order-item-popup.component';
import { Guid } from '../../../../../node_modules/guid-typescript';
import { EditBillSubitemsPopupComponent } from '../edit-bill-subitems-popup/edit-bill-subitems-popup.component';
import { ItemListDetailCustom } from '../bill-custom-model';
import { ItemBatchNoPopupComponent } from '../../item-receipt/item-batch-no-popup/item-batch-no-popup.component';
import { CreateShotCutItemComponent } from '@app/main/item-receipt/create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '@app/main/item-receipt/browse-items/browse-item.component';
import { EditExchangeRateDialogComponent } from '../edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';

@Component({
    selector: 'bill-create',
    templateUrl: './create.component.html',
    styleUrls: ['./../bill.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateComponent extends AppComponentBase implements OnInit {
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);
    canEditQty: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditQty);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canViewAccount);
    canChooseAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.chooseAccounts);
    canItemReceipt: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canItemReceipt);
    canPO: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.CanPurchase);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.editExchangeRate);
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('chartOfAccountInfo') chartOfAccountInfo: ChartAccountComboComponent;
    @ViewChild('staticTabs') staticTabs: TabsetComponent;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('billEditItem') editModal: BillEditItemComponent;
    @ViewChild('viewOrderItem') viewOrderModal: ViewOrderItemComponent;
    @ViewChild('viewItemReceiptModal') viewItemReceiptModal: ViewItemReceiptComponent;
    status: string = this.l("Publish");
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    chartOfAccountObj: ChartAccountCombo;
    isSubmitted: boolean = false;
    isFilterItemType: boolean = false;
    hide: boolean = false;
    moreSetting: boolean = false;
    Iscurrency: boolean = false;
    saving: boolean = false;
    date: Date = new Date();
    dueDate: Date = new Date();
    receiveDate: Date = new Date();
    eTa: Date = new Date();
    vendors: Array<string>;
    activeTap: number;
    oldMultiCurrencyId: number;
    locationId: number;
    disabledItem: boolean = false;
    disabledVendor: boolean = false;
    classId: string = "";
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    itemObj: any;
    lotObj: any;
    locationIds: any;
    multicurrencyIds: any;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    itemId: string;
    lotId: string;
    index: number;
    qty: number;
    itemReceiptInput: GetListItemReceiptInput;
    itemList: ItemListDetailCustom[];
    model: CreateBillInput;
    purchaseOrderInput: GetPurchaseOrderListInput;
    itemReceiptListItem: ItemReceiptSummaryOutput[];
    purchaseBalanceItemList: PurchaserOrderSummaryOutput[];
    loadingOrder: boolean = false;
    chartOfAccountId: string;
    accountId: string;
    accountObj: ChartAccountDetailOutput;
    disableAutoConvert: boolean;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    totalPO: number;
    totalItemReceipt: number;
    hideMultiCurrency: boolean;
    vendorName: string;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;


    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");   
   
    constructor(
        injector: Injector,
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        private _itemReceiptService: ItemReceiptServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private _batchNoService: BatchNoServiceProxy,
        private _billService: BillServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private titleService: Title,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewBill") + this.corarlApp);
    }

    updateStatus(status) {
        this.model.status = status;
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [3];
        this.getLockTransaction();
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
        if (this.model.receiveFrom == 2) {
            this.itemList = [];
            this.multicurrencyIds = [this.multiCurrencyId];
            this.getPurchaseListItem();
        }

        if (this.showExchangeRate) this.getExchange();

    }

    get showBatchNo(): boolean {
        return (this.model.receiveFrom == 3 || this.model.convertToItemReceipt) && this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }

    referenceSameAsGoodsMovement(): boolean {
        return this.model.receiveFrom != 3 ||
            this.appSession.tenant.billSetting == undefined ||
            this.appSession.tenant.billSetting.referenceSameAsGoodsMovement;
    }

    confirmPassword(form: NgForm, bool: boolean, event?: number) {
        this.isConfirm = true;
        this.isValidate = true;
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.itemList.length > 0 &&
            this.model.clearanceAccountId && this.model.vendorId && requireReference
        ) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
    }

    BrowseItem() {
        let modalRef = this.modalService.show(
            BrowseItemComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    isHasAccountId: false,
                    locationId: this.locationId,
                    includeService: true,
                    isPurchasePrice: true,
                    vendorId: this.model.vendorId,
                    currencyId: this.IsMultiCurrency ? +this.multiCurrencyId : this.model.currencyId,
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any[]) => {
            if (result && result.length) {
                result.map(s => {
                    this.addItem(s);
                });
            }
        });

    }

    confirm(params: any) {
        //validate lock     
        if (this.itemListsLock) {
            for (let lock of this.itemListsLock) {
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
                }
                else {
                    this.isValidate = false;
                }
            }
        }
    }

    getLockTransaction() {
        this.primengTableHelper.showLoadingIndicator();
        this._lockService.find(
            this.lockInput
        ).subscribe(result => {
            result.items.map(x => {

                let obj = GetListLockOutput.fromJS({
                    id: x.id,
                    lockDate: this.toLocalDate(x.lockDate),
                    isLock: x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime: x.expiredTime,
                    password: x.password,
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),
                });

                this.itemListsLock.push(obj);
            });
        });

    }


    locationChange(params) {
        if (this.activeTap == 0) {
            //remove assembly items
            this.itemList = this.itemList.filter(s => !s.key && !s.parentId);

            this.locationIds = [params];
            this.model.vendorId = undefined;
            let itemInput = new ItemIdsListInput();
            itemInput.date = moment(this.date);
            itemInput.locations = this.locationIds;
            itemInput.itemIds = [];
            this.itemList.map(x => {
                x.lotId = null;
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
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 4;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.qty = 1;
        this.model = new CreateBillInput();
        this.model.reference = "";
        this.model.itemReceiptReference = "";
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.itemReceiptListItem = Array<ItemReceiptSummaryOutput>();
        this.purchaseBalanceItemList = Array<PurchaserOrderSummaryOutput>();
        this.model.subTotal = 0;
        this.model.multiCurrencySubTotal = 0;
        this.model.multiCurrencyTotal = 0;
        this.model.tax = 0;
        this.vendors = [];
        this.activeTap = 0;
        this.model.status = 2;
        this.status = this.l("Publish");
        this.model.total = 0;
        this.purchaseOrderInput = new GetPurchaseOrderListInput();
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.itemList = Array<ItemListDetailCustom>();
        this.classId = String(this.appSession.tenant.classId);
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        this.model.currencyId = this.appSession.tenant.currencyId;

        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        if (this.IsMultiCurrency) {
            this.hideMultiCurrency = true;
            this.multiCurrencyId = String(this.appSession.tenant.currencyId);
            this.multicurrencyIds = [this.multiCurrencyId];
            this.symbolMultiCurrrency = this.currency;
        }

        if (this.appSession.tenant.defaultUserLocationId) {
            this.locationId = this.appSession.tenant.defaultUserLocationId;
            this.locationIds = [this.locationId];
        }
        else if (this.appSession.tenant.locationId) {
            this.locationId = this.appSession.tenant.locationId;
            this.locationIds = [this.locationId];
        }

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];

        this.disableAutoConvert = this.appSession.tenant.autoPostBill;
        if (this.disableAutoConvert == true) {
            this.model.convertToItemReceipt = true;
        }
    }
    /*********************************************************
     * @param number: 0 for item infor, 1 for account info
     * @todo implement below 
     *********************************************************/
    switchAccount(number: number) {
        if (this.activeTap == number) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherTap'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.activeTap = number;
                        //this.staticTabs.tabs[number].active = true;
                        this.itemList = [];
                        this.model.subTotal = 0;
                        this.model.tax = 0;
                        this.model.total = 0;
                        this.model.receiveFrom = number > 0 ? 1 : this.model.receiveFrom;
                    } else {
                        //this.staticTabs.tabs[number == 1 ? 0 : 1].active = true;
                    }
                }
            );
        } else {
            this.activeTap = number;
        }
    }


    onDateChangedReceivingDate(date) {
        if (date < this.date) {
            this.date = date;
        }
        this.generateBatchNos(this.receiveDate);
    }

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
    }

    selectedAccount(params) {
        this.accountObj = params instanceof Object ? params.item : null;
    }

    addAccount() {
        if (!this.accountObj || !this.accountObj.accountName) return;
        let obj = ItemListDetailCustom.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            description: this.accountObj.description,
            taxId: this.accountObj.tax ? this.accountObj.tax.id : null,
            tax: this.accountObj.tax,
            qty: this.qty,
            unitCost: 1,
            multiCurrencyUnitCost: 1,
            discountRate: 0,
            total: 1,
            inventoryAccountId: this.accountObj.id,
            inventoryAccount: this.accountObj,
            billItemId: null,

        });
        this.itemList.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        this.accountObj = new ChartAccountDetailOutput();
        this.accountId = "";
        this.chartOfAccountInfo.clearSelected();
    }

    getTotalBalancePurcahseItem() {
        this.disabledItem = true;
        if (this.model.receiveFrom == 2) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 2;
                        this.activeTap = 0;
                        this.itemList = [];
                        this.clearSelected();
                        this.getPurchaseListItem();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 2;
            this.activeTap = 0;
            this.clearSelected();
            this.itemList = [];
            this.getPurchaseListItem();
        }
        this.itemCombo.isFilterItemType = false;
        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getPurchaseListItem(event?: LazyLoadEvent) {

        this.purchaseOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.purchaseOrderInput.skipCount = this.purchaseOrderInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

        this.loadingOrder = true;
        this._purchaseOrderService.getPurchaseOrders(
            this.vendors,
            this.locationIds,
            this.multicurrencyIds,
            this.purchaseOrderInput.filter,
            this.purchaseOrderInput.sorting,
            this.purchaseOrderInput.maxResultCount,
            this.purchaseOrderInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.purchaseBalanceItemList = x.items;
            this.totalPO = x.totalCount;
        });
    }

    getItemReceiptItem() {
        this.disabledItem = false;
        if (this.model.receiveFrom == 3) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 3;
                        this.activeTap = 0;
                        this.clearSelected();
                        this.itemList = [];
                        this.getItemReceiptList();
                        this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
                    }
                }
            );
        } else {
            this.model.receiveFrom = 3;
            this.activeTap = 0;
            this.itemList = [];
            this.clearSelected();
            this.getItemReceiptList();
            this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
        }
        //this.itemCombo.isFilterItemType = true;
    }

    getItemReceiptList(event?: LazyLoadEvent) {
        //if (this.itemReceiptListItem.length > 0) return;//prevent to call api if has already init
        this.loadingOrder = true;
        this.disabledItem = true;

        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);

        this._itemReceiptService.getItemReceipts(
            this.vendors,
            this.locationIds,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemReceiptListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });

    }

    clearItem() {
        this.disabledItem = true;
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.itemList = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.itemList = [];
            this.clearSelected();
        }
        this.itemCombo.isFilterItemType = false;
        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }
    lotSelectedChange(params) {
        this.lotObj = params.obj;
    }

    journalSelected($event) {
        this.status = $event;
    }


    getVendorObjChange(params) {
        this.vendors = [];
        if (params) {
            this.model.vendorId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
            this.vendors.push(this.model.vendorId);
            this.chartOfAccountObj = {
                accountCode: params.obj.chartOfAccount ? params.obj.chartOfAccount.accountCode : "",
                accountName: params.obj.chartOfAccount ? params.obj.chartOfAccount.accountName : "",
                id: params.obj.chartOfAccount ? params.obj.chartOfAccount.id : "",
                item: params.obj.chartOfAccount
            };
            if (this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.clearanceAccountId = params.obj.chartOfAccount ? params.obj.chartOfAccount.id : "";
        } else {
            this.model.vendorId = undefined;
            this.model.billingAddress = new Address();
            this.model.shippingAddress = new Address();
            this.model.clearanceAccountId = undefined;
        }

        this.vendorName = params.obj.vendorName;
    }

    qtyChange(billItem: ItemListDetailCustom) {
        this.updateSubitemsQty(billItem);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();

        if (!(billItem.useBatchNo || billItem.trackSerial || billItem.trackExpiration)) return;

        if (billItem.itemBatchNos && billItem.itemBatchNos.length == 1) {
            billItem.itemBatchNos[0].qty = billItem.qty;
        }
    }

    updateSubitemsQty(billItem: ItemListDetailCustom) {
        if (billItem.key) {
            this.itemList.filter(s => s.parentId == billItem.key).map(i => { i.qty = this.trimRoundValue(i.subitemQty * billItem.qty) });
        }
    }

    addSubitems(billItem: ItemListDetailCustom) {
        this.loadingOrder = true;

        let input = new GetSubitemInput();
        input.pernetId = billItem.itemId;
        input.locationId = this.locationId;

        this._itemService.getSubitems(input)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe((result) => {
                result.items.map(s => {
                    let subItem = this.initBillItem(s, this.trimRoundValue(s.qty * billItem.qty));
                    subItem.parentId = billItem.key;
                    subItem.display = billItem.item.showSubItems;
                    subItem.subitemQty = s.qty;
                    this.itemList.push(subItem);
                });
            }, err => {
                this.itemList = this.itemList.filter(f => f.key != billItem.key);
            });
    }

    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/
    addItem(params) {
        if (!params) return;
        params.itemTypeId = params.itemType.id;

        let obj = this.initBillItem(params, this.qty);

        this.itemId = null;
        this.itemObj = null;
        this.lotObj = null;
        this.qty = 1;

        if (params.itemType.name == "Assembly") {
            obj.key = Guid.create().toString();
            this.addSubitems(obj);
        }

        if (obj.useBatchNo || obj.trackSerial || obj.trackExpiration) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];

        if (params.useBatchNo && params.autoBatchNo) {
            let input = new GenerateBatchNoInput();
            input.itemIds = [obj.itemId];
            input.date = moment(this.toUTCDate(this.date));
            this._batchNoService.generateBatchNo(input).subscribe(result => {
                if (result.items && result.items.length) obj.itemBatchNos[0].batchNumber = result.items[0].batchNumber;
                this.itemList.push(obj);
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();
            });
        }
        else {
            this.itemList.push(obj);
            this.calculateTotalItem();
            this.calculateMultiCurrencyTotalItem();
        }

    }

    initBillItem(params, qty: number): ItemListDetailCustom {
        let accId, acc;
        //if (params.itemType.name == "Service") {
        if (!params.itemType.displayInventoryAccount) {
            accId = params.purchaseAccountId;
            acc = params.purchaseAccount;
        } else {
            accId = this.appSession.tenant.transitAccountId;
            acc = this.appSession.tenant.transitAccount;
        }
        let obj = ItemListDetailCustom.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            //purchaseOrderItem: PurchaseOrderItemSummaryOut,
            itemId: params.id,
            lotId: params.lotId,
            item: params,
            description: "",
            taxId: params.purchaseTaxId,
            itemTypeId: params.itemType.id,
            tax: params.purchaseTax,
            qty: qty,
            unitCost: params.purchaseCost && (!this.IsMultiCurrency || +this.multiCurrencyId == this.model.currencyId) ? params.purchaseCost : 0,
            multiCurrencyUnitCost: this.IsMultiCurrency && params.purchaseCost ? params.purchaseCost : 0,
            discountRate: 0,
            total: params.purchaseCost,
            inventoryAccountId: accId,
            inventoryAccount: acc,
            itemReceiptId: null,
            orginalQtyFromPurchase: 0,
            displayInventoryAccount: params.itemType.displayInventoryAccount,
            useBatchNo: params.useBatchNo,
            autoBatchNo: params.autoBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });

        return obj;
    }


    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount,
            (params.itemReceiptId && !this.canEditQty), params.orderNumber ? true : false, this.symbolMultiCurrrency, this.IsMultiCurrency, Number(this.locationId), this.model.useExchangeRate);
        this.index = index;
    }
    updateItem(params: ItemListDetailCustom, index) {
        let obj = ItemListDetailCustom.fromJS({
            id: params.id,
            orderNumber: params.orderNumber,
            orderItemId: params.orderItemId,
            purchaseOrderItem: params.purchaseOrderItem,
            itemId: params.itemId,
            lotId: params.lotId,
            item: params.item,
            description: params.description,
            taxId: params.taxId,
            tax: params.tax,
            qty: params.qty,
            unitCost: params.unitCost,
            discountRate: params.discountRate,
            total: params.total,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            itemReceiptId: params.itemReceiptId,
            multiCurrencyUnitCost: params.multiCurrencyUnitCost,
            multiCurrencyTotal: params.multiCurrencyTotal,
            key: params.key,
            parentId: params.parentId,
            displayInventoryAccount: params.displayInventoryAccount,
            useBatchNo: params.useBatchNo,
            autoBatchNo: params.autoBatchNo,
            itemBatchNos: params.itemBatchNos,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });
        this.itemList[this.index] = obj;
        this.updateSubitemsQty(obj);

        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    deleteItem(index: number) {
        let billItem = this.itemList[index];
        let key = billItem.key;
        this.itemList.splice(index, 1);

        if (key) {
            this.itemList = this.itemList.filter(s => !s.parentId || s.parentId !== key);
        }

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


    private calculateMultiCurrencyTotalItem() {
        this.model.multiCurrencySubTotal = 0;
        this.model.multiCurrencyTax = 0;
        for (let i of this.itemList) {
            let multisubTotal = this.trimRoundValue(i.qty * i.multiCurrencyUnitCost);
            let totaldiscount = this.trimRoundValue((multisubTotal * i.discountRate) / 100);

            i.multiCurrencyTotal = this.trimRoundValue(multisubTotal - totaldiscount);// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = this.trimRoundValue(i.multiCurrencyTotal * taxRate);//get total tax of item

            this.model.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.model.multiCurrencyTax += totalTaxRate;
        }
        this.model.multiCurrencyTotal = this.model.multiCurrencySubTotal + this.model.multiCurrencyTax;
    }

    /****************************
    /* End Edit table list ******
    /****************************/

    checkNumber(params): number {
        if (!params.purchaseOrderItem) return;
        if (params.purchaseOrderItem.totalBillQty == 0) {
            let v = (params.purchaseOrderItem.unit - (params.purchaseOrderItem.totalReceiptBillQty + params.purchaseOrderItem.totalReceiptQty)) - params.purchaseOrderItem.totalBillQty;
            return v;
        } else {
            let v = params.purchaseOrderItem.unit - (params.purchaseOrderItem.totalReceiptBillQty + params.purchaseOrderItem.totalReceiptQty);
            return v;
        }
    }

    addItemFromPurchase(id: string) {
        this.loadingOrder = true;
        this.disabledItem = true;
        this._purchaseOrderService.getItemPuchaseOrders(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                x.purchaseOrderItems.map(y => {
                    let POObj = PurchaseOrderItemSummaryOut.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        unit: y.unit,
                        total: y.total,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100,
                        multiCurrencyTotal: y.multiCurrencyTotal,
                        mulitCurrencyUnitCost: y.mulitCurrencyUnitCost,
                        lotId: y.lotId,
                    });
                    let accId, acc;
                    if (y.item.inventoryAccountId) {
                        accId = this.appSession.tenant.transitAccountId;
                        acc = this.appSession.tenant.transitAccount;
                    } else {
                        accId = y.item.purchaseAccountId;
                        acc = y.item.purchaseAccount;
                    }
                    let obj = ItemListDetailCustom.fromJS({
                        id: y.id,
                        orderNumber: x.orderNumber,
                        orderItemId: y.id,
                        purchaseOrderId: x.id,
                        purchaseOrderItem: POObj,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        qty: y.remain,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: accId,
                        inventoryAccount: acc,
                        billItemId: null,
                        remain: y.remain,
                        orginalQtyFromPurchase: y.remain,
                        itemName: y.item.itemName,
                        multiCurrencyTotal: y.multiCurrencyTotal,
                        multiCurrencyUnitCost: y.mulitCurrencyUnitCost,
                        displayInventoryAccount: true,
                        useBatchNo: y.useBatchNo,
                        autoBatchNo: y.autoBatchNo,
                        lotId: y.lotId,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });

                    if (obj.useBatchNo || obj.trackSerial || obj.trackExpiration) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];

                    if (this.oldMultiCurrencyId) {
                        if (this.oldMultiCurrencyId != x.multiCurrencyId) {
                            this.message.error(
                                this.l('CanNotPurchaseOrderDifferentCurrency')
                            ); return;
                        }
                        else {
                            this.itemList.push(obj);
                        }
                    }
                    else {
                        this.itemList.push(obj);
                        this.oldMultiCurrencyId = x.multiCurrencyId;
                    }

                });

                this.disabledVendor = true;
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];
                this.multicurrencyIds = [x.multiCurrencyId];
                this.model.clearanceAccountId = x.vendor.chartOfAccount.id;
                this.chartOfAccountObj = {
                    accountCode: x.vendor.chartOfAccount.accountCode,
                    accountName: x.vendor.chartOfAccount.accountName,
                    id: x.vendor.chartOfAccount.id,
                    item: x.vendor.chartOfAccount
                };
                this.model.multiCurrencyTax = x.multiCurrencyTax;
                this.multiCurrencyId = String(x.multiCurrencyId);
                this.symbolMultiCurrrency = this.Iscurrency == true ? x.multiCurrency.code : this.currency;
                this.model.multiCurrencySubTotal = x.multiCurrencySubTotal;
                this.model.multiCurrencyTotal = x.multiCurrencyTotal;
                this.chartOfAccount.addAccount(this.chartOfAccountObj);
                this.model.vendorId = x.vendorId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.model.reference = x.reference;
                this.model.itemReceiptReference = x.reference;
                if (this.vendors.length == 0) {
                    this.vendors.push(this.model.vendorId);
                    this.getPurchaseListItem();
                }
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();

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

                if (this.showBatchNo) this.generateBatchNos(this.receiveDate);

            }
            );
    }

    addItemFromReceipt(id: string) {
        this.loadingOrder = true;

        this._itemReceiptService.getItemReceiptItems(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.itemReceiptId = x.id;
                this.date = new Date(x.date.toString());
                this.eTa = new Date(x.date.toString());
                this.dueDate = new Date(x.date.toString());
                this.receiveDate = new Date(x.date.toString());
                this.model.reference = this.referenceSameAsGoodsMovement() ? x.reference : "";
                this.model.itemReceiptReference = x.reference;
                //clear variable
                this.itemObj = null;
                this.lotObj = null;
                this.hide = true;
                x.itemReceiptItems.map(y => {
                    let obj = ItemListDetailCustom.fromJS({
                        id: y.id,//store temp for check is show button delete in UI                       
                        purchaseOrderItem: x.itemReceiptItems,
                        orderItemId: y.purchaseOrderItemId,
                        purchaseOrderId: y.purchaseOrderId,
                        orderNumber: y.orderNumber,
                        itemId: y.itemId,
                        item: y.item,
                        lotId: y.toLotId,
                        lotDetail: y.toLotDetail,
                        description: y.description,
                        taxId: y.item.purchaseTaxId,//take default temp from item 
                        tax: y.item.purchaseTax,//take default temp from item 
                        qty: y.qty,
                        unitCost: y.unitCost,
                        multiCurrencyUnitCost: 0,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: x.clearanceAccountId,//take default from item receipt header account
                        inventoryAccount: x.clearanceAccount,
                        itemReceiptId: y.id,
                        orginalQtyFromPurchase: 0,
                        displayInventoryAccount: true,
                        useBatchNo: y.useBatchNo,
                        autoBatchNo: y.autoBatchNo,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration,
                        itemBatchNos: !y.itemBatchNos ? [] : !y.trackExpiration ? y.itemBatchNos :
                            y.itemBatchNos.map(m => {
                                if (m.expirationDate) m.expirationDate = moment(this.toLocalDate(m.expirationDate));
                                return m;
                            })
                    });

                    this.itemList.push(obj);
                });
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();
                this.disabledVendor = true;
                this.disabledItem = false;
                this.model.vendorId = x.vendorId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.clearanceAccountId = x.vendor.accountId;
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

    clearSelected() {
        this.oldMultiCurrencyId = null;
        this.disabledVendor = false;
        this.hide = false;
        this.itemId = null;
        this.lotId = null;
        this.classId = String(this.appSession.tenant.classId);
        //this.model.clearanceAccountId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.tax = 0;
        this.model.subTotal = 0;
        this.model.itemReceiptId = null;
        this.model.recieptDate = null;
     
    }

    onDateChangedDueDate(date) {
        if (!date) return;
        this.dueDate = date;
        if (this.dueDate < this.date) {
            this.date = this.dueDate;
        }
    }

    onDateChangedBillDate(date) {
        if (!date) return;
        this.date = date;
        this.dueDate = this.date;
        this.eTa = this.date;

        if (this.model.receiveFrom != 3) {
            this.receiveDate = this.date;
            this.generateBatchNos(this.receiveDate);
        }

        if (this.showExchangeRate) this.getExchange();
    }

    onEtdChange(date: Date) {
        if (!date) return;
        if (this.eTa < this.date) {
            this.date = this.eTa;
        }
    }

    
    viewOrder(id: string) {
        this.viewOrderModal.showFromBill(id, this.canSeePrice);
    };

    viewItemReceipt(id: string) {
        this.viewItemReceiptModal.show(id);
    };

    private save(form, bool: boolean): void {

        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();

        this.model.classId = Number(this.classId);
        this.model.multiCurrencyId = Number(this.multiCurrencyId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.date = moment(this.toUTCDate(this.date));
        this.model.dueDate = moment(this.toUTCDate(this.dueDate));
        this.model.eta = moment(this.toUTCDate(this.eTa));
        this.model.recieptDate = moment(this.toUTCDate(this.receiveDate));
        this.model.billItems = this.itemList.map(x => {
            let obj = CreateOrUpdateBillItemInput.fromJS({
                itemReceiptId: x.itemReceiptId,
                purchaseOrderId: x.purchaseOrderId,
                id: null,
                orderItemId: x.orderItemId,
                itemId: x.itemId,
                item: x.item,
                lotId: x.lotId,
                description: x.description,
                taxId: x.taxId,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                itemTypeId: x.item != null ? x.item.itemTypeId : null,
                orginalQtyFromPurchase: x.orginalQtyFromPurchase,
                itemName: x.itemName,
                key: x.key,
                parentId: x.parentId,
                displayInventoryAccount: x.displayInventoryAccount,
                itemBatchNos: !x.itemBatchNos ? [] : !x.trackExpiration ? x.itemBatchNos :
                    x.itemBatchNos.map(m => {
                        let b = new BatchNoItemOutput();
                        b.init(m);
                        if (b.expirationDate) b.expirationDate = moment(this.toUTCDate(b.expirationDate.toDate()));
                        return b;
                    })
            });
            return obj;
        });
        this._billService.create(this.model)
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

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        //this.checkListError();
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.itemList.length > 0 &&
            this.model.clearanceAccountId && this.model.vendorId && requireReference
        ) {
            this.confirm(this.model);
            if (this.isValidate == false) {
                this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    deleteAllItem() {
        this.oldMultiCurrencyId = null;
        this.itemList = [];
        this.hide = false;
        this.disabledVendor = false;
        //this.disabledItem = false;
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

    hasOrder(): boolean {
        return this.itemList && this.itemList.find(s => s.orderItemId != undefined) != undefined;
    }

    showOrderItem(item: ItemListDetailCustom) {
        let modalRef = this.modalService.show(
            EditPurchaseOrderItemPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    vendorId: this.model.vendorId,
                    vendorName: this.vendorName,
                    locationIds: [this.locationId],
                    currencyIds: this.multiCurrencyId && this.multiCurrencyId != "" ? [+this.multiCurrencyId] : [],
                    itemId: item.itemId,
                    exceptId: item.itemReceiptId,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSaved.subscribe((y: PurchaseOrderItemFroBillDto) => {
            let orderItem = PurchaseOrderItemSummaryOut.fromJS({
                id: y.id,
                itemId: y.itemId,
                qty: y.qty,
                remain: y.remainQty,
                total: y.total,
                unitCost: y.unitCost,
            });

            item.orderNumber = y.orderNumber;
            item.orderItemId = y.id;
            item.purchaseOrderId = y.orderId;
        });
    }

    removeOrderItem(item: ItemListDetailCustom) {
        item.orderNumber = null;
        item.orderItemId = null;
        item.purchaseOrderId = null;
    }

    editSubitem(item: ItemListDetailCustom) {
        let modalRef = this.modalService.show(
            EditBillSubitemsPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedBillItem: item,
                    itemList: this.itemList,
                },
                ignoreBackdropClick: true,
            }
        );
    }

    editItemBatchNos(item) {
        let modalRef = this.modalService.show(
            ItemBatchNoPopupComponent,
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

    generateBatchNos(date: Date) {
        if (!this.showBatchNo) return;

        var autoBatchItems = this.itemList.filter(s => s.useBatchNo && s.autoBatchNo);
        if (!autoBatchItems || !autoBatchItems.length) return;

        let input = new GenerateBatchNoInput();
        input.itemIds = autoBatchItems.map(m => m.itemId);
        input.date = moment(this.toUTCDate(date));
        this._batchNoService.generateBatchNo(input).subscribe(result => {
            if (result.items && result.items.length) {
                autoBatchItems.map(i => {
                    let find = result.items.find(f => f.itemId == i.itemId);
                    if (find) {
                        if (!i.itemBatchNos || !i.itemBatchNos.length) i.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: i.qty })];
                        i.itemBatchNos.map(b => b.batchNumber = find.batchNumber);
                    }
                });
            }
        });
    }

    onAutoInventory(event) {
        if (event && this.showBatchNo) this.generateBatchNos(this.receiveDate);
    }

    fitlerTypeSubmit(param: number) {
        if (param == 1) {
            this.filterType = 1;
            this.filterTypeName = "Contain";
        } else if (param == 2) {
            this.filterType = 2;
            this.filterTypeName = "StartWith";
        }
        else {
            this.filterType = 3;
            this.filterTypeName = "Exact";
        }

    }
    resultFetch(params) {
        if (params != undefined && params.length) {
            let obj = params.find(x => x.obj.isDefaultLot);
            obj = obj != undefined ? obj.obj : params[0].obj;
            this.addItem(obj);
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
