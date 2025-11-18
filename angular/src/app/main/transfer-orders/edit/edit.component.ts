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
import { TransferOrderServiceProxy, UpdateTransferOrderInput, TransferOrderDetailOutput, CreateOrUpdateTransferOrderItemInput, UpdateTransferOrderInputStatus, ItemSummaryDetailOutput, ItemServiceProxy, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GetItemListInputFindFilterType } from '@shared/service-proxies/service-proxies';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { finalize } from 'rxjs/operators';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { fail } from 'assert';
import { callbackify } from 'util';
import { prepareProfile } from '../../../../../node_modules/@types/selenium-webdriver/firefox';
import { BrowseItemForIssueComponent } from '../../item-issues/browse-item-for-issue/browse-item-for-issue.component';

@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {
    canAutoInventory: boolean = this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.autoInventory);
    loading: boolean;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    @ViewChild('locationTo') locationToCombo: LocationComboComponent;
    locationToData: LocationCustomDto[] = [];
    disableAutoConvert: boolean;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    isSubmitted: boolean = false;
    errorBalanceQtyList: any[];
    saving: boolean = false;
    itemList: Array<ItemListDetailCustomDto>;
    errorList: Array<string> = [];
    date: Date = new Date();
    lockDate: Date = new Date();
    itemIssueTransferDate: Date = new Date();
    itemReceiptTransferDate: Date = new Date();
    locationToId: number;
    locationFromId: number;
    locationToIds: any;
    locationFromIds: any;
    disableItem: boolean = false;
    classToId: string;
    updateItemIssueIds: Array<string> = [];
    locationItemFilter: Array<number> = [];
    classFromId: string;
    itemObj: any;
    itemId: string;
    status: string;
    qty: number = 1;
    model: TransferOrderDetailOutput;
    modelEdit: UpdateTransferOrderInput;
    loadingItemInfo: boolean;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    disableDisplayCombo: boolean;
    autoBacthNo = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    constructor(injector: Injector,
        private _route: ActivatedRoute,
        private _transferOrderService: TransferOrderServiceProxy,
        private _lockService: LockServiceProxy,
        private _itemService: ItemServiceProxy,
        private titleService: Title,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("UpdateTransferOrder") + this.corarlApp);
        this.updateItemIssueIds = this._route.snapshot.params['id'];
    }

    ngOnInit() {
        this.autoBacthNo = this.appSession.tenant.useBatchNo;
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [11, 10];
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
        if (form.valid && this.classFromId
            && this.locationFromId
            && this.model.transferOrderItems.length > 0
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
                let oldDate = moment(params.transferDate);
                let olddays = oldDate.diff(lockDate, "days");
                
                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.transferNo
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
    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 17;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.itemList = new Array<ItemListDetailCustomDto>();
        this.modelEdit = new UpdateTransferOrderInput();
        this.model = new TransferOrderDetailOutput();
        this.getDetail();
        this.disableAutoConvert = this.appSession.tenant.autoPostBill;
        this.disableAutoConvert = this.appSession.tenant.autoPostBill;
        if (this.canAutoInventory == true || this.disableAutoConvert == false) {

            this.model.convertToIssueAndReceiptTransfer = true;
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

    getDetail(): void {
        this.loading = true;
        let id = this._route.snapshot.params['id'];
        this.modelEdit.id = id;
        this._transferOrderService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.disableDisplayCombo = true;
                this.model = result;
                this.locationData = [
                    new LocationCustomDto({
                        value: result.transferFromLocationId,
                        label: result.transferFromLocation.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);

                this.locationToData = [
                    new LocationCustomDto({
                        value: result.transferToLocationId,
                        label: result.transferToLocation.locationName
                    })
                ];
                this.locationToCombo.addLocation(this.locationToData);

                this.locationFromIds = [result.transferFromLocationId];
                this.locationToIds = [result.transferToLocationId];
                this.status = result.status == 2 ? this.l("Publish") : this.l("Draft");
                this.classToId = String(result.transferToClassId);
                this.locationToId = result.transferToLocationId;
                this.modelEdit.status = result.status == 1 ? UpdateTransferOrderInputStatus._1 : UpdateTransferOrderInputStatus._2;
                this.classFromId = String(result.transferFromClassId);
                this.locationFromId = result.transferFromLocationId;
                this.date = this.toLocalDate(result.transferDate);
                this.lockDate = this.toLocalDate(result.transferDate);
                this.itemReceiptTransferDate = this.toLocalDate(result.itemReceiptTransferDate);
                this.itemIssueTransferDate = this.toLocalDate(result.itemIssueTransferDate);
                this.locationItemFilter.push(this.locationFromId);
                this.itemList = result.transferOrderItems.map(x => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: x.id,
                        itemId: x.itemId,
                        item: x.item,
                        qtyOnHand: x.item.qtyOnHand,
                        description: x.description,
                        qty: x.unit,
                        fromLotId: x.fromLotId,
                        fromLotDetail: x.fromLotDetail,
                        lotDetail: x.toLotDetail,
                        toLotId: x.toLotId,
                        useBatchNo: x.useBatchNo,
                        itemBatchNos: x.itemBatchNos,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration
                    });
                    return obj;
                    //this.itemList.push(obj);
                });
            });
    }    

    clearItem() {
        this.itemList = [];
    }

    updateStatus(status) {
        this.model.status = status;
    }

    getSelectedItemChange(params) {
        if (!params) return;
        this.itemObj = params.obj;
    }

    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            itemId: params.id,
            fromLotId: params.lotId,
            toLotId: params.toLotId,   
            item: params,
            qtyOnHand: params.qtyOnHand,
            description: "",
            qty: this.qty ? this.qty : 1,
            useBatchNo: params.useBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });
        //var existItem = this.checkIfExist(this.itemList, "itemId", params.id);
        //if (!existItem.bool) {
        //    this.itemList.push(obj);
        //}
        this.itemList.push(obj);
        this.itemId = null;
        this.itemObj = null;
        this.qty = 1;
    }

    deleteItem(index: number) {
        this.itemList.splice(index, 1);
    }

    deleteAllItem() {
        this.itemList = [];
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.transferFromClassId = Number(this.classFromId);
        this.modelEdit.transferToClassId = Number(this.classToId);
        this.modelEdit.transferFromLocationId = Number(this.locationFromId);
        this.modelEdit.transferToLocationId = Number(this.locationToId);
        this.modelEdit.transferDate = moment(this.toUTCDate(this.date));
        this.modelEdit.transferNo = this.model.transferNo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.convertToIssueAndReceiptTransfer = this.model.convertToIssueAndReceiptTransfer;
        this.modelEdit.itemIssueTransferDate = moment(this.toUTCDate(this.itemIssueTransferDate));
        this.modelEdit.itemReceiptTransferDate = moment(this.toUTCDate(this.itemReceiptTransferDate));

        this.modelEdit.transferOrderItems = this.itemList.map(x => {
            let obj = CreateOrUpdateTransferOrderItemInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                unit: x.qty,
                fromLotId: x.fromLotId,
                toLotId: x.toLotId,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qtyOnHand,
                    inventoryAccountId: x.inventoryAccountId,
                }),
                itemBatchNos: x.itemBatchNos
            });
            return obj;
        });
        this._transferOrderService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.backToPrevious();
            });
    }

    // Functionality for check display has-error class in list of item
    //displayHasError(params: ItemListDetailCustomDto, bool: boolean): boolean {
    //    let b1 = params.saleOrderNumber ? params.qty > params.remain && bool : false;
    //    let b2 = params.qty > params.qtyOnHand ? true && bool : false;
    //    if (b1 || b2) {
    //        return true;
    //    }
    //    else {
    //        return false;
    //    }
    //}

    fromLocationChange(id, callBack?: Function, params?: any) {
        this.locationItemFilter = [id];
        this.locationFromIds = [id];
       
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.isFilterAverageCost = true;
        itemInput.locations = [Number(this.locationFromId)];
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.fromLotId = null;
            itemInput.itemIds.push(x.itemId);
        });

        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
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
            if (callBack) callBack(params, this);
        });
    }

    toLocationChange(id) {
        //this.locationItemFilter = [];
        //this.locationItemFilter.push(id);
        //setTimeout(() => {
        //    this.itemCombo.filterItem("", this.date);
        //    //this.checkItemBalance(this.date);
        //}, 10);

        this.locationToIds = [id];
        this.itemList.map(x => {
            x.toLotId = null;
        });
    }


    onDateChanged(date) {
        if (!date) return;
        this.itemCombo.filterItem("", date);
        this.itemIssueTransferDate = this.date;
        this.itemReceiptTransferDate = this.date;
    }


    onDateIssueChanged(date) {
        if (!date) return;
        this.itemCombo.filterItem("", date);
        if (this.itemIssueTransferDate > this.itemReceiptTransferDate) {
            this.itemReceiptTransferDate = this.itemIssueTransferDate;
        }
        if (this.itemIssueTransferDate < this.date) {
            this.date = this.itemIssueTransferDate;
        }
        //this.checkItemBalance(this.itemIssueTransferDate);
    }

    onDateReceiptChanged(date) {
        if (this.itemReceiptTransferDate < this.itemIssueTransferDate) {
            this.itemIssueTransferDate = this.itemReceiptTransferDate;
        }
        if (this.itemReceiptTransferDate < this.date) {
            this.date = this.itemReceiptTransferDate;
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

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
       
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classFromId
            && this.locationFromId
            && this.model.transferOrderItems.length > 0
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

    get showBatchNo(): boolean {
        return this.model.convertToIssueAndReceiptTransfer && this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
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
                    toDate: this.date,
                    exceptIds: exceptIds
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((result: any) => {
            if (result && result.items.length) {
                if (this.locationFromId != result.locationId) {
                    this.locationFromId = result.locationId;
                    this.fromLocationChange(this.locationFromId, this.mapItems, result.items);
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
            //if (result) this.calculateTotalItem();
        });
    }

    qtyChange(item, event) {
        //this.calculateTotalItem();

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
    }


    BrowseItem() {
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
