import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import * as moment from 'moment';
import { NgForm } from '@angular/forms';
import {
    ItemIssueVendorCreditServiceProxy, ItemIssueVendorCreditDetailOutput, EntityDtoOfGuid, UpdateItemIssueVendorCreditInput,
    CAddress as Address, CreateOrUpdateItemIssueVendorCreditItemInput, VendorCreditServiceProxy, UpdateItemIssueVendorCreditInputStatus, ItemServiceProxy, ItemSummaryDetailOutput, VendorSummaryDetailOutput, ItemIdsListInput, ItemReceiptSummaryOutput, GetListItemReceiptInput, VendorCreditSummaryOutput, ItemReceiptServiceProxy, ChartAccountSummaryOutput, UpdateItemIssueInputReceiveFrom, UpdateItemIssueVendorCreditInputReceiveFrom, ItemReceiptItemSummaryOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';
import { ActivatedRoute } from '@angular/router';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { ItemIssueVendorCreditPopupComponent } from '@app/main/item-issue-vendor-credits/edit-item-popup/edit-item-popup.component';
import { ViewVendorCreditPopupComponent } from '@app/main/item-issue-vendor-credits/view-vendor-credit-popup/view-vendor-credit-popup.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { finalize, retry } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ViewItemReceiptPurchaseComponent } from '@app/main/vendor-credits/view-receipt-popup/view-receipt-popup.component';
import { SwitchViewItemIssueComponent } from '@app/main/item-issue-vendor-credits/switch-view -item-Issue-vendor-credit/switch-view-item-issue.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('itemIssueEditItem') editModal: ItemIssueVendorCreditPopupComponent;
    @ViewChild('viewVendorCreditModal') viewVendorCreditModal: ViewVendorCreditPopupComponent;
    @ViewChild('viewItemReceiptPurchaseModal') viewItemReceiptPurchaseModal: ViewItemReceiptPurchaseComponent;
    @ViewChild('dataTable') dataTable: DataTable;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    @ViewChild('switchViewIssueComponent') switchViewIssueComponent: SwitchViewItemIssueComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    hide: boolean = false;
    saving: boolean = false;
    errorBalanceQtyList = [];
    date: Date;
    lockDate: Date;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice); 
    canSeeVendorCredit: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canvendorCredit) ||
    this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canVendorCredit);
    canSeeItemReceiptPurchase: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canItemRceiptPurchase) ||
    this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canitemReceiptPurchase);

   
   
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    updateItemIssueIds: string;
    // chartOfAccountObj: ChartAccountCombo;
    isDisabled: boolean = false;
    itemList: ItemListDetailCustomDto[];
    itemListOriginalList: ItemListDetailCustomDto[];
    itemVendorCreditListItem: VendorCreditSummaryOutput[];
    itemIssueListItem: ItemReceiptSummaryOutput[];
    locationId: number;
    locationIds: any;
    disableItem: boolean = false;
    classId: string;
    loadingItemInfo: boolean;
    itemObj: any;
    itemId: string;
    status: string;
    totalItemReceipt: number = 0;
    index: number;
    disabled: boolean = false;
    circular: boolean = false;
    qty: number = 1;
    vendors: Array<string>;
    itemReceiptInput: GetListItemReceiptInput;
    modelUpdate: UpdateItemIssueVendorCreditInput;
    model: ItemIssueVendorCreditDetailOutput;
    loadingOrder: boolean = false;
    vendorCreditHeaderList: any = [];
    errorValidationList: any[];
    customers: any[] = [];
    loadingItemlist: boolean;
    disabledVendor: boolean = false;
    loading: boolean;
    entity: EntityDtoOfGuid;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    disableDisplayCombo: boolean;
    receiveFrom: string;
    filter: string;
    totalItems: number;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    constructor(injector: Injector,
        private _itemIssueService: ItemIssueVendorCreditServiceProxy,
        private _vendorCreditService: VendorCreditServiceProxy,
        private titleService: Title, private _route: ActivatedRoute,
        private _itemReceiptPurchaseService: ItemReceiptServiceProxy,
        private _lockService: LockServiceProxy,
        private _itemService: ItemServiceProxy,
        private modalService: BsModalService,
    ) {
        super(injector);
        this.updateItemIssueIds = this._route.snapshot.params['id'];
    }

    ngOnInit() {
        this.initVariable();
        //this.getVendorCreditHeaderList();
        this.getDetail();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6,10];
        this.getLockTransaction();
    }
    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelUpdate.isConfirm = this.isConfirm;
        this.modelUpdate.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId
            && this.itemList.length > 0
            && requireReference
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
                        s.transactionNo == this.model.issueNo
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
        this.modelUpdate.status = status;
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 11;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.itemIssueListItem = Array<ItemReceiptSummaryOutput>();
        this.itemVendorCreditListItem = Array<VendorCreditSummaryOutput>();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new ItemIssueVendorCreditDetailOutput();
        this.entity = new EntityDtoOfGuid();
        this.modelUpdate = new UpdateItemIssueVendorCreditInput();
        //this.chartOfAccountObj = new ChartAccountCombo();
        this.status = this.l("Publish");
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.date = new Date();
        this.disabledVendor = true;

    }

    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._itemIssueService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                this.locationIds = x.locationId ? [x.locationId] : [];
                this.itemList = x.items.map(i => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: i.id,
                        itemId: i.itemId,
                        item: i.item,
                        description: i.description,
                        qty: i.qty,
                        unitCost: i.unitCost,
                        qtyOnHand: i.item.qtyOnHand,
                        discountRate: i.discountRate * 100,
                        total: i.total,
                        inventoryAccountId: i.inventoryAccountId,
                        inventoryAccount: i.inventoryAccount,
                        purchaseAccountId: i.purchaseAccountId,
                        purchaseAccount: i.purchaseAccount,
                        vendorCreditItemId: i.vendorCreditItemId,
                        fromLotId: i.fromLotId,
                        fromLotDetail: i.fromLotId,
                        itemReceiptItemId: i.itemReceiptPurhcaseItemId,
                        useBatchNo: i.item.useBatchNo,
                        itemBatchNos: i.itemBatchNos,
                        trackSerial: i.trackSerial,
                        trackExpiration: i.trackExpiration
                    });
                    return obj;
                });
                this.itemListOriginalList = Object.assign([], this.itemList);
                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                this.date = this.toLocalDate(x.date);
                this.lockDate = this.toLocalDate(x.date);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();

                let vendorObj = VendorSummaryDetailOutput.fromJS({
                    id: x.vendorId,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName,
                    accountId: x.vendor.accountId
                });

                setTimeout(() => {
                    this.vendorCombo.addItem(vendorObj);
                }, 10);

                this.classId = String(x.classId);
                this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
                this.modelUpdate.status = x.statusCode == 2 ? UpdateItemIssueVendorCreditInputStatus._2 : UpdateItemIssueVendorCreditInputStatus._1;
                this.locationId = x.locationId;
                if (x.receiveFrom == 13) {
                    this.disabledVendor = true;
                    this.disableItem = true;
                    this.hide = true;
                    this.model.receiveFrom = 13;
                    this.isDisabled = true;
                    this.receiveFrom = this.l("VendorCredit");
                }
                else if (x.receiveFrom == 12) {
                    this.isDisabled = false;
                    this.disableItem = true;
                    this.disabledVendor = true;
                    this.hide = true;
                    this.model.receiveFrom = 12;
                    this.receiveFrom = this.l("ItemReceiptPurchases");

                } else {
                    this.isDisabled = false;
                    this.model.receiveFrom = 1;
                    this.receiveFrom = this.l("None");

                }

                let newTitle = `${this.l("Update")} ${this.l("ItemIssue")} (${x.transactionTypeName})`;
                this.titleService.setTitle(newTitle + this.corarlApp);
            });

    }

    locationChange(id) {
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
        }, 10);
        this.locationIds = [id];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.locations = this.locationIds;
        itemInput.isFilterAverageCost = true;
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.fromLotId = null;
            itemInput.itemIds.push(x.itemId);
        });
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
        this.disabledVendor = false;
        //if (this.model.receiveFrom == 13) {


        //    this.getVendorCreditListItem();
        //}
        //if (this.model.receiveFrom == 12) {


        //    this.getItemReceiptList();

        //}
    }


    onDateChangedDate(date) {
        this.itemCombo.filterItem("", date);
    }

    clearSelected() {
        this.disabled = false;
        this.isDisabled = false;
        this.hide = false;
        this.disableItem = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.disabledVendor = false;
    }
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    getVendorObjChange(params) {
        if (params.obj) {
            this.model.vendorId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
            this.customers = [];
            this.customers.push(this.model.vendorId);
            //this.getVendorCreditHeaderList();
        } else {
            this.model.vendorId = undefined;
        }
        //if (this.model.receiveFrom == 13) {


        //    this.getVendorCreditListItem();
        //}
        //if (this.model.receiveFrom == 12) {


        //    this.getItemReceiptList();

        //}
    }

    //getVendorCreditHeaderList(event?: LazyLoadEvent) {
    //    this.loadingOrder = true;
    //    let maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
    //    let skipCount = this.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

    //    this._vendorCreditService.getVendorCreditHeader(this.customers, this.locationIds, this.filter, null, maxResultCount > 0 ? maxResultCount : this.maxResultCount, skipCount)
    //        .pipe(finalize(() => this.loadingOrder = false))
    //        .subscribe(x => {
    //            this.vendorCreditHeaderList = x.items;
    //            this.totalItems = x.totalCount;
    //        });
    //}

    onDateChanged(date) {
        if (!date) return;
        this.date = date;
        this.itemCombo.filterItem("", date);
        this.loadingItemlist = true;
        let items = [];
        let dateInput = this.date ? moment(this.date) : moment();
        for (let i of this.itemList) {
            items.push(i.itemId);
        }
    }

    viewCredit(id: string) {
        this.viewVendorCreditModal.show(id);
    }

    addItemFromVendorCredit(id: string) {
        this.loadingItemlist = true;
        this._vendorCreditService.getVendorCreditItems(id, moment(this.date))
            .pipe(finalize(() => this.loadingItemlist = false))
            .subscribe(x => {
                this.model.vendorId = x.vendorId;
                this.model.vendorCreditId = x.id;
                this.locationIds = [x.locationId];
                this.locationId = this.locationId;
                this.disabledVendor = true;
                this.model.itemReceiptPurchaseId = null;
                this.hide = true;
                x.itemDetail.map(y => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: null,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        qty: y.qty,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        vendorCreditItemId: y.id,
                        inventoryAccount: y.item.inventoryAccount,
                        fromLotId: y.fromLotId,
                        fromLotDetail: y.lotDetail,
                        purchaseAccountId: y.item.purchaseAccountId,
                        purchaseAccount: y.item.purchaseAccount,
                        useBatchNo: y.item.useBatchNo,
                        itemBatchNos: y.itemBatchNos,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });
                    this.itemList.push(obj);
                });
                this.calculateTotalItem();
                this.model.reference = x.reference;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                let objVendor = new VendorSummaryDetailOutput({
                    accountId: x.vendor.accountId,
                    chartOfAccount: null,
                    id: x.vendor.id,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName
                });
                this.vendorCombo.addItem(objVendor);
            });
    }

    switchViewIssue(receiveFrom: number) {
        let selected: any[] = [];
        this.itemList.map(m => {
            if (m.itemBatchNos && m.itemBatchNos.length) {
                m.itemBatchNos.map(b => selected.push({ id: m.itemReceiptItemId, batchNoId: b.batchNoId }));
            }
            else {
                selected.push({ id: m.itemReceiptItemId, batchNoId: undefined });
            }
        });
        this.switchViewIssueComponent.show(receiveFrom, selected, this.model.id, this.itemList.length > 0 ? this.model.itemReceiptPurchaseNo : "", this.model.receiveFrom == 1 ? true : false, this.locationId,this.model.vendorId);       
    }
    addItem(params) {

        if (!params || params.length == 0) {
            return;
        }
        if (this.model.receiveFrom == 1) {

            for (var i of params) {
                let obj = ItemListDetailCustomDto.fromJS({
                    id: null,
                    itemId: i.id,
                    item: i,
                    qtyOnHand: i.qtyOnHand,
                    description: "",
                    taxId: i.saleTaxId,
                    tax: i.saleTax,
                    qty: this.qty ? this.qty : 1,
                    unitCost: 0,
                    discountRate: 0,
                    total: i.salePrice,
                    inventoryAccountId: i.inventoryAccountId,
                    inventoryAccount: i.inventoryAccount,
                    purchaseAccountId: i.purchaseAccountId,
                    purchaseAccount: i.purchaseAccount,
                    vendorCreditItemId: null,
                    fromLotId: i.lotId,
                    itemReceiptItemId: null,
                    useBatchNo: i.useBatchNo,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration
                });
                this.itemList.push(obj);
            }
            this.model.itemReceiptPurchaseId = null;
            this.model.vendorCreditId = null;
            this.calculateTotalItem();
            this.itemId = null;
            this.itemObj = null;
            this.qty = 1;
        }

        else if (this.model.receiveFrom == 13) {
            var id = params[0].id;
            this.isDisabled = true;
            this.addItemFromVendorCredit(id);
        }
        else if (this.model.receiveFrom == 12) {
            var id = params[0].itemReceiptId;
            this.addItemFromReceipt(id, params);
        }

    }
    
    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.disableItem, params.orderNumber ? true : false, this.locationId);
        this.index = index;
    }

    updateItem(x: ItemListDetailCustomDto, ind) {
        this.model.items.map(y => {
            let obj = CreateOrUpdateItemIssueVendorCreditItemInput.fromJS({
                id: x.id,
                vendorCreditItemId: x.vendorCreditItemId,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                total: x.total,
                fromLotId: x.fromLotId,
                accountId: x.inventoryAccountId,
                discountRate: x.discountRate / 100,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qtyOnHand
                })
            });
            this.model.items[this.index] = obj;
        });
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
        this.itemList = [];
        this.disabled = false;
        this.isDisabled = false;
        this.hide = false;
        this.model.total = 0;
        this.disabledVendor = false;
    }

    private calculateTotalItem() {
        this.model.total = 0;
        for (let i of this.itemList) {
            let subTotal = i.qty * i.unitCost;
            let total = (subTotal * i.discountRate) / 100;
            i.total = subTotal - total;
            this.model.total += i.total;
        }
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelUpdate.id = this.model.id;
        this.modelUpdate.billingAddress = this.model.billingAddress;
        this.modelUpdate.classId = Number(this.classId);
        // this.modelUpdate.accountId = this.model.accountId;
        this.modelUpdate.vendorCreditId = this.model.vendorCreditId;
        this.modelUpdate.itemReceiptPurchaseId = this.model.itemReceiptPurchaseId;
        this.modelUpdate.vendorId = this.model.vendorId;
        this.modelUpdate.receiveFrom = this.model.receiveFrom == 1 ? UpdateItemIssueVendorCreditInputReceiveFrom._1 : (this.model.receiveFrom == 13 ? UpdateItemIssueVendorCreditInputReceiveFrom._13 : UpdateItemIssueVendorCreditInputReceiveFrom._12);
        this.modelUpdate.date = moment(this.toUTCDate(this.date));
        this.modelUpdate.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelUpdate.locationId = Number(this.locationId);
        this.modelUpdate.memo = this.model.memo;
        this.modelUpdate.issueNo = this.model.issueNo;
        this.modelUpdate.reference = this.model.reference;
        this.modelUpdate.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelUpdate.shippingAddress = this.model.shippingAddress;
        this.modelUpdate.total = this.model.total;
        this.modelUpdate.currencyId = this.appSession.tenant.currencyId;
        this.modelUpdate.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemIssueVendorCreditItemInput.fromJS({
                id: x.id,
                vendorCreditItemId: x.vendorCreditItemId,
                itemReceiptPurhcaseItemId: x.itemReceiptItemId,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                total: x.total,
                fromLotId: x.fromLotId,
                inventoryAccountId: x.inventoryAccountId,
                purchaseAccountId: x.purchaseAccountId,
                cogsAccountId: x.purchaseAccountId,
                oginalQtyFromPurchase: x.originalQty,
                discountRate: x.discountRate / 100,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qty
                }),
                itemBatchNos: x.itemBatchNos
            });
            return obj;
        });
        this._itemIssueService.update(this.modelUpdate)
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
        if ( form.valid && this.classId && this.locationId
            && this.itemList.length > 0
            && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false ){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    checkListError() {
        this.errorBalanceQtyList = [];
        this.errorValidationList = [];
        for (let i of this.itemList) {
            if (i.inventoryAccountId == null || !i.qty) {
                this.errorValidationList.push(i.item ? i.item.itemName : i.inventoryAccount.accountName);
            }
        }
    }
    // Functionality for check qty of item if bigger than balance of qty of stock
    checkQtyBalanceError() {
        this.errorBalanceQtyList = [];
        for (let i of this.itemList) {
            if (i.qty > i.qtyOnHand) {
                this.errorBalanceQtyList.push({
                    itemName: i.item.itemName,
                    qty: i.qty,
                    qtyOnHand: i.qtyOnHand
                });
            }
        }
    }

    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.clearSelected();
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    getListReceiptItem() {
        if (this.model.receiveFrom == 12) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 12;
                        this.receiveFrom = this.l('ItemReceiptPurchases');
                        this.clearSelected();
                        this.itemList = [];
                        //this.getItemReceiptList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 12;
            this.receiveFrom = this.l('ItemReceiptPurchases');
            //this.activeTap = 0;
           // this.getItemReceiptList();
            this.itemIssueListItem = [];
            this.clearSelected();

        }
        //this.itemCombo.isFilterItemType = true;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
    }

    getItemReceiptList(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);

        this._itemReceiptPurchaseService.getItemReceiptForVendorCredits(
            this.vendors,
            this.locationIds,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount,
            this.model.id

        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }

    addItemFromReceipt(id: string, params: Array<ItemReceiptItemSummaryOutput>) {
        this.loadingOrder = true;
        this._itemReceiptPurchaseService.getItemReceiptItemVendorCredits(id, this.model.id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.itemReceiptPurchaseId = x.id;

                if (this.model.itemReceiptPurchaseId != x.id) {
                    this.model.reference = x.reference;
                    this.model.itemReceiptPurchaseNo = x.receiveNo;
                }                
                this.itemObj = null;
                this.hide = true;
                this.itemList = [];
                let values: any[] = [];
                for (var i of params) {
                    let exist = x.itemReceiptItems.find(s => s.id == i.id && (!s.itemBatchNos || s.itemBatchNos.length == 0 || s.itemBatchNos[0].batchNoId == i['batchNoId']));
                    if (exist != null) {
                        let existingOriginalItem = this.itemListOriginalList.find(s => s.itemReceiptItemId == i.id);
                        let obj = ItemListDetailCustomDto.fromJS({
                            id: existingOriginalItem != null ? existingOriginalItem.id : null,
                            itemId: exist.itemId,
                            fromLotId: exist.toLotId,
                            description: exist.description,
                            taxId: exist.item.purchaseTaxId,
                            qty: i.qty,
                            originalQty: exist.qty,
                            unitCost: exist.unitCost,
                            discountRate: exist.discountRate / 100,
                            total: exist.total,
                            inventoryAccountId: exist.item.inventoryAccountId,
                            purchaseAccountId: exist.item.purchaseAccountId,
                            vendorCreditItemId: null,
                            item: exist.item,
                            multiCurrencyTotal: exist.total,
                            multiCurrencyUnitCost: exist.unitCost,
                            itemReceiptItemId: exist.id,
                            itemReceiptPurhcaseItemId: exist.id,
                            useBatchNo: i.useBatchNo,
                            itemBatchNos: i.itemBatchNos,
                            trackSerial: i.trackSerial,
                            trackExpiration: i.trackExpiration
                        })                      

                        let find = values.find(f => f.itemReceiptItemId == i.id);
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
                this.model.vendorId = x.vendorId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
               // this.model.reference = x.reference;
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
    
    getVendorCreditListItem(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);
        this._vendorCreditService.getVendorCreditHeader(
            this.vendors,
            this.locationIds,
            null, null, null, null,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemVendorCreditListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }

    getLisItemIssueVendorCredit() {
        if (this.model.receiveFrom == 13) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 13;
                        this.receiveFrom = this.l("VendorCredit");
                        this.clearSelected();
                        this.itemList = [];
                    }
                }
            );
        } else {
            this.model.receiveFrom = 13;
            this.receiveFrom = this.l("VendorCredit");
            this.itemVendorCreditListItem = [];
           
        }
        //this.itemCombo.isFilterItemType = true;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    viewItemReceipt(id: string) {
        this.viewItemReceiptPurchaseModal.show(id, this.model.id);
    };
    clearItem() {
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.receiveFrom = this.l('None');
                        this.itemList = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.receiveFrom = this.l('None');
            this.itemList = [];
            this.clearSelected();
        }
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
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
                    editQty: this.model.receiveFrom != 13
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

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
    }

}
