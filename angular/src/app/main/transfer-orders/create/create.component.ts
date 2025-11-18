import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import { CAddress as Address, TransferOrderServiceProxy, CreateTransferOrderInput, CreateOrUpdateTransferOrderItemInput, ItemSummaryDetailOutput, ItemServiceProxy, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GetItemListInputFindFilterType } from '@shared/service-proxies/service-proxies';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { finalize } from 'rxjs/operators';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { fail } from 'assert';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { BrowseItemForIssueComponent } from '../../item-issues/browse-item-for-issue/browse-item-for-issue.component';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateComponent extends AppComponentBase implements OnInit {


    canAutoInventory: boolean = this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.autoInventory);
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    disableAutoConvert: boolean;
    isSubmitted: boolean = false;
    errorBalanceQtyList: any[] = [];
    saving: boolean = false;
    errorList: Array<string> = [];
    date: Date = new Date();
    itemReceiptTransferDate: Date = new Date();
    itemIssueTransferDate: Date = new Date();
    itemList: ItemListDetailCustomDto[];
    locationToId: number;
    locationFromId: string;
    locationToIds: any;
    locationFromIds: any;
    moreSetting: boolean = false;
    disableItem: boolean = false;
    classToId: string;
    locationItemFilter: Array<number> = [];
    classFromId: string;
    itemObj: any;
    itemId: string;   
    status: string;
    index: number;
    qty: number = 1;
    isAutoSequence: boolean = false;
    model: CreateTransferOrderInput;
    loadingItemInfo: boolean;
    requireReference: boolean;
    autoBacthNo = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    constructor(injector: Injector,
        private _transferOrderService: TransferOrderServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewTransferOrder") + this.corarlApp);
    }

    updateStatus(status) {
        this.model.status = status;
    } 
    ngOnInit() {
        this.initVariable();
        this.autoBacthNo = this.appSession.tenant.useBatchNo;
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [11, 10];
        this.getLockTransaction();    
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
        //this.checkQtyBalanceError();
        if (form.valid && this.classFromId
            && this.locationFromId
            && this.locationToId
            && this.itemList.length > 0            
            && this.errorBalanceQtyList.length == 0 && requireReference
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
                        s.locationId == Number(this.locationFromId) &&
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
            return x.documentTypeNumber == 17; 
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
       
        this.model = new CreateTransferOrderInput();
        this.model.status = 2;
        this.model.reference = "";
        this.status = this.l("Publish");
        this.itemList = Array<ItemListDetailCustomDto>();
        this.classToId = this.appSession.tenant.classId ? String(this.appSession.tenant.classId) : undefined;
        this.classFromId = this.appSession.tenant.classId ? String(this.appSession.tenant.classId) : undefined;
      
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationItemFilter.push(this.appSession.tenant.defaultUserLocationId);
            this.locationFromId = String(this.appSession.tenant.defaultUserLocationId);
            this.locationFromIds = [this.locationFromId];
        } else if (this.appSession.tenant.locationId) {
            this.locationItemFilter.push(this.appSession.tenant.locationId);
            this.locationFromId = String(this.appSession.tenant.locationId);
            this.locationFromIds = this.locationFromId ? [this.locationFromId] : [];
        }

        this.disableAutoConvert = this.appSession.tenant.autoPostBill;      
        if (this.canAutoInventory == true ) {
            this.model.convertToIssueAndReceiptTransfer = true;
        }
       
      
    }
    
    clearItem() {
        this.itemList = [];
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
            item: params,
            fromLotId: params.lotId,           
            toLotId: params.toLotId,          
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
        this.model.transferFromClassId = Number(this.classFromId);
        this.model.transferToClassId = Number(this.classToId);
        this.model.transferFromLocationId = Number(this.locationFromId);
        this.model.transferToLocationId = Number(this.locationToId);
        this.model.transferDate = moment(this.toUTCDate(this.date));
        this.model.itemIssueTransferDate = moment(this.toUTCDate(this.itemIssueTransferDate));
        this.model.itemReceiptTransferDate = moment(this.toUTCDate(this.itemReceiptTransferDate));
        this.model.transferOrderItems = this.itemList.map(x => {
            let obj = CreateOrUpdateTransferOrderItemInput.fromJS({
                id: null,
                itemId: x.itemId,
                fromLotId: x.fromLotId,
                toLotId: x.toLotId,
                description: x.description,
                unit: x.qty,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qtyOnHand,
                    inventoryAccountId: x.inventoryAccountId
                }),
                itemBatchNos: x.itemBatchNos
            });
            return obj;
        });
        this._transferOrderService.create(this.model)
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
        //    // this.checkItemBalance(this.date);
        //}, 10);
        this.locationToIds = [id];
        this.itemList.map(x => {
            x.toLotId = null;
        });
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
       // this.checkItemBalance(this.itemIssueTransferDate);
    }

    onDateReceiptChanged(date) {
        if (this.itemReceiptTransferDate < this.itemIssueTransferDate) {
            this.itemIssueTransferDate = this.itemReceiptTransferDate;
        }
        if (this.itemReceiptTransferDate < this.date) {
            this.date = this.itemReceiptTransferDate;
        }
    }

    onDateChanged(date) {
        if (!date) return;
        this.itemCombo.filterItem("", date);
        this.itemIssueTransferDate = this.date;
        this.itemReceiptTransferDate = this.date;
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
       
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        //this.checkQtyBalanceError();
        if (form.valid && this.classFromId
            && this.locationFromId
            && this.locationToId
            && this.itemList.length > 0            
            && this.errorBalanceQtyList.length == 0 && requireReference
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
        let modalRef = this.modalService.show(
            FindBatchNoComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    locationId: this.locationFromId,
                    toDate: this.date,
                    exceptIds: []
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
                    exceptIds: []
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
