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
    ItemReceiptCustomerCreditServiceProxy, CreateItemReceiptCustomerCreditInput, CustomerCreditDetailOutput,
    CAddress as Address, CreateOrUpdateItemReceiptCustomerCreditItemInput, CustomerCreditServiceProxy, ItemIdsListInput, ItemServiceProxy, CustomerSummaryDetailOutput, GetListItemIssueInput, ItemIssueServiceProxy, ItemIssueSummaryOutput, ChartAccountSummaryOutput, ItemSummaryDetailOutput, CustomerCreditDetailInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, BatchNoDetailOutput, BatchNoItemOutput,
    JournalTransactionTypeAppserviceServiceProxy
} from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ViewCustomerCreditPopupComponent } from '@app/main/item-receipt-customer-credits/view-customer-credit-popup/view-customer-credit-popup.component';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { ViewItemIssueSaleComponent } from '@app/main/customer-credits/view-item-issue-sale/view-item-issue-sale.component';
import { ItemReceiptCustomerCreditEditItemComponent } from '@app/main/item-receipt-customer-credits/edit-popup/edit-popup.component';
import { SwitchViewItemReceiptComponent } from '@app/main/item-receipt-customer-credits/switch-view-item-receipt-customer-credit/switch-view-item-receipt.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateComponent extends AppComponentBase implements OnInit {
    canIssueSale: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canIssueSale) || 
                            this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canItemIssueSale);
    canCustomerCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canCustomerCredit) || 
                            this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canCustomerCredit);

    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    @ViewChild('paginator') paginator: Paginator;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('viewcustomerCreditModal') viewCustomerCreditModal: ViewCustomerCreditPopupComponent;
    @ViewChild('viewItemIssueSaleModal') viewItemIssueSaleModal: ViewItemIssueSaleComponent;
    @ViewChild('itemReceiptCustomerCreditEditItem') editModal: ItemReceiptCustomerCreditEditItemComponent;
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    @ViewChild('switchViewItemReceiptComponent') switchViewItemReceiptComponent: SwitchViewItemReceiptComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    hide: boolean = false;
    saving: boolean = false;
    errorList = [];
    isDisabled: boolean = false;
    date: Date;
    totalItemReceipt: number = 0;
    totalCustomerCredit: number = 0;
    isAutoSequence: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    itemList: CreateOrUpdateItemReceiptCustomerCreditItemInput[];
    itemIssueListItem: ItemIssueSummaryOutput[];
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
    receiveFrom: string;
    vendors: Array<string>;
    model: CreateItemReceiptCustomerCreditInput;
    loadingOrder: boolean = false;
    customerCreditHeaderList: any = [];
    errorValidationList: any[];
    customers: any[] = [];
    loadingItemlist: boolean;
    disabledCustomer: boolean = false;
    requireReference: boolean;
    locationIds: any;
    filter: string;
    totalItems: number = 0;
    skipCount: number;
    itemReceiptInput: GetListItemIssueInput;
    
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    viewTitle :string;
    constructor(injector: Injector,
        private _itemReceiptService: ItemReceiptCustomerCreditServiceProxy,
        private _customerCreditService: CustomerCreditServiceProxy,
        private _itemService: ItemServiceProxy,
        private _itemIssueService: ItemIssueServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private titleService: Title,
        private _transactionType : JournalTransactionTypeAppserviceServiceProxy
    ) {
        super(injector);
       // this.titleService.setTitle(this.l("CreateNewItemReceiptCustomerCredit") + this.corarlApp);
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
        this.getLockTransaction();
        this.getTextViewTitle();
      
    }

    getTextViewTitle(){
           
        this._transactionType.getTransactionType(2).subscribe(result =>{
                   this.viewTitle = result.name;
                   let newTitle = `${this.l("CreateNewItemReceipt")} (${this.viewTitle})`;
                   this.titleService.setTitle(newTitle + this.corarlApp);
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

    locationChange(params) {
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
        }, 10);
        this.locationIds = [params];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.lotId = null;
            itemInput.itemIds.push(x.itemId);
        });
    
        this._itemService.checkItemExist(itemInput).subscribe(x => {
            let existItem = [];
            x.forEach(x => {
                var index = this.itemList.findIndex(t => t.itemId === x.id && t.customerCreditItemId == null);
                if (index >= 0) {
                    existItem.push(this.itemList[index]);
                }
            });
            this.itemList = existItem;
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
        this.model.status = status;
    }

    initVariable() {
        this.customers = [];
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 3;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;          
        }
        this.itemReceiptInput = new GetListItemIssueInput();
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new CreateItemReceiptCustomerCreditInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        if (this.appSession.tenant.itemRecieptCustomerCreditId) {
           // this.model.clearanceAccountId = this.appSession.tenant.itemRecieptCustomerCreditId;
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.itemRecieptCustomerCredit ? this.appSession.tenant.itemRecieptCustomerCredit.accountCode : '',
                accountName: this.appSession.tenant.itemRecieptCustomerCredit ? this.appSession.tenant.itemRecieptCustomerCredit.accountName : '',
                id: this.appSession.tenant.itemRecieptCustomerCreditId,
                item: this.appSession.tenant.itemRecieptCustomerCredit
            };
        }
        this.model.total = 0;
        this.model.reference = "";
        this.model.status = 2;
        this.model.receiveFrom = 3;
        this.receiveFrom = this.l("ItemIssue_SaleOrder");
        this.status = this.l("Publish");
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<CreateOrUpdateItemReceiptCustomerCreditItemInput>();
        this.itemIssueListItem = Array<ItemIssueSummaryOutput>();
        this.date = new Date();
        this.classId = String(this.appSession.tenant.classId);
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = (this.appSession.tenant.defaultUserLocationId);
        } else {
            this.locationId = this.appSession.tenant.locationId ? (this.appSession.tenant.locationId) : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];
        this.getListReceiptItem();
        //this.disabledItem = false;
    }
    
   
 
    clearSelected() {
        this.disabled = false;
        this.isDisabled = false;
        this.hide = false;
        this.disableItem = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.disabledCustomer = false;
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
        this.hide = true;
        this._customerCreditService.getCustomerCreditItems(id)
            .pipe(finalize(() => this.loadingItemlist = false))
            .subscribe(x => {
                this.model.customerId = x.customerId;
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
                        lotId: y.lotId,
                        lotDetail: y.lotDetail,
                        itemIssueSaleItemId: null,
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

        this.switchViewItemReceiptComponent.show(receiveFrom, selected, "", "", false, this.locationId, this.model.customerId);
    }

    //addItem(params) {
    //    if (!params || params.length == 0) {
    //        return;
    //    }

    //    if (this.model.receiveFrom == 1) {
    //        //let accId, acc;
    //        //if (params.itemType.name == "Service") {
    //        //    accId = params.saleAccountId;
    //        //    acc = params.saleAccount;
    //        //} else {
    //        //    accId = params.saleAccountId;
    //        //    acc = params.saleAccount;
    //        //}
    //        for (var i of params) {
    //            let obj = CustomerCreditDetailInput.fromJS({
    //                id: null,
    //                itemId: i.id,
    //                item: i,
    //                description: "",
    //                taxId: i.saleTaxId,
    //                tax: i.saleTax,
    //                qty: this.qty,
    //                unitCost: i.salePrice ? i.salePrice : 0,
    //                multiCurrencyUnitCost: 0,
    //                discountRate: 0,
    //                total: i.salePrice,
    //                accountId: i.saleAccountId,
    //                account: i.saleAccount,
    //                salePrice: null
    //            });
    //            this.itemList.push(obj);
    //        }
    //        this.disabledItem = false;
    //        this.calculateTotalItem();
    //        this.calculateMultiCurrencyTotalItem();
    //        this.itemId = null;
    //        this.itemObj = null;
    //    }

    //    else if (this.model.receiveFrom == 10) {
    //        var id = params[0].id;
    //        this.isDisabled = true;
    //        this.addItemFromItemIssueVendorCredit(id);
    //    }
    //    else if (this.model.receiveFrom == 11) {
    //        var id = params[0].itemIssueSaleId;
    //        this.addItemFromReceipt(id, params);
    //    }

    //}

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
            this.model.itemIssueSaleId = null;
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

    updateItem(params: CreateOrUpdateItemReceiptCustomerCreditItemInput, index) {

          this.itemList.map(y => {
            let itemobj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS(
                {
                    id: params.id,
                    customerCreditItemId: y.customerCreditItemId,                  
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
              this.itemList[index] = itemobj;
        });        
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
        this.isDisabled = false;
        this.itemList = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
        this.disabledCustomer = false;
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

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.date = moment(this.toUTCDate(this.date));
       // this.model.receiveFrom = 1;
        this.model.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
                id: null,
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
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qty
                }),
                orderId: x.orderId,
                deliveryId:x.deliveryId,
                useBatchNo: x.useBatchNo,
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

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        this.checkListError();
        let requireReference = true;
       
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if ( form.valid && this.classId && this.locationId && this.model.customerId
            && requireReference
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
            "",
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }


    viewItemReceipt(id: string) {
        this.viewItemIssueSaleModal.show(id,"");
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
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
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
                      //  this.getItemReceiptList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 11;
            this.receiveFrom = this.l("ItemIssue_SaleOrder");  
           // this.getItemReceiptList();
            this.itemIssueListItem = [];
            this.clearSelected();

        }
        //this.itemCombo.isFilterItemType = true;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
    }

    //addItemFromReceipt(id: string) {
    //    this.loadingOrder = true;
    //    this._itemIssueService.getItemIssueItemForCustomerCredit(id,"")
    //        .pipe(finalize(() => this.loadingOrder = false))
    //        .subscribe(x => {
    //            this.model.itemIssueSaleId = x.id;
    //           // this.date = new Date(x.date.toString());              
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
    //                    orginalQtyFromSale: y.qty,
    //                    unitCost: y.unitCost,
    //                    discountRate: y.discountRate / 100,
    //                    total: y.total,
    //                    inventoryAccountId: y.inventoryAccountId,
    //                    clearanceAccountId: y.purchaseAccountId,
    //                    item: y.item,
    //                    multiCurrencyTotal: y.total,
    //                    multiCurrencyUnitCost: y.unitCost,
    //                    itemIssueSaleItemId: y.id,
    //                    customerCreditItemId: null,
    //                });

    //                this.itemList.push(obj);
    //            });
    //            this.calculateTotalItem();
    //            this.disabledCustomer = false;              
    //            this.model.itemIssueSaleId = x.id,
    //            this.model.customerId = x.customerId;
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

    addItemFromIssueSale(id: string, params: Array<CustomerCreditDetailInput>) {
        this.loadingOrder = true;
        this._itemIssueService.getItemIssueItemForCustomerCredit(id, "")
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.itemIssueSaleId = x.id;
                // this.date = new Date(x.date.toString());
                //  this.dueDate = new Date(x.date.toString());
                this.model.reference = x.reference;
                //clear variable
                this.itemObj = null;
                this.hide = true;
                this.itemList = [];

                let values: any[] = [];

                for (var i of params) {
                    let exist = x.itemIssueItems.find(s => s.id == i.id && (!s.itemBatchNos || s.itemBatchNos.length == 0 || s.itemBatchNos[0].batchNoId == i['batchNoId']));

                    if (exist != null) {
                        let obj = CreateOrUpdateItemReceiptCustomerCreditItemInput.fromJS({
                            id: null,
                            itemId: exist.itemId,
                            lotId: exist.toLotId,
                            description: exist.description,
                            taxId: exist.item.purchaseTaxId,
                            qty: i.qty,
                            orginalQtyFromSale: exist.qty,
                            orginalQtyFromDeliverySchedule: exist.qty,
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
                        });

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
                this.model.itemIssueSaleId = x.id,
                this.model.customerId = x.customerId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.reference = x.reference;               
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);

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
            this.totalCustomerCredit = x.totalCount;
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
                      //  this.getItemIssueVendorCreditListItem();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 14;
            this.receiveFrom = this.l("CustomerCredit");
          //  this.getItemIssueVendorCreditListItem();
            this.customerCreditHeaderList = [];
            this.clearSelected();

        }
        //this.itemCombo.isFilterItemType = true;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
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
