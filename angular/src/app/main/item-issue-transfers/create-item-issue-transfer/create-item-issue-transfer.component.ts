import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import * as moment from 'moment';
import {
    ItemIssueTransferServiceProxy, CreateItemIssueTransferInput,
    CAddress as Address, CreateOrUpdateItemIssueItemTransferInput,
    ItemServiceProxy, ItemSummaryDetailOutput, TransferOrderGetListOutput,
    TransferOrderServiceProxy, GetTransferOrderListInput, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { EditItemIssueTransferPopupComponent } from '@app/main/item-issue-transfers/edit-item-issue-transfer-popup/edit-item-issue-transfer-popup.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { TransferOrderPopupComponent } from '@app/main/item-issue-transfers/transfer-order-popup/popup.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { BrowseItemForIssueComponent } from '@app/main/item-issues/browse-item-for-issue/browse-item-for-issue.component';
@Component({
    selector: 'app-create-item-issue-transfer',
    templateUrl: './create-item-issue-transfer.component.html',
    styleUrls: ['./create-item-issue-transfer.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateItemIssueTransferComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    @ViewChild('paginator') paginator: Paginator;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    cantransferOrder: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.cantransfer) ||
                                this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canTransferOrderItemIssue);

    transferListInput: GetTransferOrderListInput;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    loadingItemInfo = false;
    @ViewChild('itemIssueTransferEditItem') editModal: EditItemIssueTransferPopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('viewTransferOrderModal') viewTransferOrderModal: TransferOrderPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    disableLocation: boolean;
    hide: boolean = false;
    saving: boolean = false;
    lotObj: any;
    locationIds: Array<number>;
    errorList = [];
    date: Date;
    chartOfAccountObj: ChartAccountCombo;
    itemList: ItemListDetailCustomDto[];
    locationId: number;
    disableItem: boolean = false;
    classId: string;
    itemObj: any;
    itemId: string;
    status: string;
    index: number;
    disabled: boolean = false;
    locationItemFilter: Array<number> = [];
    circular: boolean = false;
    qty: number = 1;    
    model: CreateItemIssueTransferInput;
    errorBalanceQtyList: CheckBalanceQty[] = [];
    loadingOrder: boolean = false;
    errorValidationList: any[] = [];
    isAutoSequence: boolean = false;
    transferList: Array<TransferOrderGetListOutput> = [];
    requireReference: boolean;
    totalItems: number;
    useautoBacthNo = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    constructor(injector: Injector,
        private _itemReceiptService: ItemIssueTransferServiceProxy,
        private titleService: Title,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _transferOrderService: TransferOrderServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewItemIssueTransfer") + this.corarlApp);
    }

    ngOnInit() {
        this.useautoBacthNo = this.appSession.tenant.useBatchNo;
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6,10];
        this.getLockTransaction();
    }
    confirmPassword(form: NgForm,bool: boolean, event?: number){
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
        if (form.valid && this.classId && this.locationId
            && this.model.clearanceAccountId && requireReference
            && this.itemList.length > 0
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
    updateStatus(status) {
        this.model.status = status;
    }

    lotSelectedChange(params) {
        this.lotObj = params;
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 10; 
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.transferListInput = new GetTransferOrderListInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.model = new CreateItemIssueTransferInput();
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
        this.model.receiveFrom = 1;
        if (this.appSession.tenant.itemIssueTransfer) {
            this.model.clearanceAccountId = this.appSession.tenant.itemIssueTransferId;
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.itemIssueTransfer ? this.appSession.tenant.itemIssueTransfer.accountCode : '',
                accountName: this.appSession.tenant.itemIssueTransfer ? this.appSession.tenant.itemIssueTransfer.accountName : '',
                id: this.appSession.tenant.itemIssueTransferId,
                item: this.appSession.tenant.itemIssueTransfer
            }
            if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
        }
    }

    viewOrder(id: string) {
        this.viewTransferOrderModal.show(id);
    };  

    locationChange(id,callBack?: Function, params?: any) {
        this.locationItemFilter = [id];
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
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
           // this.checkItemBalance(this.date);
        }, 10);

        //if (this.model.receiveFrom == 5) {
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
        if (this.model.receiveFrom == 5) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 5;
                        this.itemList = [];
                        this.clearSelected();
                        this.disableItem = true;
                        this.getTransferOrderHeaderList();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.model.receiveFrom = 5;
            this.clearSelected();
            this.disableItem = true;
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
                this.totalItems = x.totalCount;
                this.transferList = x.items;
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
                this.locationId = y.transferFromLocationId;
                this.locationIds = [y.transferFromLocationId];
                this.model.transferOrderId = y.id;
                y.transferOrderItems.map(x => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: null,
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
                        fromLotId: x.fromLotId,
                        useBatchNo: x.useBatchNo,
                        itemBatchNos: x.itemBatchNos
                    });
                    this.itemList.push(obj);
                });
                this.calculateTotalItem();
                this.disabled = true;
                this.disableItem = true;
            });
    }

    displayHasError(params: ItemListDetailCustomDto, bool: boolean): boolean {
        let b2 = params.qty > params.qtyOnHand ? true && bool : false;
        if (b2) {
            return true;
        }
        else {
            return false;
        }
    }

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
    }

    clearItem() {
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.itemList = [];
                        this.model.receiveFrom = 1;
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.model.receiveFrom = 1;
            this.clearSelected();
        }
    }

    clearSelected() {
        this.disabled = false;
        this.hide = false;
        this.disableItem = false;
        this.disableLocation = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.transferOrderId = null;
    }
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    onDateChangedDate(date) {
        this.itemCombo.filterItem("", date);
        //this.checkItemBalance(date);
    }

    //checkItemBalance(date) {
    //    this.loadingItemInfo = true;
    //    let input = new GetItemBalanceQtyInput();
    //    input.items = [];
    //    input.date = date ? moment(this.date) : moment();
    //    for (let i of this.itemList) {
    //        input.items.push(i.itemId);
    //    }
    //    this._itemService.getBalanceQty(input.date, input.items, [Number(this.locationId)])
    //        .pipe(finalize(() => this.loadingItemInfo = false))
    //        .subscribe(x => {
    //            if (!x) return;
    //            x.map(i => {
    //                let index = this.itemList.findIndex(e => e.itemId == i.id);
    //                this.itemList[index].qtyOnHand = i.qtyOnHand;
    //                this.itemList[index].unitCost = i.averageCost;
    //            });
    //        });
    //}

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
            unitCost: 0,//params.averageCost > 0 ? params.averageCost : params.salePrice,           
            discountRate: 0,
            total: params.salePrice,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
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
        this.itemList = [];
        this.clearSelected();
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
            let obj = CreateOrUpdateItemIssueItemTransferInput.fromJS({
                id: null,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                fromlotId: x.fromLotId,
                inventoryAccountId: x.inventoryAccountId,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qtyOnHand
                }),
                transferItemId: x.transferItemId,
                transferOrderNo: x.transferNo,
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

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
       
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if ( form.valid && this.classId && this.locationId
            && this.model.clearanceAccountId && requireReference
            && this.itemList.length > 0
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
        this.errorList = [];
        this.errorValidationList = [];
        for (let i of this.itemList) {
            if (i.qty > i.remain) {
                this.errorList.push(i.item.itemName);
            }
            if (i.inventoryAccountId == null  || !i.qty) {
                this.errorValidationList.push(i.item ? i.item.itemName : i.inventoryAccount.accountName);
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
                    exceptIds: []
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
                total: s.salePrice ? s.salePrice : 0,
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
