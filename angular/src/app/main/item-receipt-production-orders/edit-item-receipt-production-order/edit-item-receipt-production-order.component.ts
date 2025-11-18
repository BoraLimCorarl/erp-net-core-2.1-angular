import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import {
    CAddress as Address,
    ItemReceiptProductionDetailOutput,
    UpdateItemReceiptProductionInput,
    GetListProductionInput,
    ProductionGetListOutput,
    ItemReceiptProdcutionServiceProxy,
    ProductionServiceProxy,
    UpdateItemReceiptProductionInputReceiveFrom,
    UpdateItemReceiptProductionInputStatus,
    CreateOrUpdateItemReceiptItemProductionInput,

    ItemServiceProxy,
    ItemIdsListInput,
    GetListFindLockInput,
    GetListLockOutput,
    LockServiceProxy,

    GenerateBatchNoInput,
    BatchNoItemOutput,
    BatchNoServiceProxy
} from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { EditItemissueProductionOrderPopupComponent } from '@app/main/itemissue-production-order/edit-itemissue-production-order-popup/edit-itemissue-production-order-popup.component';
import { ProductionOrderPopupComponent } from '@app/main/itemissue-production-order/production-order-popup/production-order-popup.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { ItemBatchNoPopupComponent } from '../../item-receipt/item-batch-no-popup/item-batch-no-popup.component';
import { CreateShotCutItemComponent } from '@app/main/item-receipt/create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '@app/main/item-receipt/browse-items/browse-item.component';

@Component({
    selector: 'app-edit-item-receipt-production-order',
    templateUrl: './edit-item-receipt-production-order.component.html',
    styleUrls: ['./edit-item-receipt-production-order.component.css'],
    animations: [appModuleAnimation()]
})
export class EditItemReceiptProductionOrderComponent extends AppComponentBase implements OnInit {
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('itemIssueProductionEditItem') editModal: EditItemissueProductionOrderPopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('viewProductionOrderModal') viewProductionOrderModal: ProductionOrderPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    errorList = [];
    disabled: boolean = false;
    disabledItem: boolean = false;
    receivedate: Date;
    lockDate: Date;
    itemList: ItemListDetailCustomDto[];
    locationId: number;
    classId: string;
    itemObj: any;
    loading: boolean = false;
    itemId: string;
    hide: boolean = false;
    index: number;
    circular: boolean = false;
    status: string;
    locationIds: any;
    qty: number = 1;
    vendorIds: Array<string>;
    model: ItemReceiptProductionDetailOutput;
    locationItemFilter: Array<number> = [];
    modelEdit: UpdateItemReceiptProductionInput;
    loadingOrder: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    errorValidationList: any[] = [];
    originalReceiveFrom: number;
    disableItem: boolean;
    transferListInput: GetListProductionInput;
    loadingItemInfo: boolean;
    disableLocation: boolean;
    canProductionOrder: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canProductionOrder) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canProductionOrderItemReceipt);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    isAutoSequence: boolean = false;
    transferList: Array<ProductionGetListOutput> = [];
    requireReference: boolean;
    disableDisplayCombo: boolean;
    totalItems: number;

    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    isStandard: boolean = false;

    constructor(injector: Injector, private _itemReceiptService: ItemReceiptProdcutionServiceProxy,
        private _route: ActivatedRoute,
        private _transferOrderService: ProductionServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _batchNoService: BatchNoServiceProxy
    ) {
        super(injector);

      
    }

    ngOnInit() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 2;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.transferListInput = new GetListProductionInput();
        this.modelEdit = new UpdateItemReceiptProductionInput();
        this.model = new ItemReceiptProductionDetailOutput();
        this.model.total = 0;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.vendorIds = [];
        this.itemList = Array<ItemListDetailCustomDto>();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.getDetail();

        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2, 10];
        this.getLockTransaction();
    }
    confirmPassword(form: NgForm, bool: boolean, event?: number) {
        this.isConfirm = true;
        this.isValidate = true;
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.errorList.length == 0
            && this.model.clearanceAccountId && this.itemList.length > 0 && requireReference
        ) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
    }
    createItem() {
        let modalRef = this.modalService.show(
            CreateShotCutItemComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                  
                },
                ignoreBackdropClick: true,
            }
        );
    }
    BrowseItem() {
        let modalRef = this.modalService.show(
            BrowseItemComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                initialState: {
                    isHasAccountId : true,
                    locationId : this.locationId,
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
                let orderDate = moment(this.receivedate);
                let days = orderDate.diff(lockDate, "days");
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
        this.modelEdit.status = status;
    }

    productionProcessSelectedChange(params) {
        this.model.productionProcessId = params.value;
        //auto assign production account same as produciton process
        this.model.clearanceAccountId = params.item.accountId;
        this.chartOfAccountObj = {
            accountCode: params.item.account.accountCode,
            accountName: params.item.account.accountName,
            id: params.item.accountId,
            item: params.item
        };
        if (this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);

        this.isStandard = params.item.useStandard;
        if (this.showBatchNo) this.onDateChanged(this.receivedate);

    }


    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._itemReceiptService.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.locationIds = x.locationId ? [x.locationId] : [];
                this.locationItemFilter = this.locationIds;

                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                this.model.itemReceiptItemProductions = x.itemReceiptItemProductions.map(i => {
                    i.discountRate = i.discountRate * 100;
                    return i;
                });
                if (x.receiveFrom == 6) {
                    this.disabled = true;
                    this.hide = true;
                    this.disabledItem = true;
                    this.getTransferOrderHeaderList();
                    this.locationItemFilter = [x.locationId];
                    this.disableLocation = true;
                }
                this.receivedate = this.toLocalDate(x.date);
                this.lockDate = this.toLocalDate(x.date);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
                this.itemList = x.itemReceiptItemProductions.map(i => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: i.id,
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
                        transferNo: i.productionOrderNo,
                        firnishItemId: i.firnishItemId,
                        toLotId: i.lotId,
                        toLotDetail: i.lotDetail,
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
                this.locationId = x.locationId;
                this.chartOfAccountObj = {
                    accountCode: x.clearanceAccount.accountCode,
                    accountName: x.clearanceAccount.accountName,
                    id: x.clearanceAccount.id,
                    item: x.clearanceAccount
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);
                this.classId = String(x.classId);
                this.chartOfAccountObj = {
                    accountCode: x.clearanceAccount ? x.clearanceAccount.accountCode : "",
                    accountName: x.clearanceAccount ? x.clearanceAccount.accountName : "",
                    id: x.clearanceAccountId,
                    item: x.clearanceAccount
                };
                this.modelEdit.receiveFrom = x.receiveFrom == 6 ? UpdateItemReceiptProductionInputReceiveFrom._6 : UpdateItemReceiptProductionInputReceiveFrom._1;
                this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
                this.modelEdit.status = x.statusCode == 2 ? UpdateItemReceiptProductionInputStatus._2 : UpdateItemReceiptProductionInputStatus._1;
                this.disableDisplayCombo = true;
                this.isStandard = x.productionProcess && x.productionProcess.useStandard;
                let newTitle = `${this.l("Create")} ${this.l("ItemReceipt")} (${x.transactionTypeName})`;
                this.titleService.setTitle(newTitle + this.corarlApp);
            });
    }

    viewOrder(id: string) {
        this.viewProductionOrderModal.show(id);
    };

    locationChange(id) {
        this.locationItemFilter = [];
        this.locationItemFilter.push(id);
        this.locationIds = [id];

        setTimeout(() => {
            this.itemCombo.filterItem("", this.receivedate);
        }, 10);

        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.receivedate);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.toLotId = null;
            itemInput.itemIds.push(x.itemId);
        });

        //if (this.modelEdit.receiveFrom == 6) {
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
        //if (this.modelEdit.receiveFrom == 6) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.modelEdit.receiveFrom = 6;
                        this.itemList = [];
                        this.clearSelected();
                        this.disabledItem = true;
                        this.getTransferOrderHeaderList();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.modelEdit.receiveFrom = 6;
            this.clearSelected();
            this.disabledItem = true;
            this.getTransferOrderHeaderList();
        }

    }

    getTransferOrderHeaderList(event?: LazyLoadEvent) {
        this.loading = true;
        this.transferListInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.transferListInput.skipCount = this.transferListInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

        this.transferListInput.isForItemReceipt = true;
        this.transferListInput.status = [2];//get transfer which is public
        this.transferListInput.deliveryStatus = [1, 2];//get transfer order which is pending and shiped status
        this.transferListInput.toLocations = this.locationItemFilter;
        this.transferListInput.locations = this.locationIds;
        this._transferOrderService.find(this.transferListInput)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.transferList = x.items;
                this.totalItems = x.totalCount;
            });
    }

    addItemFromTransferOrder(id: string): void {
        this.loadingItemInfo = true;
        this.hide = true;
        this._transferOrderService.getListProductionOrderForItemReceipt(id)
            .pipe(finalize(() => this.loadingItemInfo = false))
            .subscribe(y => {
                this.disableLocation = true;
                this.model.productionOrderId = y.id;
                this.locationId = y.toLocationId;
                this.locationIds = [this.locationId];
                y.finishItems.map(x => {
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
                        transferNo: y.productionNo,
                        toLotId: x.toLotId,
                        toLotDetail: x.toLotDetail,
                        itemBatchNos: x.itemBatchNos
                    });
                    this.itemList.push(obj);
                });
                this.calculateTotalItem();
                this.disabled = true;
                this.disableItem = true;
                this.isStandard = y.productionProcess.useStandard;
            });
    }

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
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
                        this.clearSelected();
                        this.modelEdit.receiveFrom = 1;
                    }
                }
            );
        } else {
            this.itemList = [];
            this.modelEdit.receiveFrom = 1;
            this.clearSelected();
        }
    }

    clearSelected() {
        this.disabled = false;
        this.hide = false;
        this.disabledItem = false;
        this.disableLocation = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.productionOrderId = null;
    }

    trackElement(index: number, element: any) {
        return element ? element : null;
    }

    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            itemId: params.id,
            item: params,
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
            useBatchNo: params.useBatchNo,
            autoBatchNo: params.autoBatchNo,
            toLotId: params.lotId,
            toLotDetail: params.toLotDetail,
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
            input.standard = this.isStandard;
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
        this.editModal.show(obj, this.disabledItem, false, this.locationId);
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
    deleteAllItem() {
        this.itemList = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.clearanceAccountId = this.model.clearanceAccountId;
        this.modelEdit.total = this.model.total;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.date = moment(this.toUTCDate(this.receivedate));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.receiptNo = this.model.receiveNo;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.productionOrderId = this.model.productionOrderId;
        this.modelEdit.productionProcessId = this.model.productionProcessId;
        this.modelEdit.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemReceiptItemProductionInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                finishItemId: x.transferItemId,
                lotId: x.toLotId,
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
        if (form.valid && this.classId && this.locationId && this.errorList.length == 0
            && this.model.clearanceAccountId && this.itemList.length > 0 && requireReference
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

    qtyChange(item, event) {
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
        input.standard = this.isStandard;
        this._batchNoService.generateBatchNo(input).subscribe(result => {
            if (result.items && result.items.length) {
                autoBatchItems.map(i => {
                    let find = result.items.find(f => f.itemId == i.itemId);
                    if (find) i.itemBatchNos.map(b => b.batchNumber = find.batchNumber);
                });
            }
        });
    }
}
