import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import * as moment from 'moment';
import { NgForm } from '@angular/forms';
import {
    ItemReceiptCustomerCreditServiceProxy, ItemReceiptCustomerCreditDetailOutput, EntityDtoOfGuid, UpdateItemReceiptCustomerCreditInput,
    CAddress as Address, CreateOrUpdateItemReceiptCustomerCreditItemInput, CustomerCreditServiceProxy, UpdateItemReceiptCustomerCreditInputStatus, CustomerSummaryDetailOutput, ItemReceiptItemDetailOutput, ItemServiceProxy, ItemIdsListInput, GetListItemIssueInput, ItemIssueServiceProxy, ItemIssueSummaryOutput, ChartAccountSummaryOutput, CustomerCreditDetailInput, UpdateItemReceiptCustomerCreditInputReceiveFrom, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { ItemReceiptEditItemComponent } from '@app/main/item-receipt/edit-popup/edit-popup.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';
import { ActivatedRoute } from '@angular/router';
import { ViewCustomerCreditPopupComponent } from '@app/main/item-receipt-customer-credits/view-customer-credit-popup/view-customer-credit-popup.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { ViewItemIssueSaleComponent } from '@app/main/customer-credits/view-item-issue-sale/view-item-issue-sale.component';
import { ItemReceiptCustomerCreditEditItemComponent } from '@app/main/item-receipt-customer-credits/edit-popup/edit-popup.component';
import { SwitchViewItemReceiptComponent } from '@app/main/item-receipt-customer-credits/switch-view-item-receipt-customer-credit/switch-view-item-receipt.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { dirtyParentQueries } from '../../../../../node_modules/@angular/core/src/view/query';
@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {
    
    canIssueSale: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canIssueSale) || 
                            this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canItemIssueSale);
    canCustomerCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canCustomerCredit) || 
                            this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canCustomerCredit);


    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    @ViewChild('location') locationCombo: LocationComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    locationData: LocationCustomDto[] = [];
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('viewcustomerCreditModal') viewCustomerCreditModal: ViewCustomerCreditPopupComponent;
    
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    @ViewChild('viewItemIssueSaleModal') viewItemIssueSaleModal: ViewItemIssueSaleComponent;
    @ViewChild('itemReceiptCustomerCreditEditItem') editModal: ItemReceiptCustomerCreditEditItemComponent;
    @ViewChild('switchViewItemReceiptComponent') switchViewItemReceiptComponent: SwitchViewItemReceiptComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    receiveFrom: string;
    isDisabled: boolean = false;
    itemIssueListItem: ItemIssueSummaryOutput[];
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    hide: boolean = false;
    saving: boolean = false;
    errorList = [];
    isAutoSequence: boolean = false;
    date: Date;
    lockDate: Date;
    chartOfAccountObj: ChartAccountCombo;
    itemList: CreateOrUpdateItemReceiptCustomerCreditItemInput[];
    itemListOriginalList: CreateOrUpdateItemReceiptCustomerCreditItemInput[];
    locationId: number;
    disableItem: boolean = false;
    classId: string;
    itemObj: any;
    itemId: string;
    status: string;
    index: number;    
    disabled: boolean = false;
    circular: boolean = false;
    qty: number = 1;
    modelUpdate: UpdateItemReceiptCustomerCreditInput;
    model: ItemReceiptCustomerCreditDetailOutput;
    loadingOrder: boolean = false;
    customerCreditHeaderList: any = [];
    errorValidationList: any[];
    customers: any[] = [];
    loadingItemlist: boolean;
    disabledCustomer: boolean = false;
    loading: boolean;
    locationIds: any;
    entity: EntityDtoOfGuid;
    requireReference: boolean;
    disableDisplayCombo: boolean;
    filter: string;
    skipCount: number;   
    totalItemReceipt: number = 0;
    itemReceiptInput: GetListItemIssueInput;
    
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;

    constructor(injector: Injector,
        private _itemReceiptService: ItemReceiptCustomerCreditServiceProxy,
        private _customerCreditService: CustomerCreditServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _itemIssueService: ItemIssueServiceProxy,

        private titleService: Title, private _route: ActivatedRoute
    ) {
        super(injector);
       
    }

    ngOnInit() {
        this.initVariable();       
        this.getDetail();

        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
        this.getLockTransaction();
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelUpdate.isConfirm = this.isConfirm;
        this.modelUpdate.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.model.customerId && requireReference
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
    
    locationChange(params) {
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
        }, 10);
        this.locationIds = [params];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.model.items.map(x => {
            x.lotId = null;
            itemInput.itemIds.push(x.itemId);
        });
      
        this._itemService.checkItemExist(itemInput).subscribe(x => {
            let existItem = [];
            x.forEach(x => {
                var index = this.model.items.findIndex(t => t.itemId === x.id && t.customerCreditItemId == null);
                if (index >= 0) {
                    existItem.push(this.itemList[index]);
                }
            });
            this.model.items = existItem;
        });
        this.disabledCustomer = false;

        //if (this.model.receiveFrom == 14) {           
            
        //    this.getItemIssueVendorCreditListItem();
        //}
        //if (this.model.receiveFrom == 11) {           
            
        //    this.getItemReceiptList();

        //}
    }
    updateStatus(status) {
        this.modelUpdate.status = status;
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 3;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;

        }
        this.itemReceiptInput = new GetListItemIssueInput();
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new ItemReceiptCustomerCreditDetailOutput();
        this.entity = new EntityDtoOfGuid();
        this.modelUpdate = new UpdateItemReceiptCustomerCreditInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.status = this.l("Publish");
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.date = new Date();
        this.disabledCustomer = true;
        this.itemList = Array<CreateOrUpdateItemReceiptCustomerCreditItemInput>();
        this.itemIssueListItem = Array<ItemIssueSummaryOutput>();
    }

    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._itemReceiptService.getDetail(this.entity.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                this.locationIds = x.locationId ? [x.locationId] : [];
                this.model.items = x.items.map(i => {
                    i.discountRate = i.discountRate * 100;
                    return i;
                });
                this.date = this.toLocalDate(x.date);
                this.lockDate = this.toLocalDate(x.date);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
                
                let customerObj = CustomerSummaryDetailOutput.fromJS({
                    id: x.customerId,
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    accountId: x.customer.accountId
                });
                setTimeout(() => {
                    this.customerCombo.addItem(customerObj);
                }, 10);

               
                this.itemList = x.items.map(x => {
                    let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
                        id: x.id,
                        itemId: x.itemId,
                        item: x.item,
                        description: x.description,
                        taxId: x.item.purchaseTaxId,
                        tax: x.item.purchaseTax,
                        qty: x.qty,
                        unitCost: x.unitCost,
                        discountRate: x.discountRate * 100,
                        total: x.total,
                        inventoryAccountId: x.inventoryAccountId,
                        inventoryAccount: x.inventoryAccount,
                        clearanceAccountId: x.clearanceAccountId,
                        clearanceAccount: x.clearanceAccount,
                        lotId: x.lotId,
                        lotDetail: x.lotDetail,
                        itemIssueSaleItemId: x.itemIssueSaleItemId,
                        customerCreditItemId: x.customerCreditItemId,
                        orderId: x.orderId,
                        orderNo: x.orderNo,
                        orderRef: x.orderRef,
                        deliveryId: x.deliveryId,
                        deliveryNo: x.deliveryNo,
                        deliveryRef: x.deliveryRef,
                        useBatchNo: x.useBatchNo,
                        itemBatchNos: x.itemBatchNos,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration
                    });
                    return obj;
                });
                this.itemListOriginalList = Object.assign([], this.itemList);
                if (x.receiveFrom == 14) {
                    this.disabledCustomer = true;
                    this.receiveFrom = this.l("CustomerCredit");
                    this.hide = true;
                    this.disableItem = true;
                    this.isDisabled = true;
                    // this.getItemIssueVendorCreditListItem();
                }
                else if (x.receiveFrom == 11) {
                    this.disabledCustomer = true;
                    this.receiveFrom = this.l("ItemIssue_SaleOrder");
                    this.hide = true;
                    this.disableItem = true;
                    // this.getItemReceiptList();

                } else if (this.model.receiveFrom == 1) {
                    this.receiveFrom = this.l("None");
                }

                this.classId = String(x.classId);
                this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
                this.modelUpdate.status = x.statusCode == 2 ? UpdateItemReceiptCustomerCreditInputStatus._2 : UpdateItemReceiptCustomerCreditInputStatus._1;
                this.locationId = x.locationId;

                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                let newTitle = `${this.l("Update")} ${this.l("ItemReceipt")} (${x.transactionTypeName})`;
                this.titleService.setTitle(newTitle + this.corarlApp);
        });
    }
   
    clearSelected() {
        this.isDisabled = false;
        this.disabled = false;
        this.hide = false;
        this.disableItem = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.disabledCustomer = false;
      //  this.customers = [];
       // this.model.customerId = null;
    }
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    getCustomerObjChange(params) {
        this.customers = [];
        if (params && params.obj) {
            this.model.customerId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
            this.customers.push(this.model.customerId);
        } else {
            this.model.customerId = undefined;
            this.model.shippingAddress = new Address();
            this.model.billingAddress = new Address();
        }
        //if (this.model.receiveFrom == 14) {
           
        //    this.getItemIssueVendorCreditListItem();
        //}
        //if (this.model.receiveFrom == 11) {
            
        //    this.getItemReceiptList();

        //}
    }
   
    viewCredit(id: string) {
        this.viewCustomerCreditModal.show(id, this.canSeePrice);
    }

    addItemFromCustomerCredit(id: string) {
        this.loadingItemlist = true;
        this._customerCreditService.getCustomerCreditItems(id)
            .pipe(finalize(() => this.loadingItemlist = false))
            .subscribe(x => {
                this.model.customerId = x.customerId;
                this.model.customerCreditId = x.id;
                this.disabledCustomer = true;
                x.itemDetail.map(y => {
                    let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
                        id: null,
                        customerCreditItemId: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        qty: y.qty,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        clearanceAccountId: y.item.purchaseAccountId,
                        clearanceAccount: y.item.purchaseAccount,
                        lotId : y.lotId,
                        lotDetail: y.lotDetail,
                        orderId: y.orderId,
                        orderNo: y.orderNo,
                        orderRef: y.orderRef,
                        deliveryId: y.deliveryId,
                        deliveryNo: y.deliveryNo,
                        deliveryRef: y.deliveryRef,
                        useBatchNo: y.useBatchNo,
                        itemBatchNos: y.itemBatchNos,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });
                    this.itemList.push(obj);
                });
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.calculateTotalItem();
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                let cusObj = new CustomerSummaryDetailOutput({
                    account: null,
                    accountId: x.customer.accountId,
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customerId,
                    isWalkIn: false,
                    customerTypeId: undefined,
                });
                this.customerCombo.addItem(cusObj);
            });
    }

    switchViewReceipt(receiveFrom: number) {
        let selected: any[] = [];
        this.itemList.map(m => {
            if (m.itemBatchNos && m.itemBatchNos.length) {
                m.itemBatchNos.map(b => selected.push({ id: m.itemIssueSaleItemId, batchNoId: b.batchNoId }));
            }
            else {
                selected.push({ id: m.itemIssueSaleItemId, batchNoId: undefined });
            }
        });

        this.switchViewItemReceiptComponent.show(receiveFrom, selected, this.model.id, this.itemList.length > 0 ? this.model.itemIssueNo : "", false, this.locationId, this.model.customerId);
    }


    addItem(params) {
        if (!params || params.length == 0) {
            return;
        }
        if (this.model.receiveFrom == 1) {
            for (var i of params) {
                let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
                    id: null,
                    itemId: i.id,
                    item: i,
                    lotId: i.lotId,
                    lotDetail: i.lotDetail,
                    description: "",
                    tax: i.purchaseTax,
                    qty: this.qty ? this.qty : 1,
                    unitCost: i.purchaseCost ? i.purchaseCost : 0,
                    discountRate: 0,
                    total: i.purchaseCost,
                    inventoryAccountId: i.inventoryAccountId,
                    inventoryAccount: i.inventoryAccount,
                    clearanceAccountId: i.purchaseAccountId,
                    clearanceAccount: i.purchaseAccount,
                    itemIssueSaleItemId: null,
                    customerCreditItemId: null,
                    useBatchNo: i.useBatchNo,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration
                });
                this.itemList.push(obj);
            }
            this.model.itemIssueId = null;
            this.model.customerCreditId = null;
            this.calculateTotalItem();
            this.itemId = null;
            this.itemObj = null;
            this.qty = 1;
        } else if (this.model.receiveFrom == 14) {
            var id = params[0].id;
            this.isDisabled = true;
            this.addItemFromCustomerCredit(id);

        } else if (this.model.receiveFrom == 11) {
            var id = params[0].itemIssueSaleId;
            this.addItemFromIssueSale(id, params);
        }

    }


    //addItem(params) {
    //    if (!params) return;
    //    let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
    //        id: null,
    //        itemId: params.id,
    //        item: params,
    //        lotId: params.lotId,
    //        lotDetail: params.lotDetail,
    //        description: "",
    //        tax: params.purchaseTax,
    //        qty: this.qty ? this.qty : 1,
    //        unitCost: params.purchaseCost ? params.purchaseCost : 0,
    //        discountRate: 0,
    //        total: params.purchaseCost,
    //        inventoryAccountId: params.inventoryAccountId,
    //        inventoryAccount: params.inventoryAccount,
    //        clearanceAccountId: params.purchaseAccountId,
    //        clearanceAccount: params.purchaseAccount,
    //        itemIssueSaleItemId: null,
    //        customerCreditItemId: null,
    //    });
    //    this.model.itemIssueId = null;
    //    this.model.customerCreditId = null;
    //    this.itemList.push(obj);
    //    this.calculateTotalItem();
    //    this.itemId = null;
    //    this.itemObj = null;
    //    this.qty = 1;
    //}

 
    editItem(params: CreateOrUpdateItemReceiptCustomerCreditItemInput, index: number) {
        let obj = Object.assign({}, params);
        let item = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS(
            {
                id: params.id,
                itemId: params.itemId,
                item: params.item,
                description: params.description,
                qty: params.qty,
                unitCost: params.unitCost,
                discountRate: params.discountRate,
                total: params.total,
                inventoryAccountId: params.inventoryAccountId,
                inventoryAccount: params.inventoryAccount,
                clearanceAccountId: params.clearanceAccountId,
                clearanceAccount: params.clearanceAccount,
                lotDetail: params.lotDetail,
                lotId: params.lotId,
                useBatchNo: params.useBatchNo,
                itemBatchNos: params.itemBatchNos,
                trackSerial: params.trackSerial,
                trackExpiration: params.trackExpiration
            }
        );
        this.editModal.show(item, this.canSeePrice, this.canEditAccount, this.disableItem, true, Number(this.locationId), this.model.receiveFrom == 14 ? true : false);
        this.index = index;
    }

    updateItem(params: CustomerCreditDetailInput, index) {

        this.itemList.map(y => {
            let itemobj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS(
                {
                    id: params.id,
                    customerCreditItemId: params.itemReceiptCustomerCreditItemId,
                    itemId: params.itemId,
                    item: params.item,
                    description: params.description,
                    qty: params.qty,
                    unitCost: params.unitCost,
                    discountRate: params.discountRate,
                    total: params.total,
                    inventoryAccountId: params.accountId,
                    inventoryAccount: params.account,
                    clearanceAccountId: params.clearanceAccountId,                  
                    lotDetail: params.lotDetail,
                    lotId: params.lotId,
                    useBatchNo: params.useBatchNo,
                    itemBatchNos: params.itemBatchNos,
                    trackSerial: params.trackSerial,
                    trackExpiration: params.trackExpiration
                }

            );
            this.itemList[index] = itemobj;
        });
        this.calculateTotalItem();
    }

    deleteItem(index: number) {
        this.model.items.splice(index, 1);
        this.itemList.splice(index, 1);
        this.calculateTotalItem();
        if (this.model.items.length == 0) {
            this.disabled = false;
            this.hide = false;
            this.disableItem = false;
        }
    }

    deleteAllItem() {
        this.itemList = [];
        this.isDisabled = false;
        this.model.items = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
        this.disabledCustomer = false;
    }

    private calculateTotalItem() {
        this.model.total = 0;
        for (let i of this.model.items) {
            let subTotal = this.round(i.qty * i.unitCost, this.roundingDigit || 2);
            let total = this.round((subTotal * i.discountRate) / 100, this.roundingDigit || 2);
            i.total = this.round(subTotal - total, this.roundingDigit || 2);
            this.model.total += i.total;
        }
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelUpdate.id = this.model.id;
        this.modelUpdate.billingAddress = this.model.billingAddress;
        this.modelUpdate.classId = Number(this.classId);
       // this.modelUpdate.clearanceAccountId = this.model.clearanceAccountId;
        this.modelUpdate.customerCreditId = this.model.customerCreditId;
        this.modelUpdate.customerId = this.model.customerId;
        this.modelUpdate.date = moment(this.toUTCDate(this.date));
        this.modelUpdate.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelUpdate.locationId = Number(this.locationId);
        this.modelUpdate.memo = this.model.memo;
        this.modelUpdate.receiptNo = this.model.receiveNo;
        this.modelUpdate.reference = this.model.reference;
        this.modelUpdate.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelUpdate.shippingAddress = this.model.shippingAddress;
        this.modelUpdate.total = this.model.total;
        this.modelUpdate.currencyId = this.appSession.tenant.currencyId;
        this.modelUpdate.itemIssueSaleId = this.model.itemIssueId;       
        this.modelUpdate.receiveFrom = this.model.receiveFrom == 1 ? UpdateItemReceiptCustomerCreditInputReceiveFrom._1 : (this.model.receiveFrom == 14 ? UpdateItemReceiptCustomerCreditInputReceiveFrom._14 : UpdateItemReceiptCustomerCreditInputReceiveFrom._11);
        this.modelUpdate.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                lotId: x.lotId,
                description: x.description,
                qty: x.qty,
                orginalQtyFromSale: x.orginalQtyFromSale,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                clearanceAccountId: x.clearanceAccountId,
                customerCreditItemId: x.customerCreditItemId,
                itemIssueSaleItemId: x.itemIssueSaleItemId,
                orderId: x.orderId,
                deliveryId:x.deliveryId,
                useBatchNo: x.useBatchNo,
                itemBatchNos: x.itemBatchNos
            });
            return obj;
        });
        this._itemReceiptService.update(this.modelUpdate)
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
        if (form.valid && this.classId && this.locationId && requireReference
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
        for (let i of this.model.items) {
            if (i.total == null || i.inventoryAccountId == null || !i.qty || i.discountRate == null) {
                this.errorValidationList.push(i.item ? i.item.itemName : i.inventoryAccount.accountName);
            }
        }
    }

    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.clearSelected();
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    viewItemReceipt(id: string) {
        this.viewItemIssueSaleModal.show(id, this.model.id);
    };

    clearItem() {
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.receiveFrom = this.l("None");
                        this.itemList = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.receiveFrom = this.l("None");
            this.itemList = [];
            this.clearSelected();
        }
        this.itemCombo.isFilterItemType = false;
        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getItemReceiptList(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);

        this._itemIssueService.getItemIssueForCutomerCredit(
            this.customers,
            this.locationIds,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount,
            this.model.id
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }
    
    getListReceiptItem() {
        if (this.model.receiveFrom == 11) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 11;
                        this.receiveFrom = this.l("ItemIssue_SaleOrder");
                        this.clearSelected();
                        this.itemList = [];
                        //this.getItemReceiptList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 11;
            this.receiveFrom = this.l("ItemIssue_SaleOrder");
          //  this.getItemReceiptList();
            this.itemIssueListItem = [];
            this.clearSelected();

        }
       // this.itemCombo.isFilterItemType = true;
       // this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
    }


    addItemFromIssueSale(id: string, params: Array<CustomerCreditDetailInput>) {
        this.loadingOrder = true;
        this._itemIssueService.getItemIssueItemForCustomerCredit(id, this.model.id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
               
                if (this.model.itemIssueId != x.id) {
                    this.model.reference = x.reference;
                    this.model.itemIssueNo = x.issueNo;
                }
                this.model.itemIssueId = x.id;
             
                //clear variable
                this.itemObj = null;
                this.hide = true;
                this.itemList = [];
                let values: any[] = [];
                for (var i of params) {
                    let exist = x.itemIssueItems.find(s => s.id == i.id && (!s.itemBatchNos || s.itemBatchNos.length == 0 || s.itemBatchNos[0].batchNoId == i['batchNoId']));
                    if (exist != null) {
                        let existingOriginalItem = this.itemListOriginalList.find(s => s.itemIssueSaleItemId == i.id);
                        let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
                            id: null,
                            itemId: exist.itemId,
                            lotId: exist.toLotId,
                            description: exist.description,
                            taxId: exist.item.purchaseTaxId,
                            qty: i.qty,
                            orginalQtyFromSale: exist.qty,
                            orginalQtyFromDeliverySchedule:exist.qty,
                            unitCost: exist.unitCost,
                            discountRate: exist.discountRate / 100,
                            total: exist.total,
                            inventoryAccountId: exist.inventoryAccountId,
                            clearanceAccountId: exist.purchaseAccountId,
                            item: exist.item,
                            multiCurrencyTotal: exist.total,
                            multiCurrencyUnitCost: exist.unitCost,
                            itemIssueSaleItemId: exist.id,
                            customerCreditItemId: null,
                            orderId: i.orderId,
                            orderNo: i.orderNo,
                            orderRef: i.orderRef,
                            deliveryId: i.deliveryId,
                            deliveryNo: i.deliveryNo,
                            deliveryRef: i.deliveryRef,
                            useBatchNo: i.useBatchNo,
                            itemBatchNos: i.itemBatchNos,
                            trackSerial: i.trackSerial,
                            trackExpiration: i.trackExpiration
                        })

                        let find = values.find(f => f.itemIssueSaleItemId == i.id);
                        if (find) {
                            find.itemBatchNos.push(i.itemBatchNos[0]);
                            find.qty += i.qty;
                        }
                        else {
                            this.itemList.push(obj);
                            values.push(obj);
                        }
                    }
                }
                this.calculateTotalItem();
                this.disabledCustomer = false;
                this.disableItem = true;
                this.model.itemIssueId = x.id,
                    this.model.customerId = x.customerId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
               // this.model.reference = x.reference;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let cObj = CustomerSummaryDetailOutput.fromJS({
                    accountId: x.customer.accountId,
                    id: x.customerId,
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerCode,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.customer.accountId,
                        accountCode: x.customer.account ? x.customer.account.accountCode : '',
                        accountName: x.customer.account ? x.customer.account.accountName : ''
                    })
                });
                this.customerCombo.addItem(cObj);
            }
            );
    }

    //addItemFromReceipt(id: string) {
    //    this.loadingOrder = true;
    //    this._itemIssueService.getItemIssueItemForCustomerCredit(id, this.model.id)
    //        .pipe(finalize(() => this.loadingOrder = false))
    //        .subscribe(x => {
    //            this.model.customerCreditId = x.id;
    //          //  this.date = new Date(x.date.toString());
    //            this.model.reference = x.reference;
    //            //clear variable
    //            this.itemObj = null;
    //            this.hide = true;
    //            x.itemIssueItems.map(y => {
    //                let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
    //                    id: null,
    //                    itemId: y.itemId,
    //                    lotId: y.toLotId,
    //                    description: y.description,
    //                    taxId: y.item.purchaseTaxId,
    //                    qty: y.qty,
    //                    unitCost: y.unitCost,
    //                    discountRate: y.discountRate / 100,
    //                    total: y.total,
    //                    inventoryAccountId: y.inventoryAccountId,
    //                    clearanceAccountId: y.purchaseAccountId,
    //                    item: y.item,
    //                    multiCurrencyTotal: y.total,
    //                    multiCurrencyUnitCost: y.unitCost,
    //                    itemIssueSaleItemId: y.id,
    //                    orginalQtyFromSale: y.qty,                    
    //                    customerCreditItemId: null,
    //                });

    //                this.itemList.push(obj);
    //            });
    //            this.calculateTotalItem();
    //            this.disabledCustomer = false;
    //            this.model.itemIssueId = x.id,
    //                this.model.customerId = x.customerId;
    //            this.model.customerCreditId = null;
    //            this.model.sameAsShippingAddress = x.sameAsShippingAddress;
    //            this.model.billingAddress = x.billingAddress;
    //            this.model.shippingAddress = x.shippingAddress;
    //            this.classId = String(x.classId);
    //            this.locationId = x.locationId;
    //            this.locationIds = [this.locationId];
    //            this.model.reference = x.reference;
    //            let cObj = CustomerSummaryDetailOutput.fromJS({
    //                accountId: x.customer.accountId,
    //                id: x.customerId,
    //                customerCode: x.customer.customerCode,
    //                customerName: x.customer.customerCode,
    //                chartOfAccount: ChartAccountSummaryOutput.fromJS({
    //                    id: x.customer.accountId,
    //                    accountCode: x.customer.account ? x.customer.account.accountCode : '',
    //                    accountName: x.customer.account ? x.customer.account.accountName : ''
    //                })
    //            });
    //            this.customerCombo.addItem(cObj);
    //        }
    //        );
    //}


     getItemIssueVendorCreditListItem(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);
        this._customerCreditService.getCustomerCreditHeader(
            this.customers,
            this.locationIds,
            null,null,null,null,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.customerCreditHeaderList = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }

    getCustomerCreditHeaderList() {
        if (this.model.receiveFrom == 14) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 14;
                        this.receiveFrom = this.l("CustomerCredit");
                        this.clearSelected();
                        this.itemList = [];
                        //this.getItemIssueVendorCreditListItem();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 14;
            this.receiveFrom = this.l("CustomerCredit");
          //  this.getItemIssueVendorCreditListItem();
            this.customerCreditHeaderList = [];
           // this.clearSelected();

        }
       // this.itemCombo.isFilterItemType = true;
       // this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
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
                    editQty: this.model.receiveFrom != 14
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
