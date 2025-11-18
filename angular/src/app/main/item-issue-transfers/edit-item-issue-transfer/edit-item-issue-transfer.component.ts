import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    ItemIssueTransferServiceProxy, CAddress as Address, CreateOrUpdateItemIssueItemTransferInput,
    ItemIssueTransferDetailOutput, UpdateItemIssueTransferInput,
    UpdateItemIssueTransferInputStatus, ItemServiceProxy, ItemSummaryDetailOutput, GetTransferOrderListInput, TransferOrderServiceProxy, TransferOrderGetListOutput, UpdateItemIssueTransferInputReceiveFrom, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemComboComponent } from 'app/main/shared/item-combo.component';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { EditItemIssueTransferPopupComponent } from '@app/main/item-issue-transfers/edit-item-issue-transfer-popup/edit-item-issue-transfer-popup.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { TransferOrderPopupComponent } from '@app/main/item-issue-transfers/transfer-order-popup/popup.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { fail } from 'assert';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { BrowseItemForIssueComponent } from '@app/main/item-issues/browse-item-for-issue/browse-item-for-issue.component';
@Component({
    selector: 'app-edit-item-issue-transfer',
    templateUrl: './edit-item-issue-transfer.component.html',
    styleUrls: ['./edit-item-issue-transfer.component.css'],
    animations: [appModuleAnimation()]
})
export class EditItemIssueTransferComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    @ViewChild('paginator') paginator: Paginator;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    cantransferOrder: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.cantransfer) ||
                                this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canTransferOrderItemIssue);

    isAutoSequence: boolean = false;
    transferListInput: GetTransferOrderListInput;
    errorValidationList: any[];
    totalItems: number;
    loadingItemInfo: boolean;
    @ViewChild('viewTransferOrderModal') viewTransferOrderModal: TransferOrderPopupComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('itemIssueTransferEditItem') editModal: EditItemIssueTransferPopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    errorList = [];
    lotObj: any;
    disabled: boolean = false;
    disabledItem: boolean = false;
    date: Date = new Date();
    lockDate : Date =  new Date();
    itemList: ItemListDetailCustomDto[];
    locationId: number;
    locationIds: any;
    classId: string;
    itemObj: any;
    loading: boolean = false;
    itemId: string;
    hide: boolean = false;
    index: number;
    circular: boolean = false;
    status: string;
    qty: number = 1;
    updateItemIssueIds: string;
    customerId: Array<string>;
    model: ItemIssueTransferDetailOutput;
    modelEdit: UpdateItemIssueTransferInput;   
    errorBalanceQtyList: CheckBalanceQty[] = [];
    loadingOrder: boolean = false;
    transferList: Array<TransferOrderGetListOutput> = [];
    chartOfAccountObj: ChartAccountCombo;
    locationItemFilter: Array<number> = [];
    disableLocation: boolean;
    requireReference: boolean;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    disableDisplayCombo: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    useautoBacthNo = false;
    constructor(injector: Injector, private _itemIssueService: ItemIssueTransferServiceProxy,       
        private _itemService: ItemServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _transferOrderService: TransferOrderServiceProxy
    ) {
        super(injector);       
        this.updateItemIssueIds = this._route.snapshot.params['id'];
    }
    lotSelectedChange(params) {
        this.lotObj = params;
    }
    ngOnInit() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 10;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.useautoBacthNo = this.appSession.tenant.useBatchNo;
        this.transferListInput = new GetTransferOrderListInput();
        this.modelEdit = new UpdateItemIssueTransferInput();
        this.model = new ItemIssueTransferDetailOutput();
        this.model.total = 0;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.customerId = [];
        this.itemList = Array<ItemListDetailCustomDto>();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.getDetail();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6,10];
        this.getLockTransaction();
    }
    confirmPassword(form: NgForm, bool: boolean, event?: number){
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
        if (form.valid && this.classId && this.locationId && this.errorList.length == 0
            && this.itemList.length > 0 && this.errorBalanceQtyList.length == 0
            && requireReference
        ) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
    }  
    BrowseItem() {
        let modalRef = this.modalService.show(
            BrowseItemForIssueComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                
                initialState: {
                    isHasAccountId : true,
                    locationId : this.locationId,
                    date: this.date,
                    exceptIds: [this.model.id]
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any) => {
            if (result && result.items && result.items.length) {
                this.locationId = result.locationId;
                result.items.map(s => {
                   this.addItem(s);
                });
            }
        });
        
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
        this.modelEdit.status = status;
    }

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
    }


    onDateChangedDate(date) {
        this.itemCombo.filterItem("", date);
       // this.checkItemBalance(date);
    }

    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._itemIssueService.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                this.locationIds = x.locationId ? [x.locationId] : [];
                if (x.receiveFrom == 5) {
                    this.disabled = true;
                    this.hide = true;
                    this.disabledItem = true;
                    this.getTransferOrderHeaderList();
                    this.locationItemFilter = [x.locationId];
                    this.disableLocation = true;
                }
                this.date = this.toLocalDate(x.date);
                this.lockDate = this.toLocalDate(x.date);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
                this.itemList = x.itemIssueItemTransfers.map(i => {
                    let obj = ItemListDetailCustomDto.fromJS({                   
                        id: i.id,                   
                        itemId: i.itemId,
                        item: i.item,
                        description: i.description,
                        qty: i.qty,
                        originalQty: i.qty,
                        unitCost: i.unitCost,
                        discountRate: i.discountRate * 100,
                        total: i.total,
                        inventoryAccountId: i.inventoryAccountId,
                        inventoryAccount: i.inventoryAccount,
                        qtyOnHand: i.item.qtyOnHand,
                        transferNo: i.transferOrderNo,
                        transferItemId: i.transferItemId,
                        fromLotId: i.fromLotId,
                        fromLotDetail: i.fromLotDetail,
                        useBatchNo: i.useBatchNo,
                        itemBatchNos: i.itemBatchNos,
                        trackSerial: i.trackSerial,
                        trackExpiration: i.trackExpiration
                    });
                    return obj;
                });
                this.chartOfAccountObj = {
                    accountCode: x.clearanceAccount.accountCode,
                    accountName: x.clearanceAccount.accountName,
                    id: x.clearanceAccount.id,
                    item: x.clearanceAccount
                };
                if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
                this.locationId = x.locationId;                   
                this.classId = String(x.classId);
                this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
                this.modelEdit.receiveFrom = x.receiveFrom == 5 ? UpdateItemIssueTransferInputReceiveFrom._5 : UpdateItemIssueTransferInputReceiveFrom._1;
                this.modelEdit.status = x.statusCode == 2 ? UpdateItemIssueTransferInputStatus._2 : UpdateItemIssueTransferInputStatus._1;
                let newTitle = `${this.l("Update")} ${this.l("ItemIssue")} (${x.transactionTypeName})`;
                this.titleService.setTitle(newTitle + this.corarlApp);
            });
    }

    locationChange(id,callBack?: Function, params?: any) {
        this.locationItemFilter = [];
        this.locationItemFilter.push(id);
        this.locationIds = [id];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.isFilterAverageCost = true;
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.fromLotId = null;
            itemInput.itemIds.push(x.itemId);
        });
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
            // this.checkItemBalance(this.date);
        }, 10);

        //if (this.modelEdit.receiveFrom == 5) {
        //    this.getTransferOrderHeaderList();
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
            if (callBack) callBack(params, this);
        });
    }

    getTransferOrder(): void {
        if (this.modelEdit.receiveFrom == 5) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.modelEdit.receiveFrom = 5;
                        this.itemList = [];
                        this.clearSelected();
                        this.disabledItem = true;
                        this.getTransferOrderHeaderList();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.modelEdit.receiveFrom = 5;
            this.clearSelected();
            this.disabledItem = true;
            this.getTransferOrderHeaderList();
        }

    }

    getTransferOrderHeaderList(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.transferListInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.transferListInput.skipCount = this.transferListInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

        this.transferListInput.isForItemIssue = true;
        this.transferListInput.deliveryStatus = [1];//get transfer order which is pending receive status
        this.transferListInput.fromLocations = this.locationIds;
        this.transferListInput.locactions = this.locationIds;
        this._transferOrderService.find(this.transferListInput)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.transferList = x.items;
                this.totalItems = x.totalCount;
            });
    }

    addItemFromTransferOrder(id: string): void {
        this.loadingItemInfo = true;
        this.hide = true;
        this._transferOrderService.getListTransferOrderForItemIssue(id)
            .pipe(finalize(() => this.loadingItemInfo = false))
            .subscribe(y => {
                this.itemList = [];
                this.disableLocation = true;
                this.model.transferOrderId = y.id;
                this.locationId = y.transferFromLocationId;
                this.locationIds = [y.transferFromLocationId];
                y.transferOrderItems.map(x => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: null,
                        fromLotId: x.fromLotId,
                        fromLotDetail: x.fromLotDetail,
                        itemId: x.itemId,
                        item: x.item,
                        qtyOnHand: x.item.qtyOnHand,
                        description: x.description,
                        qty: x.unit,
                        unitCost: x.item.averageCost,
                        discountRate: 0,
                        total: x.unit * x.item.averageCost,
                        inventoryAccountId: x.item.inventoryAccountId,
                        inventoryAccount: x.item.inventoryAccount,
                        transferItemId: x.id,
                        transferNo: y.transferNo,
                        useBatchNo: x.useBatchNo,
                        itemBatchNos: x.itemBatchNos,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration
                    });
                    this.itemList.push(obj);
                });
                this.calculateTotalItem();
                this.disabled = true;
                this.disabledItem = true;
            });
    }

    viewOrder(id: string) {
        this.viewTransferOrderModal.show(id);
    };

    clearSelected() {
        this.disabled = false;
        this.disableLocation = false;
        this.hide = false;
        this.disabledItem = false;
        this.model.transferOrderId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
    }
    deleteAllItem() {
        this.itemList = [];
        this.clearSelected();
    }
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }
    clearItem() {
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.itemList = [];
                        this.modelEdit.receiveFrom = 1;
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.modelEdit.receiveFrom = 1;
            this.clearSelected();
        }
    }

    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            itemId: params.id,
            item: params,
            qtyOnHand: params.qtyOnHand,
            description: "",
            taxId: params.saleTaxId,
            tax: params.saleTax,
            qty: this.qty ? this.qty : 1,
            unitCost:0, //params.averageCost > 0 ? params.averageCost : params.salePrice,
            discountRate: 0,
            total: params.salePrice,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            invoiceItemId: null,
            fromLotId: params.lotId,
            useBatchNo: params.useBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });
        this.itemList.push(obj);
        this.calculateTotalItem();
        this.itemId = null;
        this.itemObj = null;
        this.qty = 1;
    }
    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, this.disabledItem, params.orderNumber ? true : false, this.locationId);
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
            let subTotal = i.qty * i.unitCost;
            let totaldiscount = (subTotal * i.discountRate) / 100;
            i.total = subTotal - totaldiscount;
            this.model.total += i.total;
        }
    }
    private reset(form: NgForm) {
        form.reset();
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.transferOrderId = this.model.transferOrderId;
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);       
        this.modelEdit.total = this.model.total;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.date = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.memo = this.model.memo;      
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.receiptNo = this.model.receiveNo;       
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.clearanceAccountId = this.model.clearanceAccountId;
        this.modelEdit.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemIssueItemTransferInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                fromlotId: x.fromLotId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,             
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                transferItemId: x.transferItemId,
                transferOrderNo: x.transferNo,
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
        this._itemIssueService.update(this.modelEdit)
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
        this.checkListError();
        let requireReference = true;
      
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if ( form.valid && this.classId && this.locationId && this.errorList.length == 0
            && this.itemList.length > 0 && this.errorBalanceQtyList.length == 0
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
    checkListError() {
        this.errorList = [];
        this.errorValidationList = [];
        for (let i of this.itemList) {
            if (i.qty > i.remain) {
                this.errorList.push(i.item.itemName);
            }
            if (i.inventoryAccountId == null || !i.qty ) {
                this.errorValidationList.push(i.item ? i.item.itemName : i.inventoryAccount.accountName);
            }
        }
    }
    // Functionality for check display has-error class in list of item
    displayHasError(params: ItemListDetailCustomDto, bool: boolean): boolean {
       
        let b2 = params.qty > params.qtyOnHand ? true && bool : false;
        if (b2) {
            return true;
        }
        else {
            return false;
        }
    }
    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }

    addBatch() {
        let modalRef = this.modalService.show(
            FindBatchNoComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    locationId: this.locationId,
                    toDate: this.date,
                    exceptIds: [this.model.id]
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((result: any) => {
            if (result && result.items.length) {
                if (result && result.items.length) {
                    if (this.locationId != result.locationId) {
                        this.locationId = result.locationId;
                        this.locationChange(this.locationId, this.mapItems, result.items);
                    }
                    else {
                        this.mapItems(result.items, this);
                    }
                }
            }
        });
    }

    mapItems(items, self) {
        items.map(s => {
            let obj = ItemListDetailCustomDto.fromJS({
                itemId: s.itemId,
                item: s.item,
                fromLotId: s.lotId,
                fromLotDetal: s.lotName,
                description: "",
                taxId: s.saleTaxId,
                saleTax: s.saleTax,
                qty: s.qty,
                unitCost: 0,
                discountRate: 0,
                total: 0,
                inventoryAccountId: s.inventoryAccountId,
                inventoryAccount: s.inventoryAccount,
                purchaseAccountId: s.purchaseAccountId,
                purchaseAccount: s.purchaseAccount,
                itemBatchNos: s.itemBatchNos,
                useBatchNo: true,
                trackExpiration: s.trackExpiration
            });
            self.itemList.push(obj);
        });      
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

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
    }
}

export class CheckBalanceQty {
    qtyOnHand: number;
    qty: number;
    itemName: string;
}
