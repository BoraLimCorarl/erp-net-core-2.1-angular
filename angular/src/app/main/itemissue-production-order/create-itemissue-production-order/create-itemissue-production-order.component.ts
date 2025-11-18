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
    CAddress as Address, ItemServiceProxy, ItemSummaryDetailOutput,
    ItemIssueProductionServiceProxy, ProductionServiceProxy, GetListProductionInput, CreateItemIssueProductInput, ProductionGetListOutput, CreateOrUpdateRawMaterialItemsInput, ItemIssueItemDetailOutput, ItemIdsListInput, GetListLockOutput, GetListFindLockInput, LockServiceProxy,
    JournalTransactionTypeAppserviceServiceProxy
} from '@shared/service-proxies/service-proxies';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { EditItemissueProductionOrderPopupComponent } from '@app/main/itemissue-production-order/edit-itemissue-production-order-popup/edit-itemissue-production-order-popup.component';
import { ProductionOrderPopupComponent } from '@app/main/itemissue-production-order/production-order-popup/production-order-popup.component';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { BrowseItemForIssueComponent } from '@app/main/item-issues/browse-item-for-issue/browse-item-for-issue.component';
@Component({
    selector: 'app-create-itemissue-production-order',
    templateUrl: './create-itemissue-production-order.component.html',
    styleUrls: ['./create-itemissue-production-order.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateItemissueProductionOrderComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount);
    canProductionOrder: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canproductionOrder) ||
                                  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canProductionOrderItemIssue);
    @ViewChild('paginator') paginator: Paginator;
    productionListInput: GetListProductionInput;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    loadingItemInfo = false;
    @ViewChild('itemIssueProductionEditItem') editModal: EditItemissueProductionOrderPopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('viewProductionOrderModal') viewProductionOrderModal: ProductionOrderPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    disableLocation: boolean;
    hide: boolean = false;
    saving: boolean = false;
    locationIds: any;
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
    model: CreateItemIssueProductInput;
    errorBalanceQtyList: CheckBalanceQty[] = [];
    loadingOrder: boolean = false;
    errorValidationList: any[] = [];
    isAutoSequence: boolean = false;

    productionList: Array<ProductionGetListOutput> = [];
    requireReference: boolean;
    totalItems: number;
    useautoBacthNo = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    viewTitle : string;
    constructor(injector: Injector,
        private _itemReceiptService: ItemIssueProductionServiceProxy,
        private titleService: Title,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _productionOrderService: ProductionServiceProxy,
        private _transactionType : JournalTransactionTypeAppserviceServiceProxy
    ) {
        super(injector);     
    }


    ngOnInit() {
        this.useautoBacthNo = this.appSession.tenant.useBatchNo;
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6,10];
        this.getLockTransaction();
        this.getTextViewTitle();
    }
    getTextViewTitle(){
           
        this._transactionType.getTransactionType(16).subscribe(result =>{
                   this.viewTitle = result.name;
                   let newTitle = `${this.l("CreateNewItemIssue")} (${this.viewTitle})`;
                   this.titleService.setTitle(newTitle + this.corarlApp);
        });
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
        this.checkListError();
        if ( form.valid && this.classId && this.locationId
            && this.model.clearanceAccountId
            && requireReference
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
    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 10;
        }); 
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.productionListInput = new GetListProductionInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.model = new CreateItemIssueProductInput();
        this.model.total = 0;
        this.model.status = 2;
        this.model.reference = "";
        this.status = this.l("Publish");
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<ItemListDetailCustomDto>();
        this.date = new Date();
        this.classId = this.appSession.tenant.classId ? String(this.appSession.tenant.classId) : undefined;


        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }

        this.locationIds = this.locationId ? [this.locationId] : [];
        this.model.receiveFrom = 1;
        if (this.appSession.tenant.rawProductionAccount) {
            this.model.clearanceAccountId = this.appSession.tenant.rawProductionAccountId;
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.rawProductionAccount ? this.appSession.tenant.rawProductionAccount.accountCode : '',
                accountName: this.appSession.tenant.rawProductionAccount ? this.appSession.tenant.rawProductionAccount.accountName : '',
                id: this.appSession.tenant.rawProductionAccountId,
                item: this.appSession.tenant.rawProductionAccount
            }
        }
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

    viewOrder(id: string) {
        this.viewProductionOrderModal.show(id);
    };

    locationChange(id, callBack?: Function, params?: any) {
        this.locationItemFilter = [id];
        //if (this.model.receiveFrom == 8) {
        //    this.getProductionOrderHeaderList();
        //}
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
        }, 10);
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

    getProductionOrderHeaderList(event?: LazyLoadEvent) {
        this.loadingOrder = true;

        this.productionListInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.productionListInput.skipCount = this.productionListInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

        this.productionListInput.isForItemIssue = true;
        this.productionListInput.status = [2];//get transfer which is public
        this.productionListInput.deliveryStatus = [1];//get transfer order which is pending receive status
        this.productionListInput.fromLocations = this.locationItemFilter;
        this.productionListInput.locations = this.locationIds;
        this._productionOrderService.find(this.productionListInput)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.productionList = x.items;
                this.totalItems = x.totalCount;
            });
    }

    getProductionOrder(): void {
        if (this.model.receiveFrom == 8) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 8;
                        this.itemList = [];
                        this.clearSelected();
                        this.disableItem = true;
                        this.getProductionOrderHeaderList();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.model.receiveFrom = 8;
            this.clearSelected();
            this.disableItem = true;
            this.getProductionOrderHeaderList();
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
            unitCost: 0,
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

    clearSelected() {
        this.disabled = false;
        this.hide = false;
        this.disableItem = false;
        this.disableLocation = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.productionId = null;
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

    addItemFromProductionOrder(id: string): void {
        this.loadingItemInfo = true;
        this.hide = true;
        this._productionOrderService.getListProductionOrderForItemIssue(id)
            .pipe(finalize(() => this.loadingItemInfo = false))
            .subscribe(y => {
                this.disableLocation = true;
                this.locationId = y.fromLocationId;
                this.locationIds = [this.locationId];
                this.model.productionId = y.id;
                this.model.productionProcessId = y.productionProcessId;
                this.model.clearanceAccountId = y.productionAccountId;

                this.chartOfAccountObj = {
                    accountCode: y.productionAccount.accountCode,
                    accountName: y.productionAccount.accountName,
                    id: y.productionAccount.id,
                    item: y.productionAccount
                };
                if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);

                y.rawMaterialItems.map(x => {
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

                        rawMaterialId: x.id,
                        productionOrderNo: y.productionNo,
                        transferItemId: x.id,
                        transferNo: y.productionNo,
                        fromLotId: x.fromLotId,
                        fromLotDetail: x.fromLotDetail,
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
    //editItem(params: any, index: number) {
    //    let obj = Object.assign({}, params);
    //    this.editModal.show(obj, this.disableItem, params.orderNumber ? true : false);
    //    this.index = index;
        
    //}


    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        let item = ItemIssueItemDetailOutput.fromJS(
            {
                id: params.id,
                saleOrderNumber: params.saleOrderNumber,
                saleOrderItemId: params.saleOrderItemId,
                saleOrderItem: params.saleOrderItem,
                saleOrderId: params.saleOrderId,
                itemId: params.itemId,
                item: params.item,
                description: params.description,
                qty: params.qty,
                unitCost: params.unitCost,
                averageCost: params.averageCost,
                discountRate: params.discountRate,
                total: params.total,
                inventoryAccountId: params.inventoryAccountId,
                inventoryAccount: params.inventoryAccount,
                invoiceItemId: params.invoiceItemId,
                invoiceItem: params.invoiceItem,
                purchaseAccountId: params.purchaseAccountId,
                purchaseAccount: params.purchaseAccount,
                toLotId: params.toLotId,
                toLotDetail: params.toLotDetail,
                fromLotId: params.fromLotId,
                fromLotDetail: params.fromLotDetail,
                useBatchNo: params.useBatchNo,
                itemBatchNos: params.itemBatchNos,
                trackSerial: params.trackSerial,
                trackExpiration: params.trackExpiration
            }
        );
        this.editModal.show(item, this.disableItem, params.orderNumber ? true : false, Number(this.locationId));
        this.index = index;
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
    updateItem(params: any, ind) {
        this.itemList[this.index] = params;
        this.calculateTotalItem();
    }
    deleteAllItem() {
        this.itemList = [];
        this.clearSelected();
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

    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.date = moment(this.toUTCDate(this.date));

        this.model.items = this.itemList.map(x => {
            let obj = CreateOrUpdateRawMaterialItemsInput.fromJS({
                id: null,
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
                    qtyOnHand: x.qtyOnHand,
                    inventoryAccountId: x.item.inventoryAccountId
                }),
                rawMaterialId: x.transferItemId,
                productionOrderNo: x.transferNo,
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
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    onDateChangedDate(date) {
        this.itemCombo.filterItem("", date);
       // this.checkItemBalance(date);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
     
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }

        this.checkListError();
        if (form.valid && this.classId && this.locationId
            && this.model.clearanceAccountId
            && requireReference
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
            if (i.inventoryAccountId == null || !i.qty ) {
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
                if (this.locationId != result.locationId) {
                    this.locationId = result.locationId;
                    this.locationChange(this.locationId, this.mapItems, result.items);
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
