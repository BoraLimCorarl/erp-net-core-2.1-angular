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
    ItemReceiptTransferServiceProxy, CreateItemReceiptTransferInput, CAddress as Address, CreateOrUpdateItemReceiptItemTransferInput,
    ItemSummaryOutput, ChartAccountSummaryOutput, ItemReceiptItemTransferDetailOutput, GetTransferOrderListInput, TransferOrderGetListOutput, TransferOrderServiceProxy, ItemServiceProxy, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { ItemReceiptEditItemComponent } from '@app/main/item-receipt/edit-popup/edit-popup.component';
import { TransferOrderPopupComponent } from '@app/main/item-issue-transfers/transfer-order-popup/popup.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { CreateShotCutItemComponent } from '@app/main/item-receipt/create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '@app/main/item-receipt/browse-items/browse-item.component';

@Component({
    selector: 'app-create-item-receipt-transfer',
    templateUrl: './create-item-receipt-transfer.component.html',
    styleUrls: ['./create-item-receipt-transfer.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateItemReceiptTransferComponent extends AppComponentBase implements OnInit {

    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('itemReceiptEditItem') editModal: ItemReceiptEditItemComponent;
    @ViewChild('viewTransferOrderModal') viewTransferOrderModal: TransferOrderPopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    hide: boolean = false;
    saving: boolean = false;
    errorList = [];
    date: Date;
    chartOfAccountObj: ChartAccountCombo;
    transferList: Array<TransferOrderGetListOutput> = [];
    itemList: ItemListDetailCustomDto[];
    locationId: number;
    disableItem: boolean = false;
    classId: string;
    itemObj: any;
    itemId: string;
    status: string;
    locationIds: any;
    index: number;
    disabled: boolean = false;
    circular: boolean = false;
    qty: number = 1;
    vendors: Array<string>;
    model: CreateItemReceiptTransferInput;
    loadingOrder: boolean = false;
    locationItemFilter: Array<number> = [];
    errorValidationList: any[];
    transferListInput: GetTransferOrderListInput;
    loadingItemInfo: boolean;
    disableLocation: boolean;
    cantransferOrder: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canTransferOrder) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canTransferOrderItemReceipt);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    isAutoSequence: boolean = false;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    requireReference: boolean;
    totalTransfers: number;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    constructor(injector: Injector,
        private _itemReceiptService: ItemReceiptTransferServiceProxy,
        private titleService: Title,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _transferOrderService: TransferOrderServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewItemReceiptTransfer") + this.corarlApp);
    }


    ngOnInit() {
        this.initVariable();

        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2, 10];
        this.getLockTransaction();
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
            && this.model.clearanceAccountId && requireReference
            && this.itemList.length > 0 && this.errorList.length == 0 && this.errorValidationList.length == 0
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
                    locationId : this.locationId,
                    isHasAccountId : true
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
        this.transferListInput = new GetTransferOrderListInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.model = new CreateItemReceiptTransferInput();
        this.model.total = 0;
        this.model.status = 2;
        this.model.reference = "";
        this.model.receiveFrom = 1;
        this.status = this.l("Publish");
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<ItemListDetailCustomDto>();
        this.date = new Date();
        this.classId = String(this.appSession.tenant.classId);

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];
        if (this.appSession.tenant.itemRecieptTransfer) {
            this.model.clearanceAccountId = this.appSession.tenant.itemRecieptTransferId;
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.itemRecieptTransfer ? this.appSession.tenant.itemRecieptTransfer.accountCode : '',
                accountName: this.appSession.tenant.itemRecieptTransfer ? this.appSession.tenant.itemRecieptTransfer.accountName : '',
                id: this.appSession.tenant.itemRecieptTransferId,
                item: this.appSession.tenant.itemRecieptTransfer
            }
            if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
        }
    }

    viewOrder(id: string) {
        this.viewTransferOrderModal.show(id);
    };

    locationChange(id) {
        this.locationItemFilter = [];
        this.locationItemFilter.push(id);
        this.locationIds = [id];

        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
        }, 10);

        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.toLotId = null;
            itemInput.itemIds.push(x.itemId);
        });

        //if (this.model.receiveFrom == 4) {
        //    this.getTransferOrderHeaderList();
        //}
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

    getTransferOrder(): void {
        if (this.model.receiveFrom == 4) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 4;
                        this.itemList = [];
                        this.clearSelected();
                        this.disableItem = true;
                        this.getTransferOrderHeaderList();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.model.receiveFrom = 4;
            this.clearSelected();
            this.disableItem = true;
            this.getTransferOrderHeaderList();
        }

    }

    getTransferOrderHeaderList(event?: LazyLoadEvent) {
        this.loadingOrder = true;

        this.transferListInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.transferListInput.skipCount = this.transferListInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

        this.transferListInput.isForItemReceipt = true;
        this.transferListInput.deliveryStatus = [1, 2];//get transfer order which is pending and shiped status
        this.transferListInput.toLocations = this.locationIds;
        this.transferListInput.locactions = this.locationIds;
        this._transferOrderService.find(this.transferListInput)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.transferList = x.items;
                this.totalTransfers = x.totalCount;
            });
    }

    addItemFromTransferOrder(id: string): void {
        this.loadingItemInfo = true;
        this.hide = true;
        this._transferOrderService.getListTransferOrderForItemReceipt(id)
            .pipe(finalize(() => this.loadingItemInfo = false))
            .subscribe(y => {
                this.disableLocation = true;
                this.locationId = y.transferToLocationId;
                this.model.transferOrderId = y.id;
                this.locationIds = [this.locationId];
                y.transferOrderItems.map(x => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: null,
                        itemId: x.itemId,
                        item: x.item,
                        toLotId: x.toLotId,
                        toLotDetail: x.toLotDetail,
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
                this.disableItem = true;
            });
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
            this.clearSelected();
            this.model.receiveFrom = 1;
        }
    }

    clearSelected() {
        this.disabled = false;
        this.hide = false;
        this.disableItem = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.transferOrderId = null;
    }
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            //purchaseOrderItem: PurchaseOrderItemSummaryOut,
            itemId: params.id,
            item: params,
            toLotId: params.lotId,
            lotDetail: params.toLotDetail,
            description: "",
            taxId: params.purchaseTaxId,
            tax: params.purchaseTax,
            qty: this.qty ? this.qty : 1,
            unitCost: params.purchaseCost ? params.purchaseCost : 0,
            discountRate: 0,
            total: params.purchaseCost,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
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
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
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
            let obj = CreateOrUpdateItemReceiptItemTransferInput.fromJS({
                id: null,
                itemId: x.itemId,
                lotId: x.toLotId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                transferOrderItemId: x.transferItemId,
                inventoryAccountId: x.inventoryAccountId,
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
        this.checkListError();
        let requireReference = true;

        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId
            && this.model.clearanceAccountId && requireReference
            && this.itemList.length > 0 && this.errorList.length == 0 && this.errorValidationList.length == 0
        ) {
            this.confirm(this.model);
            if (this.isValidate == false) {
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
            if (i.total == null || i.inventoryAccountId == null || !i.qty || i.discountRate == null) {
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
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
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
