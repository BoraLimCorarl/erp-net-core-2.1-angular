import { Component, OnInit, Injector, ViewChild, Input } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import * as moment from 'moment';
import {
    ItemReceiptServiceProxy, CreateItemReceiptInput, CAddress as Address, CreateOrUpdateItemReceiptItemInput,
    PurchaseOrderServiceProxy, GetPurchaseOrderListInput, PurchaserOrderSummaryOutput, BillSummaryOutput, ItemSummaryOutput, ChartAccountSummaryOutput,
    BillServiceProxy, GetListBillOutput, GetListBillInput, ItemReceiptItemDetailOutput, PurchaseOrderItemSummaryOut, VendorSummaryDetailOutput, LotSummaryOutput,
    ItemIdsListInput, ItemServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, BatchNoItemOutput, BatchNoServiceProxy, GenerateBatchNoInput, CreateItemInput, GetItemListInputFindFilterType,
    JournalTransactionTypeAppserviceServiceProxy
} from '@shared/service-proxies/service-proxies';

import { ViewOrderItemComponent } from './../view-order-popup/view-order-popup.component';
import { ViewBillItemComponent } from './../view-bill-popup/view-bill-popup.component';
import { ItemReceiptEditItemComponent } from './../edit-popup/edit-popup.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { WriteKeyExpr } from '@angular/compiler';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '@node_modules/ngx-bootstrap';
import { ItemBatchNoPopupComponent } from '../item-batch-no-popup/item-batch-no-popup.component';
import { CreateShotCutItemComponent } from '../create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '../browse-items/browse-item.component';
import { PrintBarcodeComponent } from '@app/main/items/print-barcode/print-barcode.component';
import { result } from 'lodash';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateComponent extends AppComponentBase implements OnInit {
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('paginatorBill') paginatorBill: Paginator;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('itemReceiptEditItem') editModal: ItemReceiptEditItemComponent;
    @ViewChild('viewOrderItem') viewOrderModal: ViewOrderItemComponent;
    @ViewChild('viewBillItem') viewBillModal: ViewBillItemComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    @ViewChild('printBarcodeComponent') printBarcodeComponent: PrintBarcodeComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    hide: boolean = false;
    saving: boolean = false;
    date: Date;
    isAutoSequence: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    itemList: ItemListDetailCustom[];
    createItems: CreateItemInput;
    locationId: number;
    disableItem: boolean = false;
    classId: string;
    itemObj: any;
    vendorObj: VendorSummaryDetailOutput;
    itemId: string;
    locationIds: Array<number>;
    multicurrencyIds: any;
    oldMultiCurrencyId: number;
    status: string;
    index: number;
    disabled: boolean = false;
    circular: boolean = false;
    qty: number = 1;
    viewTitle : string;
    vendors: Array<string>;
    model: CreateItemReceiptInput;
    billListItem: BillSummaryOutput[];
    billInput: GetListBillInput;
    purchaseOrderInput: GetPurchaseOrderListInput;
    purchaseBalanceItemList: PurchaserOrderSummaryOutput[];
    loadingOrder: boolean = false;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canBill: boolean = (this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canBill) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canBill));
    canPO: boolean = (this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canPO) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canPO));
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);

    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    requireReference: boolean;
    totalBills: number;
    totalPO: number;

    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    constructor(injector: Injector, private _itemReceiptService: ItemReceiptServiceProxy,
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private _billService: BillServiceProxy,
        private _batchNoService: BatchNoServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _transactionType: JournalTransactionTypeAppserviceServiceProxy
    ) {
        super(injector);
       
    }

    ngOnInit() {
        this.vendorObj = new VendorSummaryDetailOutput;
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2, 10];
        this.getLockTransaction();
        this.getTextViewTitle();
       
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
        if (form.valid && this.classId && this.locationId
            && this.model.clearanceAccountId && this.model.vendorId
            && this.itemList.length > 0
            && requireReference
        ) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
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
                } else { this.isValidate = false; }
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
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),
                    password: x.password,
                });
                this.itemListsLock.push(obj);
            });
        });


    }
    
    getTextViewTitle(){
           
        this._transactionType.getTransactionType(1).subscribe(result =>{
                   this.viewTitle = result.name;
                   let newTitle = `${this.l("CreateNewItemReceipt")} (${this.viewTitle})`;
                   this.titleService.setTitle(newTitle + this.corarlApp);
        });
    }

    updateStatus(status) {
        this.model.status = status;
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 2;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }

        this.requireReference = checkerAutoNo.requireReference;
        this.purchaseOrderInput = new GetPurchaseOrderListInput();
        this.billInput = new GetListBillInput();
        this.billListItem = Array<BillSummaryOutput>();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.purchaseBalanceItemList = Array<PurchaserOrderSummaryOutput>();
        this.model = new CreateItemReceiptInput();
        this.model.total = 0;
        this.model.status = 2;
        this.model.reference = "";
        this.status = this.l("Publish");
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<ItemListDetailCustom>();
        this.date = new Date();
        this.vendors = [];
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.clearanceAccountId = this.appSession.tenant.transitAccountId;
        if (this.model.clearanceAccountId) {
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.transitAccount.accountCode,
                accountName: this.appSession.tenant.transitAccount.accountName,
                id: this.appSession.tenant.transitAccountId,
                item: this.appSession.tenant.transitAccount
            };
            if (this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
        }
        this.classId = String(this.appSession.tenant.classId);

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }

        this.locationIds = this.locationId ? [this.locationId] : [];
    }

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
    }

    locationChange(params) {
        this.model.vendorId = undefined;
        this.locationIds = [params];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.toLotId = null;
            itemInput.itemIds.push(x.itemId);
        });
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
            this.vendorCombo.filterVendor("");
        }, 10);

        this._itemService.checkItemExist(itemInput).subscribe(x => {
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

    getTotalBalancePurcahseItem() {
        if (this.model.receiveFrom == 2) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 2;
                        this.itemList = [];
                        this.getPurchaseList();
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 2;
            this.itemList = [];
            this.clearSelected();
            this.getPurchaseList();
        }
    }
    getPurchaseList(event?: LazyLoadEvent) {
        this.purchaseOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.purchaseOrderInput.skipCount = this.purchaseOrderInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);
        this.loadingOrder = true;
        this._purchaseOrderService.getPurchaseOrders(
            this.vendors,
            this.locationIds,
            null,
            this.purchaseOrderInput.filter,
            this.purchaseOrderInput.sorting,
            this.purchaseOrderInput.maxResultCount,
            this.purchaseOrderInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.purchaseBalanceItemList = x.items;
            this.totalPO = x.totalCount;
        });
    }

    getBillItem() {
        if (this.model.receiveFrom == 3) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 3;
                        this.itemList = [];
                        this.clearSelected();
                        this.getBillList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 3;
            this.itemList = [];
            this.clearSelected();
            this.getBillList();
        }
    }

    getBillList(event?: LazyLoadEvent) {
        this.billInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorBill, event);
        this.billInput.skipCount = this.billInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorBill, event);
        this.loadingOrder = true;
        this.disableItem = true;
        this._billService.getBills(
            this.vendors,
            this.locationIds,
            this.billInput.filter,
            this.billInput.sorting,
            this.billInput.maxResultCount,
            this.billInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.billListItem = x.items;
            this.totalBills = x.totalCount;
        });
    }

    clearItem() {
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
    }

    clearSelected() {

        this.oldMultiCurrencyId = null;
        this.multicurrencyIds = [];
        this.disabled = false;
        this.hide = false;
        this.disableItem = false;
        this.vendors = [];
        this.model.vendorId = null;
        this.classId = String(this.appSession.tenant.classId);
        // this.locationId = this.appSession.tenant.locationId;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    getVendorObjChange(params) {
        this.vendors = [];
        if (params && params.obj) {
            this.model.vendorId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
            this.vendors.push(this.model.vendorId);
        } else {
            this.model.vendorId = undefined;
        }

    }

    qtyChange(item: ItemListDetailCustom, event) {
        this.calculateTotalItem();

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
    }

    onDateChanged(date: Date) {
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
                    if (find) i.itemBatchNos.map(b => b.batchNumber = find.batchNumber);
                });
            }
        });
    }

    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/
    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustom.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            //purchaseOrderItem: PurchaseOrderItemSummaryOut,
            itemId: params.id,
            lotId: params.lotId,
            toLotId: params.lotId,
            lotDetail: params.lotDetail,
            item: params,
            description: "",
            taxId: params.purchaseTaxId,
            tax: params.purchaseTax,
            qty: params.trackSerial ? 1 : this.qty ? this.qty : 1,
            unitCost: params.purchaseCost ? params.purchaseCost : 0,
            discountRate: 0,
            total: params.purchaseCost,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            billItemId: null,
            originalQtyFormPurchaseOrder: 0,
            useBatchNo: params.useBatchNo,
            autoBatchNo: params.autoBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });

        if (obj.useBatchNo || obj.trackSerial || obj.trackExpiration) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];

        this.itemId = null;
        this.itemObj = null;
        this.qty = 1;

        if (params.useBatchNo && params.autoBatchNo) {
            let input = new GenerateBatchNoInput();
            input.itemIds = [obj.itemId];
            input.date = moment(this.toUTCDate(this.date));
            this._batchNoService.generateBatchNo(input).subscribe(result => {
                if (result.items && result.items.length) obj.itemBatchNos[0].batchNumber = result.items[0].batchNumber;
                this.itemList.push(obj);
                this.calculateTotalItem();
            });
        }
        else {
            this.itemList.push(obj);
            this.calculateTotalItem();
        }

    }

    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, this.disableItem, params.orderNumber ? true : false, Number(this.locationId));
        this.index = index;
    }

    updateItem(params: any, ind) {
        this.itemList[this.index] = params;
        this.calculateTotalItem();
    }

    deleteItem(index: number) {
        this.itemList.splice(index, 1);
        this.calculateTotalItem();
        if (this.itemList.length == 0) {
            this.disabled = false;
            this.hide = false;
            this.disableItem = false;
        }
    }

    deleteAllItem() {
        this.oldMultiCurrencyId = null;
        this.itemList = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
    }

    private calculateTotalItem() {
        this.model.total = 0;
        for (let i of this.itemList) {
            let subTotal = this.round(i.qty * i.unitCost, this.roundingDigit || 2);
            let total = this.round((subTotal * i.discountRate) / 100, this.roundingDigit || 2);
            i.total = this.round(subTotal - total, this.roundingDigit || 2);
            this.model.total += i.total;
        }
    }

    /****************************
    /* End Edit table list ******
    /****************************/
    addItemFromPurchase(id: string) {
        this.loadingOrder = true;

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
                        discountRate: y.discountRate,
                        lotId: y.lotId,
                    });
                    let obj = ItemListDetailCustom.fromJS({
                        id: y.id,//id temp to check existing in item list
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
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        billItemId: null,
                        remain: y.remain,
                        originalQtyFormPurchaseOrder: y.remain,
                        itemName: y.item.itemName,
                        useBatchNo: y.useBatchNo,
                        autoBatchNo: y.autoBatchNo,
                        toLotId: y.lotId,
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
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];
                // this.multicurrencyIds = [x.multiCurrencyId];
                this.disabled = true;
                this.model.vendorId = x.vendorId;
                this.vendorObj = VendorSummaryDetailOutput.fromJS({
                    id: x.vendor.id,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName,
                });
                this.vendorCombo.addItem(this.vendorObj);
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.calculateTotalItem();
                if (this.vendors.length == 0) {
                    this.vendors.push(this.model.vendorId);
                    this.getPurchaseList();
                }

                if (this.showBatchNo) this.onDateChanged(this.date);
            }
            );
    }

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

    viewOrder(id: string) {
        let canSeePrice = this.canSeePrice || this.canSeePriceInventoryTransaction;
        this.viewOrderModal.showFromItemReceipt(id, canSeePrice);
    };

    viewBill(id: string) {
        this.viewBillModal.show(id, this.canSeePrice);
    };

    addItemFromBill(id: string) {
        this.loadingOrder = true;
        this._billService.getBillItems(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                //clear variable
                this.itemObj = null;
                this.model.billId = x.id;
                x.billItems.map(y => {
                    let POObj = PurchaseOrderItemSummaryOut.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        toLotId: y.lotId,
                        toLotDetail: y.lotDetail,
                        unit: y.qty,
                        total: y.total,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100
                    });
                    let obj = ItemListDetailCustom.fromJS({
                        id: y.id,
                        //orderNumber: x.billNo,
                        orderItemId: y.orderItemId,
                        purchaseOrderItem: POObj,
                        itemId: y.itemId,
                        item: y.item,
                        toLotId: y.lotId,
                        toLotDetail: y.lotDetail,
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        qty: y.qty,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        billItemId: y.id,
                        remain: y.qty,
                        originalQtyFormPurchaseOrder: 0,
                        purchaseOrderId: y.purchaseOrderId,
                        useBatchNo: y.useBatchNo,
                        autoBatchNo: y.autoBatchNo,
                        itemBatchNos: y.itemBatchNos,
                        trackExpiration: y.trackExpiration,
                        trackSerial: y.trackSerial
                    });
                    if (obj.useBatchNo || obj.trackSerial || obj.trackExpiration) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];
                    this.itemList.push(obj);
                });

                this.disabled = true;
                this.hide = true;
                this.model.reference = x.reference;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.classId = String(x.classId);
                this.model.vendorId = x.vendorId;
                this.vendorObj = VendorSummaryDetailOutput.fromJS({
                    id: x.vendor.id,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName,
                });
                this.vendorCombo.addItem(this.vendorObj);
                this.calculateTotalItem();

                if (this.showBatchNo) this.onDateChanged(this.date);
            }
            );
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.date = moment(this.toUTCDate(this.date));
        this.model.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemReceiptItemInput.fromJS({
                id: null,
                orderItemId: x.orderItemId,
                billItemId: x.billItemId,
                purchaseOrderId: x.purchaseOrderId,
                lotId: x.toLotId,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                originalQtyFromPurchaseOrder: x.originalQtyFormPurchaseOrder,
                itemName: x.itemName,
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
        this._itemReceiptService.create(this.model)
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
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }

        if (form.valid && this.classId && this.locationId
            && this.model.clearanceAccountId && this.model.vendorId
            && this.itemList.length > 0
            && requireReference
        ) {
            this.confirm(this.model);
            if (this.isValidate == false) {
                this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    reset(form: NgForm) {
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


    BrowseItem() {
        let modalRef = this.modalService.show(
            BrowseItemComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',

                initialState: {
                    isHasAccountId: true,
                    locationId: this.locationId,
                    isPurchasePrice: true,
                    vendorId: this.model.vendorId,
                    currencyId: this.model.currencyId,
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

    printBarcode() {
        let params: any[] = [];
        this.itemList.filter(x => (x.item != null || x.item != undefined) && x.item.barcode != undefined).map(v => {
            let find = params.find(t => t.id == v.item.id);

            if (find) {
                find.qty += v.qty;
            }
            else {
                let obj = {
                    qty: v.qty,
                    id: v.item.id,
                    itemCode: v.item.itemCode,
                    itemName: v.item.itemName,
                    barcode: v.item.barcode
                }
                params.push(obj);
            }
        });
        this.printBarcodeComponent.show(params);
    }

}




export class ItemListDetailCustom extends ItemReceiptItemDetailOutput {
    remain: number;
    originalQtyFormPurchaseOrder: number;
    itemName: string;
    init(data?: any) {
        super.init(data);
        if (data) {
            this.id = data["id"];
            this.remain = data["remain"];
            this.originalQtyFormPurchaseOrder = data["originalQtyFormPurchaseOrder"];
            this.itemName = data["itemName"];
        }
    }

    static fromJS(data: any): ItemListDetailCustom {
        let result = new ItemListDetailCustom();
        result.init(data);
        return result;
    }
}
