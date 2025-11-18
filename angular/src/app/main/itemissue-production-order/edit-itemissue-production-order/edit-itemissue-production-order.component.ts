import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    CAddress as Address,   
    ItemServiceProxy, ItemSummaryDetailOutput,
    GetListProductionInput, UpdateItemIssueProductInput,
    ItemIssueProductDetailOutput, ProductionServiceProxy,
    ItemIssueProductionServiceProxy, UpdateItemIssueProductInputStatus,
    UpdateItemIssueProductInputReceiveFrom, ProductionGetListOutput,
    CreateOrUpdateRawMaterialItemsInput,

    ItemIdsListInput,
    GetListFindLockInput,
    GetListLockOutput,
    LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemComboComponent } from 'app/main/shared/item-combo.component';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { EditItemissueProductionOrderPopupComponent } from '@app/main/itemissue-production-order/edit-itemissue-production-order-popup/edit-itemissue-production-order-popup.component';
import { ProductionOrderPopupComponent } from '@app/main/itemissue-production-order/production-order-popup/production-order-popup.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { BrowseItemForIssueComponent } from '@app/main/item-issues/browse-item-for-issue/browse-item-for-issue.component';
@Component({
  selector: 'app-edit-itemissue-production-order',
  templateUrl: './edit-itemissue-production-order.component.html',
  styleUrls: ['./edit-itemissue-production-order.component.css'],
  animations: [appModuleAnimation()]
})
export class EditItemissueProductionOrderComponent extends AppComponentBase implements OnInit {
    
    canProductionOrder: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canproductionOrder) || 
                                  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canProductionOrderItemIssue);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount);
    @ViewChild('paginator') paginator: Paginator;
    productionListInput: GetListProductionInput;
    errorValidationList: any[];
    loadingItemInfo: boolean;

    @ViewChild('itemCombo') itemCombo: ItemComboComponent;  
    @ViewChild('itemIssueProductionEditItem') editModal: EditItemissueProductionOrderPopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('viewProductionOrderModal') viewProductionOrderModal: ProductionOrderPopupComponent;
  
    updateItemIssueIds: string;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    errorList = [];
    disabled: boolean = false;
    disabledItem: boolean = false;
    date: Date = new Date();
    itemList: ItemListDetailCustomDto[];
    locationId: number;
    locationIds: any;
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
    model: ItemIssueProductDetailOutput;
    modelEdit: UpdateItemIssueProductInput;
    errorBalanceQtyList: CheckBalanceQty[] = [];
    loadingOrder: boolean = false;
    productionList: Array<ProductionGetListOutput> = [];
    chartOfAccountObj: ChartAccountCombo;
    locationItemFilter: Array<number> = [];
    disableLocation: boolean;
    isAutoSequence: boolean = false;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    disableDisplayCombo: boolean;
    requireReference: boolean;
    totalItems: number;
    
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    useautoBacthNo = false;
    constructor(injector: Injector, private _itemIssueService: ItemIssueProductionServiceProxy,
        private _itemService: ItemServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _productionOrderService: ProductionServiceProxy
    ) {
        super(injector);
        this.updateItemIssueIds = this._route.snapshot.params['id'];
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
        this.productionListInput = new GetListProductionInput();
        this.modelEdit = new UpdateItemIssueProductInput();
        this.model = new ItemIssueProductDetailOutput();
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

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
    }

    onDateChangedDate(date) {
        this.itemCombo.filterItem("", date);
       // this.checkItemBalance(date);
    }

    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._itemIssueService.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                this.locationIds = x.locationId ? [x.locationId] : [];
                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                if (x.receiveFrom == 8) {
                    this.disabled = true;
                    this.hide = true;
                    this.disabledItem = true;
                    this.getProductionOrderHeaderList();
                    this.locationItemFilter = [x.locationId];
                    this.disableLocation = true;
                }
                this.date = this.toLocalDate(x.date);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
                this.itemList = x.itemIssueItemProductions.map(i => {
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: i.id,
                        itemId: i.itemId,
                        item: i.item,
                        description: i.description,
                        qty: i.qty,
                        originalQty: i.qty,
                        unitCost: i.unitCost,
                        discountRate: i.discountRate * 100,
                        total: i.total,
                        inventoryAccountId: i.inventoryAccountId,
                        inventoryAccount: i.inventoryAccount,
                        qtyOnHand: i.item.qtyOnHand,
                        transferNo: i.productionNo,
                        transferItemId: i.rawMaterialId,
                        fromLotId: i.fromLotId,
                        fromLotDetail: i.fromLotDetial,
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
                this.locationId = x.locationId;
                this.classId = String(x.classId);
                this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
                this.modelEdit.receiveFrom = x.receiveFrom == 8 ? UpdateItemIssueProductInputReceiveFrom._8 : UpdateItemIssueProductInputReceiveFrom._1;
                this.modelEdit.status = x.statusCode == 2 ? UpdateItemIssueProductInputStatus._2 : UpdateItemIssueProductInputStatus._1;
                let newTitle = `${this.l("Update")} ${this.l("ItemIssue")} (${x.transactionTypeName})`;
                this.titleService.setTitle(newTitle + this.corarlApp);
            });
    }

    updateStatus(status) {
        this.modelEdit.status = status;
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

    locationChange(id, callBack?: Function, params?: any) {
        this.locationItemFilter = [id];

        //if (this.modelEdit.receiveFrom == 8) {
        //    this.getProductionOrderHeaderList();
        //}
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
        }, 10);
        this.locationIds = [id];

        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.isFilterAverageCost = true;
        itemInput.locations = this.locationIds;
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

    getProductionOrder(): void {
        if (this.modelEdit.receiveFrom == 8) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.modelEdit.receiveFrom = 8;
                        this.itemList = [];
                        this.clearSelected();
                        this.disabledItem = true;
                        this.getProductionOrderHeaderList();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.modelEdit.receiveFrom = 8;
            this.clearSelected();
            this.disabledItem = true;
            this.getProductionOrderHeaderList();
        }

    }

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
                this.totalItems = x.totalCount;
                this.productionList = x.items;
            });
    }

    addItemFromProductionOrder(id: string): void {
        this.loadingItemInfo = true;
        this.hide = true;
        this._productionOrderService.getListProductionOrderForItemIssue(id)
            .pipe(finalize(() => this.loadingItemInfo = false))
            .subscribe(y => {
                this.disableLocation = true;
                this.model.productionOrderId = y.id;
                this.locationId = y.fromLocationId;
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
                this.disabledItem = true;
            });
    }

    viewOrder(id: string) {
        this.viewProductionOrderModal.show(id);
    };

    clearSelected() {
        this.disabled = false;
        this.hide = false;
        this.disabledItem = false;
        this.model.productionOrderId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.disableLocation = false;
    }
    deleteAllItem() {
        this.itemList = [];
        this.clearSelected();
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
                        this.modelEdit.receiveFrom = 1;
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.modelEdit.receiveFrom = 1;
            this.clearSelected();
        }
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
            invoiceItemId: null,
            fromLotId: params.lotId,
            useItemBatchNo: params.useItemBatchNo,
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
        this.editModal.show(obj, this.disabledItem, params.orderNumber ? true : false, this.locationId);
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
        this.modelEdit.productionId = this.model.productionOrderId;
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.total = this.model.total;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.date = moment(this.toUTCDate(this.date));
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.issueNo = this.model.receiveNo;
        this.modelEdit.productionProcessId = this.model.productionProcessId;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.clearanceAccountId = this.model.clearanceAccountId;
        this.modelEdit.items = this.itemList.map(x => {
            let obj = CreateOrUpdateRawMaterialItemsInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                fromLotId: x.fromLotId,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                rawMaterialId: x.transferItemId,
                productionOrderNo: x.transferNo,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qtyOnHand,
                    inventoryAccountId: x.item.inventoryAccountId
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

        if (form.valid && this.classId && this.locationId && this.errorList.length == 0
            && this.itemList.length > 0 && this.errorBalanceQtyList.length == 0 && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false ){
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
                    exceptIds: [this.model.id]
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
