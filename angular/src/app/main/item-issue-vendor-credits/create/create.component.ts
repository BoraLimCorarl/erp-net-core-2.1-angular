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
    ItemIssueVendorCreditServiceProxy, CreateItemIssueVendorCreditInput, ItemServiceProxy,
    CAddress as Address, CreateOrUpdateItemIssueVendorCreditItemInput, VendorCreditServiceProxy, ItemSummaryDetailOutput, ItemIdsListInput, VendorSummaryDetailOutput, ItemReceiptSummaryOutput, GetListItemReceiptInput, ItemIssueVendorCreditSummaryOutput, ItemReceiptServiceProxy, VendorCreditSummaryOutput, ChartAccountSummaryOutput, ItemReceiptItemSummaryOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy,
    JournalTransactionTypeAppserviceServiceProxy
} from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';
import { ItemIssueVendorCreditPopupComponent } from '@app/main/item-issue-vendor-credits/edit-item-popup/edit-item-popup.component';
import { ViewVendorCreditPopupComponent } from '@app/main/item-issue-vendor-credits/view-vendor-credit-popup/view-vendor-credit-popup.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { ViewItemReceiptPurchaseComponent } from '@app/main/vendor-credits/view-receipt-popup/view-receipt-popup.component';
import { SwitchViewItemIssueComponent } from '@app/main/item-issue-vendor-credits/switch-view -item-Issue-vendor-credit/switch-view-item-issue.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateComponent extends AppComponentBase implements OnInit {
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('itemIssueEditItem') editModal: ItemIssueVendorCreditPopupComponent;
    @ViewChild('viewVendorCreditModal') viewVendorCreditModal: ViewVendorCreditPopupComponent;
    @ViewChild('viewItemReceiptPurchaseModal') viewItemReceiptPurchaseModal: ViewItemReceiptPurchaseComponent;
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('switchViewIssueComponent') switchViewIssueComponent: SwitchViewItemIssueComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    loadingItemInfo: boolean;
    itemReceiptInput: GetListItemReceiptInput;
    hide: boolean = false;
    saving: boolean = false;
    isDisabled: boolean = false;
    errorBalanceQtyList = [];

    canSeeVendorCredit: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canvendorCredit) ||
                                  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canVendorCredit);
    canSeeItemReceiptPurchase: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canItemRceiptPurchase) ||
                                  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canitemReceiptPurchase);

    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    date: Date;
    receiveFrom: string;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    itemIssueListItem: ItemReceiptSummaryOutput[];
    itemVendorCreditListItem: VendorCreditSummaryOutput[];
    totalItemReceipt: number = 0;
    // chartOfAccountObj: ChartAccountCombo;
    itemList: ItemListDetailCustomDto[];
    locationId: number;
    locationIds: any;
    disableItem: boolean = false;
    classId: string;
    itemObj: any;
    itemId: string;
    status: string;
    index: number;
    disabled: boolean = false;
    circular: boolean = false;
    qty: number = 1;
    vendors: Array<string>;
    model: CreateItemIssueVendorCreditInput;
    loadingOrder: boolean = false;
    vendorCreditHeaderList: any = [];
    errorValidationList: any[];
    loadingItemlist: boolean;
    disabledVendor: boolean = false;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    totalItems: number;

    filter: string;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    viewTitle :string;
    constructor(injector: Injector,
        private _itemReceiptService: ItemIssueVendorCreditServiceProxy,
        private _itemReceiptPurchaseService: ItemReceiptServiceProxy,
        private _vendorCreditService: VendorCreditServiceProxy,
        private _lockService: LockServiceProxy,
        private _itemService: ItemServiceProxy,
        private modalService: BsModalService,
        private titleService: Title,
        private _transactionType : JournalTransactionTypeAppserviceServiceProxy
    ) {
        super(injector);      
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6,10];
        this.getLockTransaction();
        this.getTextViewTitle();
    }

    getTextViewTitle(){
           
        this._transactionType.getTransactionType(8).subscribe(result =>{
                   this.viewTitle = result.name;
                   let newTitle = `${this.l("CreateNewItemIssue")} (${this.viewTitle})`;
                   this.titleService.setTitle(newTitle + this.corarlApp);
        });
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
        if (form.valid && this.classId && this.locationId
            && this.model.vendorId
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
    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 11;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.itemIssueListItem = Array<ItemReceiptSummaryOutput>();
        this.itemVendorCreditListItem = Array<VendorCreditSummaryOutput>();
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new CreateItemIssueVendorCreditInput();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.model.receiveFrom = 3;
        this.receiveFrom = this.l("ItemReceiptPurchases");
        this.model.total = 0;
        this.model.reference = "";
        this.model.status = 2;
        this.status = this.l("Publish");
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<ItemListDetailCustomDto>();
        this.date = new Date();
        this.classId = this.appSession.tenant.classId ? String(this.appSession.tenant.classId) : undefined;

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = (this.appSession.tenant.defaultUserLocationId);
        } else {
            this.locationId = this.appSession.tenant.locationId ? (this.appSession.tenant.locationId) : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];
        this.getListReceiptItem();
    }


    updateStatus(status) {
        this.model.status = status;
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
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.receiveFrom = this.l("None");
            this.itemList = [];
            this.clearSelected();
        }
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    clearSelected() {
        this.disabled = false;
        this.hide = false;
        this.isDisabled = false;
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
        if (params && params.obj) {
            this.model.vendorId = params.obj.id ? params.obj.id : "";
            //this.model.accountId = params.obj.accountId;
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
            this.vendors = [];
            this.vendors.push(this.model.vendorId);
            //  this.getVendorCreditHeaderList();
        } else {
            this.vendors = [];
            // this.getVendorCreditHeaderList();
            this.model.vendorId = undefined;
        }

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
        // this.getVendorCreditHeaderList();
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


    }



    onDateChangedDate(date) {
        this.itemCombo.filterItem("", date);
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
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.disabledVendor = true;
                this.hide = true;
                x.itemDetail.map(y => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: null,

                        vendorCreditItemId: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        qty: y.qty,
                        unitCost: y.unitCost,
                        qtyOnHand: y.item.qtyOnHand,
                        discountRate: y.discountRate,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        purchaseAccountId: y.item.purchaseAccountId,
                        purchaseAccount: y.item.purchaseAccount,
                        taxId: y.taxId,
                        tax: y.tax,
                        fromLotId: y.fromLotId,
                        fromLotDetail: y.lotDetail,
                        itemReceiptItemId: y.itemReceiptItemPurchaseId,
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

        this.switchViewIssueComponent.show(receiveFrom, selected, "", "", this.model.receiveFrom == 1 ? true : false, this.locationId, this.model.vendorId);
    }

    addItem(params) {
        if (!params || params.length == 0) {
            return;
        }
        if (this.model.receiveFrom == 1) {
            for (let i of params) {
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
                    useBatchNo: i.useBatchNo,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration
                });
                this.itemList.push(obj);
            }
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
        this.editModal.show(obj, this.disableItem, params.orderNumber ? true : false, Number(this.locationId));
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
        this.itemList = [];
        this.disabled = false;
        this.hide = false;
        this.isDisabled = false;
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
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.date = moment(this.toUTCDate(this.date));

        this.model.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemIssueVendorCreditItemInput.fromJS({
                id: null,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                fromLotId: x.fromLotId,
                inventoryAccountId: x.inventoryAccountId,
                purchaseAccountId: x.purchaseAccountId,
                itemReceiptPurhcaseItemId: x.itemReceiptItemId,
                vendorCreditItemId: x.vendorCreditItemId,
                oginalQtyFromPurchase: x.originalQty,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qtyOnHand
                }),
                itemBatchNos: x.itemBatchNos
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
        if ( form.valid && this.classId && this.locationId
            && this.model.vendorId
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
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
        this.itemCombo.filterItem("", this.date);
        this.filter = undefined;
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
                        //this.activeTap = 0;
                        this.clearSelected();
                        this.itemList = [];
                        // this.getItemReceiptList();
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
            "",
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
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
                        this.receiveFrom = this.l('VendorCredit');
                        this.clearSelected();
                        this.itemList = [];
                        //  this.getVendorCreditListItem();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 13;
            this.receiveFrom = this.l('VendorCredit');
            // this.getVendorCreditListItem();
            this.itemVendorCreditListItem = [];
            this.clearSelected();

        }
        //this.itemCombo.isFilterItemType = true;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    viewItemReceipt(id: string) {
        this.viewItemReceiptPurchaseModal.show(id, "");
    };

    //addItemFromReceipt(id: string, params: Array<ItemReceiptItemSummaryOutput>) {
    //    this.loadingOrder = true;
    //    this._itemReceiptPurchaseService.getItemReceiptItemVendorCredits(id,"")
    //        .pipe(finalize(() => this.loadingOrder = false))
    //        .subscribe(x => {
    //            this.model.itemReceiptPurchaseId = x.id;
    //           // this.date = new Date(x.date.toString());
    //            this.model.reference = x.reference;
    //            //clear variable
    //            this.itemObj = null;
    //            this.hide = true;
    //            x.itemReceiptItems.map(y => {
    //                let obj = ItemListDetailCustomDto.fromJS({
    //                    id: null,
    //                    itemId: y.itemId,
    //                    fromLotId: y.toLotId,
    //                    description: y.description,
    //                    taxId: y.item.purchaseTaxId,
    //                    qty: y.qty,
    //                    unitCost: y.unitCost,                       
    //                    discountRate: y.discountRate / 100,
    //                    total: y.total,
    //                    inventoryAccountId: y.item.inventoryAccountId,
    //                    purchaseAccountId: y.item.purchaseAccountId,
    //                    vendorCreditItemId: null,
    //                    item: y.item,
    //                    multiCurrencyTotal: y.total,
    //                    multiCurrencyUnitCost: y.unitCost,
    //                    itemReceiptItemId: y.id,
    //                    itemReceiptPurhcaseItemId: y.id,
    //                    originalQty: y.qty,

    //                });

    //                this.itemList.push(obj);
    //            });
    //            this.calculateTotalItem();
    //            this.disabledVendor = false;
    //            this.model.vendorId = x.vendorId;
    //            this.model.sameAsShippingAddress = x.sameAsShippingAddress;
    //            this.model.billingAddress = x.billingAddress;
    //            this.model.shippingAddress = x.shippingAddress;
    //            this.classId = String(x.classId);
    //            this.locationId = x.locationId;
    //            this.locationIds = [this.locationId];
    //            this.model.reference = x.reference;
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


    addItemFromReceipt(id: string, params: Array<ItemReceiptItemSummaryOutput>) {
        this.loadingOrder = true;
        this.itemList = [];
        // this._itemReceiptPurchaseService.getItemReceiptItemVendorCredits(id, "")
        this._itemReceiptPurchaseService.getItemReceiptItemVendorCredits(id, "")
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
                        let obj = ItemListDetailCustomDto.fromJS({
                            id: null,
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
                this.disableItem = true;
                this.model.vendorId = x.vendorId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.reference = x.reference;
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
    //    this._itemReceiptPurchaseService.getItemReceiptItemVendorCredits(id, this.model.id)
    //        .pipe(finalize(() => this.loadingOrder = false))
    //        .subscribe(x => {
    //            this.model.itemReceiptPurchaseId = x.id;
    //            //this.date = new Date(x.date.toString());
    //            this.model.reference = x.reference;
    //            //clear variable
    //            this.itemObj = null;
    //            this.hide = true;
    //            x.itemReceiptItems.map(y => {
    //                let obj = ItemListDetailCustomDto.fromJS({
    //                    id: null,
    //                    itemId: y.itemId,
    //                    fromLotId: y.toLotId,
    //                    description: y.description,
    //                    taxId: y.item.purchaseTaxId,
    //                    qty: y.qty,
    //                    originalQty: y.qty,
    //                    unitCost: y.unitCost,
    //                    discountRate: y.discountRate / 100,
    //                    total: y.total,
    //                    inventoryAccountId: y.item.inventoryAccountId,
    //                    purchaseAccountId: y.item.purchaseAccountId,
    //                    vendorCreditItemId: null,
    //                    item: y.item,
    //                    multiCurrencyTotal: y.total,
    //                    multiCurrencyUnitCost: y.unitCost,
    //                    itemReceiptItemId: y.id,
    //                    itemReceiptPurhcaseItemId: y.id,

    //                });

    //                this.itemList.push(obj);
    //            });
    //            this.calculateTotalItem();
    //            this.disabledVendor = false;
    //            this.model.vendorId = x.vendorId;
    //            this.model.sameAsShippingAddress = x.sameAsShippingAddress;
    //            this.model.billingAddress = x.billingAddress;
    //            this.model.shippingAddress = x.shippingAddress;
    //            this.classId = String(x.classId);
    //            this.locationId = x.locationId;
    //            this.locationIds = [this.locationId];
    //            this.model.reference = x.reference;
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



    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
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
