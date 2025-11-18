import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import {
    ItemReceiptAdjustmentServiceProxy, CreateItemReceiptAdjustmentInput, CAddress as Address,
    CreateOrUpdateItemReceiptAdjustmentItemInput,
    ItemReceiptAdjustmentDetailOutput,
    UpdateItemReiptAdjustmentInput,
    UpdateItemReiptAdjustmentInputStatus, ChartAccountSummaryOutput, ItemSummaryOutput, LotSummaryOutput, ItemIdsListInput, ItemServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GenerateBatchNoInput, BatchNoServiceProxy, BatchNoItemOutput, GetItemListInputFindFilterType
} from '@shared/service-proxies/service-proxies';
import { ItemReceiptEditItemComponent } from '@app/main/item-receipt/edit-popup/edit-popup.component';
import { ActivatedRoute } from '@angular/router';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ItemBatchNoPopupComponent } from '../../item-receipt/item-batch-no-popup/item-batch-no-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { CreateShotCutItemComponent } from '@app/main/item-receipt/create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '@app/main/item-receipt/browse-items/browse-item.component';

@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);

    @ViewChild('itemReceiptEditItem') editModal: ItemReceiptEditItemComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    isSubmitted: boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    moreSetting: boolean = false;
    saving: boolean = false;
    errorList = [];
    disabled: boolean = false;
    disabledItem: boolean = false;
    receivedate: Date;
    lockDate: Date = new Date();
    itemList: ItemListDetailCustom[];
    locationId: number;
    classId: string;
    itemObj: any;
    loading: boolean = false;
    itemId: string;
    hide: boolean = false;
    index: number;
    circular: boolean = false;
    status: string;
    qty: number = 1;
    vendorIds: Array<string>;
    model: ItemReceiptAdjustmentDetailOutput;
    modelEdit: UpdateItemReiptAdjustmentInput;
    loadingOrder: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    errorValidationList: any[];
    originalReceiveFrom: number;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    locationIds: any;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    disableDisplayCombo: boolean;

    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    constructor(injector: Injector, private _itemReceiptService: ItemReceiptAdjustmentServiceProxy,
        private _route: ActivatedRoute,
        private _itemService: ItemServiceProxy,
        private titleService: Title,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _batchNoService: BatchNoServiceProxy
    ) {
        super(injector);    
    }

    locationChange(params) {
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

    ngOnInit() {
        this.modelEdit = new UpdateItemReiptAdjustmentInput();
        this.model = new ItemReceiptAdjustmentDetailOutput();
        this.model.total = 0;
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
        this.lockInput.transactionLockType = [2, 10];
        this.getLockTransaction();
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

    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._itemReceiptService.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                this.locationIds = x.locationId ? [x.locationId] : [];
                this.model.itemReceiptAdjustmentItems = x.itemReceiptAdjustmentItems.map(i => {
                    i.discountRate = i.discountRate * 100;
                    return i;
                });
                this.receivedate = this.toLocalDate(x.date);
                this.lockDate = this.toLocalDate(x.date);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
                this.itemList = x.itemReceiptAdjustmentItems.map(i => {
                    let obj = ItemListDetailCustom.fromJS({
                        toLotId: i.toLotId,
                        toLotDetail: i.toLotDetail,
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
                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);

                this.chartOfAccountObj = {
                    accountCode: x.clearanceAccount.accountCode,
                    accountName: x.clearanceAccount.accountName,
                    id: x.clearanceAccount.id,
                    item: x.clearanceAccount
                };
                if (this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
                this.classId = String(x.classId);
                this.chartOfAccountObj = {
                    accountCode: x.clearanceAccount ? x.clearanceAccount.accountCode : "",
                    accountName: x.clearanceAccount ? x.clearanceAccount.accountName : "",
                    id: x.clearanceAccountId,
                    item: x.clearanceAccount
                };
                this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
                this.modelEdit.status = x.statusCode == 2 ? UpdateItemReiptAdjustmentInputStatus._2 : UpdateItemReiptAdjustmentInputStatus._1;
                let newTitle = `${this.l("Update")} ${this.l("ItemReceipt")} (${x.transactionTypeName})`;
                this.titleService.setTitle(newTitle + this.corarlApp);
            });
        //    this.locationId = x.locationId;
        //    this.chartOfAccountObj = {
        //        accountCode: x.clearanceAccount.accountCode,
        //        accountName: x.clearanceAccount.accountName,
        //        id: x.clearanceAccount.id,
        //        item: x.clearanceAccount
        //    };
        //    this.chartOfAccount.addAccount(this.chartOfAccountObj);
        //    this.classId = String(x.classId);
        //    this.chartOfAccountObj = {
        //        accountCode: x.clearanceAccount ? x.clearanceAccount.accountCode : "",
        //        accountName: x.clearanceAccount ? x.clearanceAccount.accountName : "",
        //        id: x.clearanceAccountId,
        //        item: x.clearanceAccount
        //    };
        //    this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
        //    this.modelEdit.status = x.statusCode == 2 ? UpdateItemReiptAdjustmentInputStatus._2 : UpdateItemReiptAdjustmentInputStatus._1;
        //});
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
                    }
                }
            );
        } else {
            this.itemList = [];
            this.clearSelected();
        }
    }

    clearSelected() {
        this.disabled = false;
        this.hide = true;
        this.disabledItem = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.itemList = this.model.itemReceiptAdjustmentItems.map(i => {
            let obj = ItemListDetailCustom.fromJS({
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
                useBatchNo: i.useBatchNo,
                autoBatchNo: i.autoBatchNo,
                trackSerial: i.trackSerial,
                trackExpiration: i.trackExpiration,
                itemBatchNos: i.itemBatchNos
            });
            return obj;
        });
    }


    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustom.fromJS({
            id: null,
            itemId: params.id,
            item: params,
            toLotId: params.lotId,
            toLoDetail: params.toLotDetail,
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
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, this.disabledItem, false, this.locationId);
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
        this.modelEdit.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemReceiptAdjustmentItemInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                toLotId: x.toLotId,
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
        this._batchNoService.generateBatchNo(input).subscribe(result => {
            if (result.items && result.items.length) {
                autoBatchItems.map(i => {
                    let find = result.items.find(f => f.itemId == i.itemId);
                    if (find) i.itemBatchNos.map(b => b.batchNumber = find.batchNumber);
                });
            }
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
}

export class ItemListDetailCustom extends CreateOrUpdateItemReceiptAdjustmentItemInput {
    remain: number;
    init(data?: any) {
        if (data) {
            super.init(data);
            this.id = data["id"];
            this.itemId = data["itemId"];
            this.item = data["item"] ? ItemSummaryOutput.fromJS(data["item"]) : <any>undefined;
            this.description = data["description"];
            this.qty = data["qty"];
            this.unitCost = data["unitCost"];
            this.discountRate = data["discountRate"];
            this.total = data["total"];
            this.inventoryAccountId = data["inventoryAccountId"];
            this.inventoryAccount = data["inventoryAccount"] ? ChartAccountSummaryOutput.fromJS(data["inventoryAccount"]) : <any>undefined;
            this.toLotId = data["toLotId"];
            this.toLotDetail = data["toLotDetail"] ? LotSummaryOutput.fromJS(data["toLotDetail"]) : <any>undefined;

        }
    }

    static fromJS(data: any): ItemListDetailCustom {
        let result = new ItemListDetailCustom();
        result.init(data);
        return result;
    }
}
