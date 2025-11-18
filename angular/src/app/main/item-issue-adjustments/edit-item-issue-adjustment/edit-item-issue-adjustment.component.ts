import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    ItemIssueAdjustmentServiceProxy, CAddress as Address, CreateOrUpdateItemIssueItemAdjustmentInput,
    ItemIssueAdjustmentDetailOutput, UpdateItemIssueAdjustmentInput,
    UpdateItemIssueAdjustmentInputStatus, ItemServiceProxy, ItemSummaryDetailOutput, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GetItemListInputFindFilterType
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemComboComponent } from 'app/main/shared/item-combo.component';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { EditItemIssueTransferPopupComponent } from '@app/main/item-issue-transfers/edit-item-issue-transfer-popup/edit-item-issue-transfer-popup.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { utc } from 'moment';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { BrowseItemForIssueComponent } from '@app/main/item-issues/browse-item-for-issue/browse-item-for-issue.component';

@Component({
    selector: 'app-edit-item-issue-adjustment',
    templateUrl: './edit-item-issue-adjustment.component.html',
    styleUrls: ['./edit-item-issue-adjustment.component.css'],
    animations: [appModuleAnimation()]
})
export class EditItemIssueAdjustmentComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount);

    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    disableDisplayCombo: boolean;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canViewAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
 
    errorValidationList: any[];
    customers: Array<string>;
    disableItem: boolean = false;
    loadingItemInfo: boolean;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('itemIssueTransferEditItem') editModal: EditItemIssueTransferPopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    errorList = [];
    disabled: boolean = false;
    disabledItem: boolean = false;
    date: Date = new Date();
    lockDate : Date = new Date();
    itemList: ItemListDetailCustomDto[];
    locationId: number;
    locationIds: any;
    updateItemIssueIds: string;
    classId: string;
    itemObj: any;
    loading: boolean = false;
    itemId: string;
    hide: boolean = false;
    index: number;
    circular: boolean = false;
    status: string;
    qty: number = 1;
    customerId: Array<string>;
    model: ItemIssueAdjustmentDetailOutput;
    modelEdit: UpdateItemIssueAdjustmentInput;
    errorBalanceQtyList: CheckBalanceQty[] = [];
    loadingOrder: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    isAutoSequence: boolean = false;
    requireReference: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    useautoBacthNo = false;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    constructor(injector: Injector, private _itemIssueService: ItemIssueAdjustmentServiceProxy,
        private _itemService: ItemServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService
    ) {
        super(injector);
        this.updateItemIssueIds = this._route.snapshot.params['id'];
    }

    updateStatus(status) {
        this.modelEdit.status = status;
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
    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
    }

    ngOnInit() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 10;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.useautoBacthNo = this.appSession.tenant.useBatchNo;
        this.requireReference = checkerAutoNo.requireReference;
        this.modelEdit = new UpdateItemIssueAdjustmentInput();
        this.model = new ItemIssueAdjustmentDetailOutput();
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

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }
    
    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (form.valid && this.classId && this.locationId && this.errorList.length == 0 && this.itemList.length > 0
            && this.errorBalanceQtyList.length == 0 && requireReference) {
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

    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._itemIssueService.getDetail(this.modelEdit.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.disableDisplayCombo = true;
            this.locationIds = x.locationId ? [x.locationId] : [];
            this.model.itemIssueItemAdjustments = x.itemIssueItemAdjustments.map(i => {
                i.discountRate = i.discountRate * 100;
                return i;
            });
            this.locationData = [
                new LocationCustomDto({
                    value: x.locationId,
                    label: x.location.locationName
                })
            ];
            this.locationCombo.addLocation(this.locationData);
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            this.itemList = x.itemIssueItemAdjustments.map(i => {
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
                    qtyOnHand: i.item.qtyOnHand,
                    fromLotId: i.lotId,
                    fromLotDetail: i.lotDetial,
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
            this.date = this.toLocalDate(x.date);
            this.lockDate = this.toLocalDate(x.date);
            this.locationId = x.locationId;
            this.classId = String(x.classId);
            
            this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
            this.modelEdit.status = x.statusCode == 2 ? UpdateItemIssueAdjustmentInputStatus._2 : UpdateItemIssueAdjustmentInputStatus._1;
            let newTitle = `${this.l("ViewOnDetail")} (${x.transactionTypeName})`;
        this.titleService.setTitle(newTitle + this.corarlApp);
        });
        
    }

    clearSelected() {
        this.disabled = false;
        this.hide = true;
        this.customers = [];
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.itemList = this.model.itemIssueItemAdjustments.map(i => {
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
                useBatchNo: i.useBatchNo,
                itemBatchNos: i.itemBatchNos,
                trackSerial: i.trackSerial,
                trackExpiration: i.trackExpiration
            });
            return obj;
        });
    }    

    deleteAllItem() {
        this.itemList = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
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
        this.disabledItem = false;
    }

    locationChange(id,callBack?: Function, params?: any) {
        this.locationIds = [id];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        itemInput.isFilterAverageCost = true;
        this.itemList.map(x => {
            x.fromLotId = null;
            itemInput.itemIds.push(x.itemId);
        });
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);            
        }, 10);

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
                if (callBack) callBack(params, this);
            });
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

    onDateChangedDate(date) {
        this.itemCombo.filterItem("", date);
       // this.checkItemBalance(date);
    }

    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            itemId: params.id,
            item: params,
            fromLotId: params.lotId,
            qtyOnHand: params.qtyOnHand,
            description: "",
            taxId: params.saleTaxId,
            tax: params.saleTax,
            qty: this.qty ? this.qty : 1,
            unitCost: 0, //params.averageCost > 0 ? params.averageCost : params.salePrice,
            discountRate: 0,
            total: params.salePrice,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            invoiceItemId: null,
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
        this.editModal.show(obj,this.canSeePrice, this.canEditAccount, this.disabledItem, params.orderNumber ? true : false,this.locationId);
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
            let obj = CreateOrUpdateItemIssueItemAdjustmentInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                fromLotId: x.fromLotId,
                inventoryAccountId: x.inventoryAccountId,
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
        if (form.valid && this.classId && this.locationId && this.errorList.length == 0 && this.itemList.length > 0
            && this.errorBalanceQtyList.length == 0 && requireReference) {
            this.confirm(this.model); 
            if(this.isValidate == false)
            {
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
            if ( i.inventoryAccountId == null || !i.qty) {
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

export class CheckBalanceQty {
    qtyOnHand: number;
    qty: number;
    itemName: string;
}
