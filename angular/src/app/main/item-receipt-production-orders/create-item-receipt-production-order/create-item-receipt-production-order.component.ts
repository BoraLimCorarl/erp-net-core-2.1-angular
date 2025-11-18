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
    ItemSummaryOutput, ChartAccountSummaryOutput, ItemReceiptItemTransferDetailOutput, GetTransferOrderListInput, TransferOrderGetListOutput, TransferOrderServiceProxy, ProductionGetListOutput, CreateItemReceiptProductionInput, GetListProductionInput, ItemReceiptProdcutionServiceProxy, ProductionServiceProxy, CreateOrUpdateItemReceiptItemProductionInput, ItemIdsListInput, ItemServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, BatchNoServiceProxy, GenerateBatchNoInput, BatchNoItemOutput,
    JournalTransactionTypeAppserviceServiceProxy
} from '@shared/service-proxies/service-proxies';
import { ItemReceiptEditItemComponent } from '@app/main/item-receipt/edit-popup/edit-popup.component';
import { TransferOrderPopupComponent } from '@app/main/item-issue-transfers/transfer-order-popup/popup.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { EditItemissueProductionOrderPopupComponent } from '@app/main/itemissue-production-order/edit-itemissue-production-order-popup/edit-itemissue-production-order-popup.component';
import { ProductionOrderPopupComponent } from '@app/main/itemissue-production-order/production-order-popup/production-order-popup.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { ItemBatchNoPopupComponent } from '../../item-receipt/item-batch-no-popup/item-batch-no-popup.component';
import { CreateShotCutItemComponent } from '@app/main/item-receipt/create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '@app/main/item-receipt/browse-items/browse-item.component';


@Component({
  selector: 'app-create-item-receipt-production-order',
  templateUrl: './create-item-receipt-production-order.component.html',
  styleUrls: ['./create-item-receipt-production-order.component.css'],
  animations: [appModuleAnimation()]
})
export class CreateItemReceiptProductionOrderComponent extends AppComponentBase implements OnInit {
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('itemIssueProductionEditItem') editModal: EditItemissueProductionOrderPopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('viewProductionOrderModal') viewProductionOrderModal: ProductionOrderPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    hide: boolean = false;
    saving: boolean = false;
    errorList = [];
    date: Date;
    chartOfAccountObj: ChartAccountCombo;
    transferList: Array<ProductionGetListOutput> = [];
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
    model: CreateItemReceiptProductionInput;
    loadingOrder: boolean = false;
    locationItemFilter: Array<number> = [];
    errorValidationList: any[];
    transferListInput: GetListProductionInput;
    loadingItemInfo: boolean;
    disableLocation: boolean;
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    canProductionOrder: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canProductionOrder) ||
                                  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canProductionOrderItemReceipt);
    isAutoSequence: boolean = false;
    requireReference: boolean;
    totalItems: number;

    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    isStandard: boolean = false;
    viewTitle :string;
    constructor(injector: Injector,
        private _itemReceiptService: ItemReceiptProdcutionServiceProxy,
        private titleService: Title,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private _transferOrderService: ProductionServiceProxy,
        private modalService: BsModalService,
        private _batchNoService: BatchNoServiceProxy,
        private _transactionType : JournalTransactionTypeAppserviceServiceProxy
    ) {
        super(injector);
        
    }
    
    updateStatus(status) {
        this.model.status = status;
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
        this.getLockTransaction();
        this.getTextViewTitle();
    }
    getTextViewTitle(){
           
        this._transactionType.getTransactionType(15).subscribe(result =>{
                   this.viewTitle = result.name;
                   let newTitle = `${this.l("CreateNewItemReceipt")} (${this.viewTitle})`;
                   this.titleService.setTitle(newTitle + this.corarlApp);
        });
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
    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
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
        if (form.valid && this.classId && this.locationId && requireReference
            && this.model.clearanceAccountId && this.model.productionProcessId
            && this.itemList.length > 0 && this.errorList.length == 0 && this.errorValidationList.length == 0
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
            return x.documentTypeNumber == 2;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.transferListInput = new GetListProductionInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.model = new CreateItemReceiptProductionInput();
        this.model.total = 0;
        this.model.reference = "";
        this.model.status = 2;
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
        this.locationId = this.appSession.tenant.locationId;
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
        this.viewProductionOrderModal.show(id);
    };

    locationChange(id) {
        this.locationItemFilter = [];
        this.locationItemFilter.push(id);
        this.locationIds = [id];        
        //if (this.model.receiveFrom == 6) {
        //    this.getTransferOrderHeaderList();
        //}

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
        
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 6;
                        this.itemList = [];
                        this.clearSelected();
                        this.disableItem = true;
                        this.getTransferOrderHeaderList();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.model.receiveFrom = 6;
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
        this.transferListInput.status = [2];//get transfer which is public
        this.transferListInput.deliveryStatus = [1, 2];//get transfer order which is pending and shiped status
        this.transferListInput.toLocations = this.locationItemFilter;
        this.transferListInput.locations = this.locationIds;
        this._transferOrderService.find(this.transferListInput)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.transferList = x.items;
                this.totalItems = x.totalCount;
            });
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
        this.chartOfAccount.addAccount(this.chartOfAccountObj);

        this.isStandard = params.item.useStandard;
        if (this.showBatchNo) this.onDateChanged(this.date);
    }
    
    addItemFromProductionOrder(id: string): void {
        this.loadingOrder = true;
        this.hide = true;
        this._transferOrderService.getListProductionOrderForItemReceipt(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(y => {
                this.disableLocation = true;
                this.locationId = y.toLocationId;
                this.model.productionOrderId = y.id;
                this.locationIds = [this.locationId];
                this.model.productionProcessId = y.productionProcessId;
                this.model.clearanceAccountId = y.productionAccountId;

                this.chartOfAccountObj = {
                    accountCode: y.productionAccount.accountCode,
                    accountName: y.productionAccount.accountName,
                    id: y.productionAccount.id,
                    item: y.productionAccount
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);


                y.finishItems.map(x => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: null,
                        itemId: x.itemId,
                        item: x.item,
                        toLotId: x.toLotId,
                        toLotDetail: x.toLotDetail,
                        qtyOnHand: x.item.qtyOnHand,
                        description: x.description,
                        qty: x.unit,
                        unitCost: x.unitCost,
                        discountRate: 0,
                        total: x.unit * x.unitCost,
                        inventoryAccountId: x.item.inventoryAccountId,
                        inventoryAccount: x.item.inventoryAccount,
                        transferItemId: x.id,
                        transferNo: y.productionNo,
                        itemBatchNos: x.itemBatchNos,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration
                    });
                    this.itemList.push(obj);
                });
                this.calculateTotalItem();
                this.disabled = true;
                this.disableItem = true;
                this.isStandard = y.productionProcess && y.productionProcess.useStandard;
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
        this.model.productionOrderId = null;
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
            toLotDetail: params.toLotDetail,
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
            input.date = moment(this.toUTCDate(this.date));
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
        this.editModal.show(obj, this.disableItem, params.orderNumber ? true : false, this.locationId);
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
            let obj = CreateOrUpdateItemReceiptItemProductionInput.fromJS({
                id: null,
                itemId: x.itemId,
                lotId: x.toLotId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                finishItemId: x.transferItemId,
                inventoryAccountId: x.inventoryAccountId,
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
        if ( form.valid && this.classId && this.locationId && requireReference
            && this.model.clearanceAccountId && this.model.productionProcessId
            && this.itemList.length > 0 && this.errorList.length == 0 && this.errorValidationList.length == 0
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
