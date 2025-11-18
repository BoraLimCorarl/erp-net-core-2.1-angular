import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import {
    ItemReceiptServiceProxy, CAddress as Address, CreateOrUpdateItemReceiptItemInput,
    PurchaseOrderServiceProxy, GetPurchaseOrderListInput, PurchaserOrderSummaryOutput, ItemReceiptDetailOutput,
    BillServiceProxy, BillSummaryOutput, GetListBillInput, ItemReceiptItemDetailOutput, UpdateItemReceiptInput,
    UpdateItemReceiptInputReceiveFrom, PurchaseOrderItemSummaryOut, UpdateItemReceiptInputStatus,
    ChartAccountSummaryOutput, ItemSummaryOutput, VendorSummaryOutput, VendorSummaryDetailOutput,
    LotSummaryOutput, ItemServiceProxy, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, BatchNoItemOutput, GenerateBatchNoInput, BatchNoServiceProxy, GetItemListInputFindFilterType
} from '@shared/service-proxies/service-proxies';

import { ViewOrderItemComponent } from './../view-order-popup/view-order-popup.component';
import { ItemReceiptEditItemComponent } from './../edit-popup/edit-popup.component';
import { ViewBillItemComponent } from './../view-bill-popup/view-bill-popup.component';
import { ActivatedRoute } from '@angular/router';

import { ChartAccountCombo, ChartAccountComboComponent  } from './../../shared/chart-account-combo.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '@node_modules/ngx-bootstrap';
import { ItemBatchNoPopupComponent } from '../item-batch-no-popup/item-batch-no-popup.component';
import { CreateShotCutItemComponent } from '../create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '../browse-items/browse-item.component';

@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./../item-receipt.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    @ViewChild('paginator') paginator: Paginator; 
    @ViewChild('paginatorBill') paginatorBill: Paginator; 
    @ViewChild('itemReceiptEditItem') editModal: ItemReceiptEditItemComponent;
    @ViewChild('viewOrderItem') viewOrderModal: ViewOrderItemComponent;
    @ViewChild('viewBillItem') viewBillModal: ViewBillItemComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;  
    disabled: boolean = false;
    disableItem: boolean = false;
    receivedate: Date;
    itemList: ItemListDetailCustom[];
    locationId: number;
    classId: string;
    itemObj: any;
    loading: boolean = false;
    itemId: string;
    multicurrencyIds: any;
    oldMultiCurrencyId: number;
    hide: boolean = false;
    index: number;
    requireReference: boolean;
    circular: boolean = false;
    status: string;
    qty: number = 1;
    locationIds: any;
    vendorIds: Array<string>;
    model: ItemReceiptDetailOutput;
    modelEdit: UpdateItemReceiptInput;
    billListItem: BillSummaryOutput[];
    billInput: GetListBillInput;
    purchaseOrderInput: GetPurchaseOrderListInput;
    purchaseBalanceItemList: PurchaserOrderSummaryOutput[];
    loadingOrder: boolean = false;
    chartOfAccountObj: ChartAccountCombo;  
    originalReceiveFrom: number;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canBill: boolean = (this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canBill) || 
                        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canBill));
    canPO: boolean =   (this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canPO) ||
                         this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canPO));
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) ||
                              this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    isAutoSequence: boolean = false;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    vendorObj: VendorSummaryDetailOutput;
    disableDisplayCombo: boolean;
    totalBills: number;
    totalPO: number;
    lockDate: Date ;

    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    constructor(injector: Injector, private _itemReceiptService: ItemReceiptServiceProxy,
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        private _billService: BillServiceProxy,
        private _route: ActivatedRoute,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private _batchNoService: BatchNoServiceProxy,
        private titleService: Title,
        private modalService: BsModalService
    ) {
        super(injector);
        
      //  this.titleService.setTitle(this.l("UpdateItemReceipt") + this.corarlApp);
    }

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    ngOnInit() {
        this.purchaseOrderInput = new GetPurchaseOrderListInput();
        this.billInput = new GetListBillInput();
        this.modelEdit = new UpdateItemReceiptInput();
        this.billListItem = Array<BillSummaryOutput>();
        this.purchaseBalanceItemList = Array<PurchaserOrderSummaryOutput>();
        this.model = new ItemReceiptDetailOutput();
        this.model.total = 0;
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.vendorIds = [];
        this.itemList = Array<ItemListDetailCustom>();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.getDetail();
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 2;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }

        this.requireReference = checkerAutoNo.requireReference;
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
        this.getLockTransaction();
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
        if (this.isValidate == true && form.valid && this.classId && this.locationId &&
            this.model.clearanceAccountId && this.model.vendorId &&
            this.itemList.length > 0 && requireReference
        ) {
            this.save(form, false);
        } else {
            this.scrollTop();
        }      
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.receivedate);
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.date);
                let olddays = oldDate.diff(lockDate, "days");
                
                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.receiveNo
                    );

                if ((days <= 0 || olddays <= 0) && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);
                    this.isValidate = true;
                    return;
                }else{this.isValidate = false;}
            }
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
                    isHasAccountId : true,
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

    locationChange(params) {
        this.model.vendorId = undefined;
        this.locationIds = [params];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.receivedate);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.toLotId = null;
            itemInput.itemIds.push(x.itemId);
        });
        setTimeout(() => {
            this.itemCombo.filterItem("", this.receivedate);
            this.vendorCombo.filterVendor("");
        }, 10);

        //if (this.model.receiveFrom == 2) {
        //    this.getPurchaseList();
        //} else if (this.model.receiveFrom == 3) {
        //    this.getBillList();
        //}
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

    getDetail() {
        this.loading = true;
       
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._itemReceiptService.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;               
                this.locationIds = x.locationId ? [x.locationId] : [];
                this.model.itemReceiptItems = x.itemReceiptItems.map(i => {
                    i.discountRate = i.discountRate * 100;
                    return i;
                });
                this.oldMultiCurrencyId = x.multiCurrencyId;
                this.originalReceiveFrom = x.receiveFrom;
                this.receivedate = this.toLocalDate(x.date);
                this.lockDate = this.toLocalDate(x.date);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
                this.itemList = x.itemReceiptItems.map(i => {
                    let obj = ItemListDetailCustom.fromJS({
                        remain: i.purchaseOrderItem ? i.purchaseOrderItem.remain : 0,
                        id: i.id,
                        orderNumber: i.orderNumber,
                        orderItemId: i.orderItemId,
                        purchaseOrderItem: i.purchaseOrderItem,
                        purchaseOrderId: i.purchaseOrderId,
                        itemId: i.itemId,
                        item: i.item,
                        toLotId: i.toLotId,
                        toLotDetail: i.toLotDetail,
                        description: i.description,
                        qty: i.qty,
                        originalQty: i.qty,
                        unitCost: i.unitCost,
                        discountRate: i.discountRate,
                        total: i.total,
                        inventoryAccountId: i.inventoryAccountId,
                        inventoryAccount: i.inventoryAccount,
                        billItemId: i.billItemId,
                        billItem: i.billItem,
                        useBatchNo: i.useBatchNo,
                        autoBatchNo: i.autoBatchNo,
                        trackSerial: i.trackSerial,
                        trackExpiration: i.trackExpiration,
                        itemBatchNos: !i.itemBatchNos ? [] : !i.trackExpiration ? i.itemBatchNos :
                            i.itemBatchNos.map(m => {
                                if (m.expirationDate) m.expirationDate = moment(this.toLocalDate(m.expirationDate));
                                return m;
                            })
                    });
                    return obj;
                });
                    this.originalReceiveFrom = x.receiveFrom;
                    this.receivedate = this.toLocalDate(x.date);
                    this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                    this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();                   
                    this.locationId = x.locationId;
                    this.disabled = this.model.receiveFrom == 3 || this.model.receiveFrom == 2;
                    this.vendorIds.push(this.model.vendorId);
                    this.chartOfAccountObj = {
                        accountCode: x.clearanceAccount.accountCode,
                        accountName: x.clearanceAccount.accountName,
                        id: x.clearanceAccount.id,
                        item: x.clearanceAccount
                    };
                    if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
                if (x.receiveFrom == 2) {
                        this.disableItem = true;
                        this.getPurchaseList();
                    }
                    if (x.receiveFrom == 3) {
                        this.getBillList();
                        this.hide = true;
                        this.disableItem = true;
                    }
                    this.classId = String(x.classId);
                    this.chartOfAccountObj = {
                        accountCode: x.clearanceAccount ? x.clearanceAccount.accountCode : "",
                        accountName: x.clearanceAccount ? x.clearanceAccount.accountName : "",
                        id: x.clearanceAccountId,
                        item: x.clearanceAccount
                    };

                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);

                this.vendorObj = VendorSummaryDetailOutput.fromJS({
                    accountId: x.vendor.accountId,
                    id: x.vendorId,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName
                });

                setTimeout(() => {
                    this.vendorCombo.addItem(this.vendorObj);
                }, 10);

                this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
                this.modelEdit.status = x.statusCode == 2 ? UpdateItemReceiptInputStatus._2 : UpdateItemReceiptInputStatus._1;
                let newTitle = `${this.l("Update")} ${this.l("ItemReceipt")} (${x.transactionTypeName})`;
                 this.titleService.setTitle(newTitle + this.corarlApp);
            });
               
    }

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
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
                        this.disableItem = true;
                    }
                }
            );
        } else {
            this.model.receiveFrom = 2;
            this.itemList = [];
            this.getPurchaseList();
            this.clearSelected();
        }
    }

    getPurchaseList(event?: LazyLoadEvent) {
        this.purchaseOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.purchaseOrderInput.skipCount = this.purchaseOrderInput.filter || !event? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);
        this.loadingOrder = true;
        this._purchaseOrderService.getPurchaseOrders(
            this.vendorIds,
            this.locationIds,
            null,
            this.purchaseOrderInput.filter,
            this.purchaseOrderInput.sorting,
            this.purchaseOrderInput.maxResultCount,
            this.purchaseOrderInput.skipCount
        )
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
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
                        this.getBillList();
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 3;
            this.itemList = [];
            this.getBillList();
            this.clearSelected();
        }
        this.disableItem = true;
    }
    getBillList(event?: LazyLoadEvent) {
        this.billInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorBill, event);
        this.billInput.skipCount = this.billInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorBill, event);
        this.loadingOrder = true;
        this._billService.getBills(
            this.vendorIds,
            this.locationIds,
            this.billInput.filter,
            this.billInput.sorting,
            this.billInput.maxResultCount,
            this.billInput.skipCount
        )
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.billListItem = x.items;
                this.totalBills = x.totalCount;
        });
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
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
        this.disabled = false;
        this.hide = true;
        this.disableItem = false;
        this.vendorIds = [];
        //this.model.vendorId = "";
        //this.locationId = "";
        //this.classId = "";
        this.model.billId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;

        // reassign value of original data if receive from is the same from getDetail 
        if (this.originalReceiveFrom == this.model.receiveFrom) {
            this.itemList = this.model.itemReceiptItems.map(i => {
                let obj = ItemListDetailCustom.fromJS({
                    remain: i.purchaseOrderItem ? i.purchaseOrderItem.remain : 0,
                    id: i.id,
                    orderNumber: i.orderNumber,
                    orderItemId: i.orderItemId,
                    purchaseOrderItem: i.purchaseOrderItem,
                    purchaseOrderId: i.purchaseOrderId,
                    itemId: i.itemId,
                    item: i.item,
                    description: i.description,
                    qty: i.qty,
                    originalQty: i.qty,
                    unitCost: i.unitCost,
                    discountRate: i.discountRate,
                    total: i.total,
                    inventoryAccountId: i.inventoryAccountId,
                    inventoryAccount: i.inventoryAccount,
                    billItemId: i.billItemId,
                    billItem: i.billItem,
                    useBatchNo: i.useBatchNo,
                    autoBatchNo: i.autoBatchNo,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration,
                    itemBatchNos: i.itemBatchNos,
                });
                return obj;
            });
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

    getVendorObjChange(params) {
        this.vendorIds = [];
        if (params && params.obj) {
            this.model.vendorId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
            
            this.vendorIds.push(this.model.vendorId);
            
        } else {
            this.model.vendorId = undefined;
        }
        //if (this.model.receiveFrom == 2) {
        //    this.getPurchaseList();
        //}
        //else if (this.model.receiveFrom == 3) {
        //    this.getBillList();
        //}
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
            purchaseOrderItem: null,
            itemId: params.id,
            item: params,
            toLotId: params.lotId,
            lotDetail: params.lotDetail,
            description: "",
            taxId: params.purchaseTaxId,
            tax: params.purchaseTax,
            qty: this.qty,
            remain: null,
            unitCost: params.purchaseCost ? params.purchaseCost : 0,
            discountRate: 0,
            total: params.purchaseCost,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            billItemId: null,
            billNo: '',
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
            input.date = moment(this.toUTCDate(this.receivedate));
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
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, this.disableItem, params.orderNumber ? true : false,Number(this.locationId));
        this.index = index;
    }
    updateItem(params: any, ind) {
        this.itemList[this.index] = params;
        this.calculateTotalItem();
    }
    deleteItem(index: number) {
        this.itemList.splice(index, 1);
        this.calculateTotalItem();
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
                        remain: y.remain,
                        discountRate: y.discountRate, 
                        lotId : y.lotId,                       
                    });
                    let obj = ItemListDetailCustom.fromJS({
                        id: null,
                        orderNumber: x.orderNumber,
                        orderItemId: y.id,
                        purchaseOrderId: x.id,
                        purchaseOrderItem: POObj,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        originalQty: y.unit,
                        qty: y.unit,//y.unit - (y.totalReceiptQty + y.totalBillQty),
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        billItemId: null,
                        billNo: '',
                        remain: y.unit,
                        useBatchNo: y.useBatchNo,
                        autoBatchNo: y.autoBatchNo,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration,
                        toLotId : y.lotId, 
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
                this.multicurrencyIds = [x.multiCurrencyId];
                this.model.vendorId = x.vendorId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.calculateTotalItem();               
                if (this.vendorIds.length == 0) {
                    this.vendorIds.push(this.model.vendorId);
                    this.getPurchaseList();
                }

                if (this.showBatchNo) this.onDateChanged(this.receivedate);
            }
        );
    }

    viewOrder(id: string) {
        let canSeePrice = this.canSeePrice || this.canSeePriceInventoryTransaction;
        this.viewOrderModal.showFromItemReceipt(id, canSeePrice);
    };

    viewBill(id: string) {
        this.viewBillModal.show(id, this.canSeePrice);
    };

    deleteAllItem() {
        this.oldMultiCurrencyId = null;
        this.itemList = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
    }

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
                        lotDetail: y.lotDetail,
                        unit: y.qty,
                        total: y.total,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100,
                        //totalBillQty: y.totalBillQty,
                    });
                    let obj = ItemListDetailCustom.fromJS({
                        id: null,
                        orderNumber: x.billNo,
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
                        purchaseOrderId: y.purchaseOrderId,
                        billItemId: y.id,
                        useBatchNo: y.useBatchNo,
                        autoBatchNo: y.autoBatchNo,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration,
                        itemBatchNos: y.itemBatchNos
                    });

                    if (obj.useBatchNo || obj.trackSerial || obj.trackExpiration) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];

                    let existing = this.checkIfExist(this.itemList, "itemId", y.itemId);
                    if (!existing.bool) {
                        this.itemList.push(obj);
                    } else {
                        let oldQty = this.itemList[existing.key].qty + obj.qty;
                        this.itemList[existing.key] = obj;
                        this.itemList[existing.key].qty = oldQty;
                    }
                });
                this.disabled = true;
                this.hide = true;
                this.model.reference = x.reference;
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.classId = String(x.classId);
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.model.vendorId = x.vendorId;
                this.calculateTotalItem();

                if (this.showBatchNo) this.onDateChanged(this.receivedate);
            }
        );
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.vendorId = this.model.vendorId;
        this.modelEdit.clearanceAccountId = this.model.clearanceAccountId;
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.total = this.model.total;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.date = moment(this.toUTCDate(this.receivedate));
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.receiveFrom = this.model.receiveFrom == 1 ? UpdateItemReceiptInputReceiveFrom._1 : (this.model.receiveFrom == 2 ? UpdateItemReceiptInputReceiveFrom._2 : UpdateItemReceiptInputReceiveFrom._3);
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.receiptNo = this.model.receiveNo;
        this.modelEdit.billId = this.model.billId;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemReceiptItemInput.fromJS({
                id: x.id,
                orderItemId: x.orderItemId,
                billItemId: x.billItemId,
                purchaseOrderId: x.purchaseOrderId,
                itemId: x.itemId,
                lotId: x.toLotId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                itemName: x.item.itemName,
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
        this._itemReceiptService.update(this.modelEdit)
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
        if ( form.valid && this.classId && this.locationId &&
            this.model.clearanceAccountId && this.model.vendorId &&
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
    
    // Functionality for display has-error class css 
    checkFieldError(i: ItemListDetailCustom): boolean {
        let b = false;
        if (i.id != null) {
            if (i.purchaseOrderItem != null && i.purchaseOrderItem.remain == 0) {
                if (i.qty > i.originalQty) {
                    b = true;
                }
            }

            if (i.purchaseOrderItem != null && i.purchaseOrderItem.remain != 0) {
                let q = i.remain - (i.qty - i.originalQty);
                if (q < 0) {
                    b = true;
                }
            }
        } else {// check if add manual from PO for more 
            if (i.remain != null && i.remain != 0 && i.qty > i.remain) {
                b = true;
            }
        }
        return b;
    }

    private reset(form: NgForm) {
        form.reset();
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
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

    qtyChange(item: ItemListDetailCustom, event) {
        this.calculateTotalItem();

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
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
}


export class ItemListDetailCustom extends ItemReceiptItemDetailOutput {
    remain: number;
    originalQty: number;
    init(data?: any) {
        super.init(data);
        if (data) {
            this.id = data["id"];
            this.remain = data["remain"];  
            this.originalQty = data["originalQty"];          
        }
    }

    static fromJS(data: any): ItemListDetailCustom {
        let result = new ItemListDetailCustom();
        result.init(data);
        return result;
    }
}
