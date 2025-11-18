import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Data } from '@angular/router';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import * as moment from 'moment';
import {
    UpdateTransferOrderInputStatus, ItemSummaryDetailOutput, CreateOrUpdateRawMaterialItemsInput, CreateOrUpdateFinishItemInput,
    ItemServiceProxy, ProductionServiceProxy, ProductionDetailOutput, UpdateProductionInput, UpdateProductionInputStatus, ItemIdsListInput, LockServiceProxy, GetListFindLockInput, GetListLockOutput, ProductionPlanDetailOutput, GenerateBatchNoInput, BatchNoServiceProxy, BatchNoItemOutput
} from '@shared/service-proxies/service-proxies';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ProductionOrderEditItemComponent } from '../edit-popup/edit-popup.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { forkJoin } from 'rxjs';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { FindProductionPlanComponent } from '../../production-plan/find-production-plan/find-production-plan.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { ItemBatchNoPopupComponent } from '../../item-receipt/item-batch-no-popup/item-batch-no-popup.component';
import { BrowseItemForIssueComponent } from '../../item-issues/browse-item-for-issue/browse-item-for-issue.component';
import { BrowseItemComponent } from '../../item-receipt/browse-items/browse-item.component';

@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css'],
    animations: [appModuleAnimation()]
})
export class EditProductOrderComponent extends AppComponentBase implements OnInit {

    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    @ViewChild('locationTo') locationToCombo: LocationComboComponent;
    locationToData: LocationCustomDto[] = [];
    chartOfProductionAccountObj: ChartAccountCombo;
    @ViewChild('productionFromAccount') productionFromAccount: ChartAccountComboComponent;
    @ViewChild('productionToAccount') productionToAccount: ChartAccountComboComponent;
    @ViewChild('productionEditItem') editModal: ProductionOrderEditItemComponent;
    moreSetting: boolean;
    loading: boolean;   
    disableAutoConvert: boolean;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('itemComboFinish') itemComboFinish: ItemComboComponent;
    isSubmitted: boolean = false;
    errorBalanceQtyList: any[];
    saving: boolean = false;
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.canEditAccount);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.canSeePrice);
    autoInventory: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.canAutoInventory);
    itemList: Array<ItemListDetailCustomDto>;
    itemListFinish: Array<ItemListDetailCustomDto>;
    errorList: Array<string> = [];
    date: Date = new Date();
    lockDate: Date = new Date();
    itemIssueDate: Date = new Date();
    itemReceiptDate: Date = new Date();
    locationIds: any;
    locationToId: number;
    locationFromId: number;
    disableItem: boolean = false;
    classToId: string;
    locationItemFilter: Array<number> = [];
    updateItemIssueIds: string;
    classFromId: string;
    itemObj: any;
    itemId: string;
    status: string;
    qty: number = 1;
    model: ProductionDetailOutput;
    modelEdit: UpdateProductionInput;
    activeTap = 1;
    loadingItemInfo: boolean;
    index: number;
    requireReference: boolean;
    isAutoSequence: boolean = false;
    disableDisplayCombo: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    isStandard: boolean = false;

    constructor(injector: Injector,
        private _route: ActivatedRoute,
        private _productionsOrderService: ProductionServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _batchNoService: BatchNoServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("UpdateProductionOrder") + this.corarlApp);
        this.updateItemIssueIds = this._route.snapshot.params['id'];
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [9, 10];
        this.getLockTransaction();     
    }

    updateStatus(status) {
        this.model.status = status;
    }
    
    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 16;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.itemList = new Array<ItemListDetailCustomDto>();
        this.itemListFinish = new Array<ItemListDetailCustomDto>();
        this.modelEdit = new UpdateProductionInput();
        this.model = new ProductionDetailOutput();
        this.getDetail();
        this.disableAutoConvert = this.appSession.tenant.autoPostBill;
        if (this.disableAutoConvert == true || this.autoInventory == true) {
            this.model.convertToIssueAndReceipt = true;
            this.disableAutoConvert = true;
        } 
    }
        
    //checkItemBalance(date) {
    //    this.loadingItemInfo = true;
    //    let input = new GetItemBalanceQtyInput();
    //    input.items = [];
    //    input.date = date ? moment(this.date) : moment();
    //    for (let i of this.itemList) {
    //        input.items.push(i.itemId);
    //    }
    //    this._itemService.getBalanceQty(input.date, input.items, [Number(this.locationFromId)])
    //        .pipe(finalize(() => this.loadingItemInfo = false))
    //        .subscribe(x => {
    //            if (!x) return;
    //            x.map(i => {
    //                let index = this.itemList.findIndex(e => e.itemId == i.id);
    //                this.itemList[index].qtyOnHand = i.qtyOnHand;
    //            });
    //        });
    //}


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
        if (form.valid && this.classFromId
            && this.locationFromId
            && this.itemListFinish.length > 0
            && this.itemList.length > 0
           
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
                        s.transactionNo == this.model.productionNo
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

    getDetail(): void {
        this.loading = true;
        let id = this._route.snapshot.params['id'];
        this.modelEdit.id = id;
        this._productionsOrderService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
                this.locationData = [
                    new LocationCustomDto({
                        value: result.fromLocationId,
                        label: result.fromLocation.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);

                this.locationToData = [
                    new LocationCustomDto({
                        value: result.toLocationId,
                        label: result.toLocation.locationName
                    })
                ];
                this.locationToCombo.addLocation(this.locationToData);
                this.status = result.status == 2 ? this.l("Publish") : this.l("Draft");
                this.classToId = String(result.toClassId);
                this.locationToId = result.toLocationId;
                this.classFromId = String(result.fromClassId);
                this.locationFromId = result.fromLocationId;
                this.date = this.toLocalDate(result.date);
                this.lockDate = this.toLocalDate(result.date);
                this.itemReceiptDate = this.toLocalDate(result.itemReceiptDate);
                this.itemIssueDate = this.toLocalDate(result.itemIssueDate);
                this.locationIds = result.fromLocationId ? [result.fromLocationId] : [result.toLocationId];
                result.rawMaterialItems.map(x => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: x.id,
                        itemId: x.itemId,
                        item: x.item,
                        fromLotId: x.fromLotId,
                        fromLotDetail: x.fromLotDetail,
                        inventoryAccountId: x.inventoryAccountId,
                        qtyOnHand: x.item.qtyOnHand,
                        description: x.description,
                        qty: x.unit,
                        averageCost: x.unitCost,
                        total: x.total,
                        useBatchNo: x.useBatchNo,
                        itemBatchNos: x.itemBatchNos,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration
                    });
                    this.itemList.push(obj);
                });

                result.finishItems.map(x => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: x.id,
                        itemId: x.itemId,
                        item: x.item,
                        toLotId: x.toLotId,
                        toLotDetail: x.toLotDetail,
                        inventoryAccountId: x.inventoryAccount,
                        qtyOnHand: x.item.qtyOnHand,
                        description: x.description,
                        qty: x.unit,
                        unitCost: x.unitCost,
                        total: x.total,
                        useBatchNo: x.useBatchNo,
                        autoBatchNo: x.autoBatchNo,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration,
                        itemBatchNos: !x.itemBatchNos ? [] : !x.trackExpiration ? x.itemBatchNos :
                            x.itemBatchNos.map(m => {
                                if (m.expirationDate) m.expirationDate = moment(this.toLocalDate(m.expirationDate));
                                return m;
                            })
                    });
                    this.itemListFinish.push(obj);
                });

                this.model.productionAccountId = result.productionAccountId;
                this.chartOfProductionAccountObj = {
                    accountCode: result.productionAccount ? result.productionAccount.accountCode : '',
                    accountName: result.productionAccount ? result.productionAccount.accountName : '',
                    id: result.productionAccount ? result.productionAccount.id : '',
                    item: result.productionAccount
                };
                this.productionFromAccount.addAccount(this.chartOfProductionAccountObj);
                this.productionToAccount.addAccount(this.chartOfProductionAccountObj);
                this.disableDisplayCombo = true;

                this.locationItemFilter = [];
                this.locationItemFilter.push(id);
                this.isStandard = result.productionProcess && result.productionProcess.useStandard;
            });
    }    

    clearItem() {
        this.itemList = [];
    }

    getSelectedItemChange(params) {
        if (!params) return;
        this.itemObj = params.obj;
    }

    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        let disabled = this.activeTap == 1 ? false : true;
        this.editModal.show(obj, disabled);
        this.index = index;
    }

    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            itemId: params.id,
            item: params,
            fromLotId: params.lotId,           
            toLotId: params.lotId,          
            averageCost: params.averageCost,
            qtyOnHand: params.qtyOnHand,
            description: "",
            unitCost: params.salePrice,
            qty: this.qty ? this.qty : 1,            
            inventoryAccount: params.inventoryAccount,
            inventoryAccountId: params.inventoryAccountId,
            useBatchNo: params.useBatchNo,
            autoBatchNo: params.autoBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });

        if (this.activeTap == 1) {
            this.itemList.push(obj);

            this.itemId = null;
            this.itemObj = null;
            this.calculateTotalItem();
            this.qty = 1;

        } else {
          
            if (obj.useBatchNo) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];

            this.itemId = null;
            this.itemObj = null;
            this.qty = 1;

            if (params.useBatchNo && params.autoBatchNo) {
                let input = new GenerateBatchNoInput();
                input.itemIds = [obj.itemId];
                input.date = moment(this.toUTCDate(this.date));
                input.standard = this.isStandard;
                this._batchNoService.generateBatchNo(input).subscribe(result => {
                    if (result.items && result.items.length) obj.itemBatchNos[0].batchNumber = result.items[0].batchNumber;
                    this.itemListFinish.push(obj);
                    this.calculateTotalItem();
                });
            }
            else {
                this.itemListFinish.push(obj);
                this.calculateTotalItem();
            }
        }


    }

    calculateTotalItem() {
        if (this.activeTap == 1) {
            this.model.subTotalRawProduction = 0;
            for (let i of this.itemList) {
                if (!i.averageCost) i.averageCost = 0;
                i.total = i.qty * i.averageCost;
                this.model.subTotalRawProduction += i.total;
            }
        } else {
            this.model.subTotalFinishProduction = 0;
            for (let i of this.itemListFinish) {
                if (!i.unitCost) i.unitCost = 0;
                i.total = i.qty * i.unitCost;
                this.model.subTotalFinishProduction += i.total;
            }
        }

    }
    
    productionAccountChange(params) {
        if (!params.item) return;
        this.model.productionAccountId = params.item.id;
        this.chartOfProductionAccountObj = {
            accountCode: params.item.accountCode,
            accountName: params.item.accountName,
            id: params.item.id,
            item: params.item
        };
        this.productionFromAccount.addAccount(this.chartOfProductionAccountObj);
        this.productionToAccount.addAccount(this.chartOfProductionAccountObj);
    }

    deleteItem(index: number) {
        if (this.activeTap == 1) {
            this.itemList.splice(index, 1);
        } else {
            this.itemListFinish.splice(index, 1);
        }
        this.calculateTotalItem();
    }

    deleteAllItem() {
        if (this.activeTap == 1) {
            this.itemList = [];
            this.model.subTotalRawProduction = 0;
        } else {
            this.itemListFinish = [];
            this.model.subTotalFinishProduction = 0;
        }
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.fromClassId = Number(this.classFromId);
        this.modelEdit.toClassId = Number(this.classToId);
        this.modelEdit.productionProcessId = this.model.productionProcessId;
        this.modelEdit.fromLocationId = Number(this.locationFromId);
        this.modelEdit.toLocationId = Number(this.locationToId);
        this.modelEdit.productionAccountId = this.model.productionAccountId;
        this.modelEdit.productionNo = this.model.productionNo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.date = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.convertToIssueAndReceipt = this.model.convertToIssueAndReceipt;
        this.modelEdit.itemIssueDate = moment(this.toUTCDate(this.itemIssueDate));
        this.modelEdit.itemReceiptDate = moment(this.toUTCDate(this.itemReceiptDate));
        this.modelEdit.subTotalRawProduction = this.model.subTotalRawProduction;
        this.modelEdit.subTotalFinishProduction = this.model.subTotalFinishProduction;
        this.modelEdit.productionPlanId = this.model.productionPlanId;
        this.modelEdit.status = this.model.status == 1 ? UpdateProductionInputStatus._1 : UpdateProductionInputStatus._2;
        this.modelEdit.rawMaterialItems = this.itemList.map(x => {
            let obj = CreateOrUpdateRawMaterialItemsInput.fromJS({
                fromLotId: x.fromLotId,
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                unit: x.qty,
                unitCost: x.averageCost,
                total: x.total,
                inventoryAccountId: x.item.inventoryAccountId,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,                    
                    qtyOnHand: x.qtyOnHand,
                    inventoryAccountId: x.item.inventoryAccountId,
                }),
                itemBatchNos: x.itemBatchNos
            });
            return obj;
        });
        this.modelEdit.finishItems = this.itemListFinish.map(x => {
            let obj = CreateOrUpdateFinishItemInput.fromJS({
                toLotId: x.toLotId,
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                unit: x.qty,
                unitCost: x.unitCost,
                total: x.total,
                inventoryAccountId: x.item.inventoryAccountId,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qtyOnHand,
                    inventoryAccountId: x.item.inventoryAccountId
                }),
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
        this._productionsOrderService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.backToPrevious();
            });
    }


    productionProcessSelectedChange(params) {
        this.model.productionProcessId = params.value;
        //auto assign production account same as produciton process
        this.model.productionAccountId = params.item.accountId;
        this.chartOfProductionAccountObj = {
            accountCode: params.item.account.accountCode,
            accountName: params.item.account.accountName,
            id: params.item.accountId,
            item: params.item
        };
        this.productionFromAccount.addAccount(this.chartOfProductionAccountObj);
        this.productionToAccount.addAccount(this.chartOfProductionAccountObj);

        this.isStandard = params.item.useStandard;
        if (this.showBatchNoFinish) this.regenerateBatchs();
    }

    updateItem(params: any, ind) {
        if (this.activeTap == 1) {
            this.itemList[this.index] = params;
            this.calculateTotalItem();
        } else {
            this.itemListFinish[this.index] = params;
            this.calculateTotalItem();
        }

    }
    classChange(id) {
        this.classToId = id;
    }

    locationChange(id, callBack?: Function, params?: any) {
        this.locationToId = id;
        this.locationItemFilter = [];
        this.locationItemFilter.push(id);    
        this.locationIds = [id];
        let itemInputRaw = new ItemIdsListInput();
        itemInputRaw.date = moment(this.date);
        itemInputRaw.locations = this.locationIds;
        itemInputRaw.isFilterAverageCost = true;
        itemInputRaw.itemIds = [];
        this.itemList.map(x => {
            x.toLotId = null;
            x.fromLotId = null;
            itemInputRaw.itemIds.push(x.itemId);
        });

        let itemInputFinish = new ItemIdsListInput();
        itemInputFinish.date = moment(this.date);
        itemInputFinish.locations = this.locationIds;
        itemInputFinish.itemIds = [];
        this.itemListFinish.map(x => {
            x.toLotId = null;
            x.fromLotId = null;
            itemInputFinish.itemIds.push(x.itemId);
        });

        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
            this.itemComboFinish.filterItem("", this.date);
        }, 10);

        let finishItem = this._itemService.checkItemExist(itemInputFinish);
        let rawItem = this._itemService.checkItemExist(itemInputRaw);
        this.loadingItemInfo = true;
        // join queue  multiple request
        forkJoin(finishItem, rawItem).pipe(finalize(() => this.loadingItemInfo = false)).subscribe(x => {
            let existItemFinish = [];
            x[0].forEach(x => {
                var indexFinish = this.itemListFinish.findIndex(t => t.itemId === x.id);
                if (indexFinish >= 0) {
                    existItemFinish.push(this.itemListFinish[indexFinish]);
                }
            });
            this.itemListFinish = existItemFinish;

            let existItem = [];
            x[1].forEach(x => {
                var index = this.itemList.findIndex(t => t.itemId === x.id);
                if (index >= 0) {
                    existItem.push(this.itemList[index]);
                }
            });
            this.itemList = existItem;
            if (callBack) callBack(params, this);
        });
        
    }

    locationChangeTo(id) {
        let itemInputFinish = new ItemIdsListInput();
        itemInputFinish.date = moment(this.date);
        itemInputFinish.locations = [Number(this.locationToId)];
        itemInputFinish.itemIds = [];
        this.itemListFinish.map(x => {
            x.toLotId = null;
            x.fromLotId = null;
            itemInputFinish.itemIds.push(x.itemId);
        });

        setTimeout(() => {
            this.itemComboFinish.filterItem("", this.date);
        }, 10);

        let finishItem = this._itemService.checkItemExist(itemInputFinish);

        this.loadingItemInfo = true;
        // join queue  multiple request
        forkJoin(finishItem).pipe(finalize(() => this.loadingItemInfo = false)).subscribe(x => {
            let existItemFinish = [];
            x[0].forEach(x => {
                var indexFinish = this.itemListFinish.findIndex(t => t.itemId === x.id);
                if (indexFinish >= 0) {
                    existItemFinish.push(this.itemListFinish[indexFinish]);
                }
            });
            this.itemListFinish = existItemFinish;
        });
    }

    onDateChanged(date) {
        if (!date) return;
        this.itemCombo.filterItem("", date);
        this.itemIssueDate = this.date;
        this.itemReceiptDate = this.date;

        this.regenerateBatchs();
    }


    onDateIssueChanged(date) {
        if (!date) return;
        this.itemIssueDate = date;
        this.itemCombo.filterItem("", date);
        if (this.itemIssueDate > this.itemReceiptDate) {
            this.itemReceiptDate = this.itemIssueDate;
        }
        if (this.itemIssueDate < this.date) {
            this.date = this.itemIssueDate;
        }
        //this.checkItemBalance(this.itemIssueDate);
    }

    onDateReceiptChanged(date) {
        this.itemReceiptDate = date;
        if (date < this.itemIssueDate) {
            this.onDateIssueChanged(date);
        }
        if (this.itemReceiptDate < this.date) {
            this.date = this.itemReceiptDate;
        }

        this.regenerateBatchs();
    }

    regenerateBatchs() {
        if (!this.showBatchNoFinish) return;

        var autoBatchItems = this.itemListFinish.filter(s => s.useBatchNo && s.autoBatchNo);
        if (!autoBatchItems || !autoBatchItems.length) return;

        let input = new GenerateBatchNoInput();
        input.itemIds = autoBatchItems.map(m => m.itemId);
        input.date = moment(this.toUTCDate(this.itemReceiptDate));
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

 

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
       
        if ( form.valid && this.classFromId
            && this.locationFromId
            && this.itemListFinish.length > 0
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


    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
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

    findProductionPlan() {
        let modalRef = this.modalService.show(
            FindProductionPlanComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    locationId: this.locationFromId,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: ProductionPlanDetailOutput) => {
            this.model.productionPlanNo = r.documentNo;
            this.model.productionPlanId = r.id;
        });
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }

    get showBatchNoFinish(): boolean {
        return this.itemListFinish && this.itemListFinish.find(s => s.useBatchNo == true) != undefined;
    }

    addBatch() {
        let exceptIds = [];
        if (this.model.itemIssueId) exceptIds.push(this.model.itemIssueId);
        if (this.model.itemReceiptId) exceptIds.push(this.model.itemReceiptId);

        let modalRef = this.modalService.show(
            FindBatchNoComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    locationId: this.locationFromId,
                    productionPlanId: this.model.productionPlanId,
                    productionPlanNo: this.model.productionPlanNo,
                    toDate: this.date,
                    exceptIds: exceptIds
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((result: any) => {
            if (result && result.items.length) {
                if (result.productionPlanId != this.model.productionPlanId) {
                    this.model.productionPlanId = result.productionPlanId;
                    this.model.productionPlanNo = result.productionPlanNo;
                }
              
                if (this.locationFromId != result.locationId) {
                    this.locationFromId = result.locationId;
                    this.locationChange(this.locationFromId, this.mapItems, result.items);
                }
                else {
                    this.mapItems(result.items, this);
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

            obj.item.inventoryAccountId = obj.inventoryAccountId;
            self.itemList.push(obj);
        });
    }

    editItemBatchNos(item) {
        let modalRef = this.activeTap == 1 ?
            this.modalService.show(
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
            ) :
            this.modalService.show(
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

    BrowseItem() {
        this.activeTap == 1 ? this.BrowseItemIssue() : this.browseItemReceipt();
    }

    BrowseItemIssue() {
        let exceptIds = [];
        if (this.model.itemIssueId) exceptIds.push(this.model.itemIssueId);
        if (this.model.itemReceiptId) exceptIds.push(this.model.itemReceiptId);

        let modalRef = this.modalService.show(
            BrowseItemForIssueComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',

                initialState: {
                    isHasAccountId: true,
                    locationId: this.locationFromId,
                    date: this.date,
                    exceptIds: exceptIds
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any) => {
            if (result && result.items && result.items.length) {
                this.locationFromId = result.locationId;
                result.items.map(s => {
                    this.addItem(s);
                });
            }
        });


    }

    browseItemReceipt() {
        let modalRef = this.modalService.show(
            BrowseItemComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',

                initialState: {
                    isHasAccountId: true,
                    locationId: this.locationToId,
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
}
