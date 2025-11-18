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
    ItemIssueServiceProxy, CreateItemIssueInput, ItemGetListOutput, CAddress as Address, CreateOrUpdateItemIssueItemInput, SaleOrderItemSummaryOut,
    SaleOrderServiceProxy, GetSaleOrderListInput, SaleOrderHeaderOutput, InvoiceSummaryOutput, ItemSummaryOutput, ChartAccountSummaryOutput,
    InvoiceSaleServiceProxy, GetListInvoiceOutput, GetListInvoiceInput, ItemIssueItemDetailOutput, CreateOrUpdateSaleOrderItemInput,
    ItemServiceProxy, ItemSummaryDetailOutput, CustomerSummaryDetailOutput, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, InvoiceItemSummaryOutput, CustomerServiceProxy, CheckExistCustomerInput, GetItemListInputFindFilterType,
    JournalTransactionTypeAppserviceServiceProxy,
    DeliveryScheduleServiceProxy,
    DeliveryScheduleHeaderOutput,
    DeliveryItemSummaryOut
} from '@shared/service-proxies/service-proxies';

import { ViewInvoicePopupComponent } from '../view-invoice-popup/view-invoice-popup.component';
import { EditItemissuePopupComponent } from '../edit-itemissue-popup/edit-itemissue-popup.component';
import { ViewSaleOrderPopupComponent } from 'app/main/invoice/view-sale-order-popup/view-sale-order-popup.component';
import { ItemComboComponent } from 'app/main/shared/item-combo.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { EditItemBatchNoComponent } from '../edit-item-batch-no/edit-item-batch-no.component';
import { BrowseItemForIssueComponent } from '../browse-item-for-issue/browse-item-for-issue.component';
import { ViewDeliverySchedulePopupComponent } from '@app/main/invoice/view-delivery-schedule-popup/view-delivery-schedule-popup.component';
@Component({
    selector: 'app-create-itemissue',
    templateUrl: './create-itemissue.component.html',
    styleUrls: ['./create-itemissue.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateItemissueComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount);
    canInvoice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canInvoice) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canInvoice);
    canSaleOrder: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSaleOrder) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSO);

    canDelivery: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canDelivery) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canDelivery);

    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('paginatorInvoice') paginatorInvoice: Paginator;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canViewAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    editConvertInvoice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.editConvertInvoice) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.editConvertInvoice);
    showConvertInvoice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.showConvertInvoice) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.showConvertInvoice);

    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('itemIssueEditItem') editModal: EditItemissuePopupComponent;
    @ViewChild('viewOrderItem') viewOrderModal: ViewSaleOrderPopupComponent;
    @ViewChild('viewDeliverySheduleItem') viewDeliverySheduleItemModel: ViewDeliverySchedulePopupComponent;
    @ViewChild('viewInvoiceItem') viewInvoiceModal: ViewInvoicePopupComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    hide: boolean = false;
    disabledCustomer: boolean;
    saving: boolean = false;
    loadingItemInfo = false;
    date: Date = new Date();
    customerObj: CustomerSummaryDetailOutput;
    chartOfAccountObj: ChartAccountCombo;
    itemList: ItemListDetailCustomDto[];
    locationId: number;
    locationIds: any;
    disableItem: boolean = false;
    classId: string;
    itemObj: any;
    oldMulitiCurrencyId: number;
    lotObj: any;
    itemId: string;
    status: string;
    index: number;
    disabled: boolean = false;
    disabledSaleType :boolean = false;
    circular: boolean = false;
    qty: number = 1;
    customers: Array<string>;
    model: CreateItemIssueInput;
    invoiceListItem: InvoiceSummaryOutput[];
    deliveryscheduleListItem: DeliveryScheduleHeaderOutput[];
    invoiceInput: GetListInvoiceInput;
    deliveryInput: GetListInvoiceInput;
    saleOrderInput: GetSaleOrderListInput;
    saleOrderHeaderList: SaleOrderHeaderOutput[];
    saleOrderByCustomer: SaleOrderHeaderOutput[] = [];
    loadingOrder: boolean = false;
    disabledLocation: boolean;
    isAutoSequence: boolean = false;
    requireReference: boolean;
    totalItemSaleOrder: number;
    totalItemInvoice: number;
    deliveryScheduleHeaderList: DeliveryScheduleHeaderOutput[];
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    useautoBacthNo = false;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    viewTitle :string;
    constructor(injector: Injector,
        private _itemIssueService: ItemIssueServiceProxy,
        private _itemService: ItemServiceProxy,
        private _saleOrderService: SaleOrderServiceProxy,
        private _invoiceService: InvoiceSaleServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _customerService: CustomerServiceProxy,
        private _transactionType :JournalTransactionTypeAppserviceServiceProxy,
        private _deliveryScheduleService: DeliveryScheduleServiceProxy
    ) {
        super(injector);
       
    }

    updateStatus(status) {
        this.model.status = status;
    }

    ngOnInit() {
        this.useautoBacthNo = this.appSession.tenant.useBatchNo;
        this.customerObj = new CustomerSummaryDetailOutput();
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6, 10];
        this.getLockTransaction();
        this.getTextViewTitle();
    }

    getTextViewTitle(){
           
        this._transactionType.getTransactionType(7).subscribe(result =>{
                   this.viewTitle = result.name;
                   let newTitle = `${this.l("CreateNewItemIssue")} (${this.viewTitle})`;
                   this.titleService.setTitle(newTitle + this.corarlApp);
        });
    }


    confirmPassword(form: NgForm, bool: boolean, event?: number) {
        this.isConfirm = true;
        this.isValidate = true;
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.model.customerId && this.itemList.length > 0 && requireReference) {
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


    lotSelectedChange(params) {

        this.lotObj = params;
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 10;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.saleOrderInput = new GetSaleOrderListInput();
        this.invoiceInput = new GetListInvoiceInput();
        this.deliveryInput = new GetListInvoiceInput();
        this.invoiceListItem = Array<InvoiceSummaryOutput>();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.saleOrderHeaderList = Array<SaleOrderHeaderOutput>();
        this.deliveryScheduleHeaderList = Array<DeliveryScheduleHeaderOutput>();
        this.model = new CreateItemIssueInput();
        this.deliveryscheduleListItem = new Array<DeliveryScheduleHeaderOutput>();
        this.model.total = 0;
        this.model.status = 2;
        this.model.convertToInvoice = this.editConvertInvoice;
        this.model.reference = "";
        this.status = this.l("Publish");
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<ItemListDetailCustomDto>();
        this.customers = [];
        if (this.appSession.tenant.classId) {
            this.classId = String(this.appSession.tenant.classId);
        }

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];

    }

    locationChange(id, callBack?: Function, params?: any) {
        var input = new CheckExistCustomerInput();
        input.customerId = this.model.customerId;
        input.locationId = this.model.locationId;
        this._customerService.checkExist(input).subscribe(result => {
            if (!result) {
                this.model.customerId = undefined;
                if (this.model.receiveFrom == 2) this.refreshSaleOrder();
                if(this.model.receiveFrom == 16) this.refreshDelivery();
            }
        });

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
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
            this.customerCombo.filterCustomer("");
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

    transactionsaleSelectedTypeChange(id) {
        this.model.transactionTypeId = id;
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

    getTotalBalancePurcahseItem() {
        if (this.model.receiveFrom == 2) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 2;
                        this.itemList = [];
                        this.getSaleList();
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 2;
            this.itemList = [];
            this.clearSelected();
            this.getSaleList();
        }
    }

    getSaleList(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.saleOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.saleOrderInput.skipCount = this.saleOrderInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

        this._saleOrderService.getSaleOrders(
            undefined,
            [],
            this.locationIds,
            null,
            this.saleOrderInput.filter,
            this.saleOrderInput.sorting,
            this.saleOrderInput.maxResultCount,
            this.saleOrderInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.saleOrderHeaderList = x.items;
                this.refreshSaleOrder();
                this.totalItemSaleOrder = x.totalCount;
            });
    }

    getInvoiceItem() {
        if (this.model.receiveFrom == 4) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 4;
                        this.itemList = [];
                        this.clearSelected();
                        this.getInvoiceList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 4;
            this.itemList = [];
            this.clearSelected();
            this.getInvoiceList();
        }
    }

    getDeliveryItem() {
        if (this.model.receiveFrom == 16) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 16;
                        this.itemList = [];
                        this.clearSelected();
                        this.getDeliveryList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 16;
            this.itemList = [];
            this.clearSelected();
            this.getDeliveryList();
        }
    }

//vd
    getDeliveryList(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.disableItem = true;
        this.deliveryInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorInvoice, event);
        this.deliveryInput.skipCount = this.deliveryInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorInvoice, event);

        this._deliveryScheduleService.getDeliveryShcedules(
            this.customers,
            this.locationIds,
            this.deliveryInput.filter,
            this.deliveryInput.sorting,
            this.deliveryInput.maxResultCount,
            this.deliveryInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.deliveryscheduleListItem = x.items;
            this.deliveryScheduleHeaderList = x.items;
            this.refreshDelivery();
            this.totalItemInvoice = x.totalCount;
        });
    }

    getInvoiceList(event?: LazyLoadEvent) {
        this.loadingOrder = true;
        this.disableItem = true;
        this.invoiceInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorInvoice, event);
        this.invoiceInput.skipCount = this.invoiceInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorInvoice, event);

        this._invoiceService.getInvoices(
            this.customers,
            this.locationIds,
            this.invoiceInput.filter,
            this.invoiceInput.sorting,
            this.invoiceInput.maxResultCount,
            this.invoiceInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.invoiceListItem = x.items;
            this.totalItemInvoice = x.totalCount;
        });
    }

    clearItem() {
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.itemList = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.itemList = [];
            this.clearSelected();
        }
    }

    clearSelected() {
        this.oldMulitiCurrencyId = null;
        this.disabledLocation = false;
        this.disabled = false;
        this.disabledSaleType = false;
        this.hide = false;
        this.disableItem = false;
        this.customers = [];
        this.model.customerId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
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
            this.model.billingAddress = new Address();
            this.model.shippingAddress = new Address();
            this.model.customerId = undefined;
        }

        if (this.model.receiveFrom == 2) this.refreshSaleOrder();
        if(this.model.receiveFrom == 16) this.refreshDelivery();

        //if (this.model.receiveFrom == 2) {
        //    this.getSaleList();
        //}
        //else if (this.model.receiveFrom == 4) {
        //    this.getInvoiceList();
        //}
    }

    refreshSaleOrder() {
        this.saleOrderByCustomer = this.saleOrderHeaderList ? this.saleOrderHeaderList.filter(f => !this.model.customerId || this.model.customerId == f.customerId) : [];
    }

    addItem(params: ItemGetListOutput) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            saleOrderNumber: "",
            saleOrderItemId: null,
            itemId: params.id,
            item: params,
            fromLotId: params.lotId,
            fromLotDetal: params.lotName,
            qtyOnHand: params.qtyOnHand,
            description: "",
            taxId: params.saleTaxId,
            tax: params.saleTax,
            qty: this.qty ? this.qty : 1,
            unitCost: 0,
            discountRate: 0,
            total: 0,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            purchaseAccountId: params.purchaseAccountId,
            purchaseAccount: params.purchaseAccount,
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
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, this.disableItem, params.saleOrderNumber ? true : false, this.locationId);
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
            this.disabledSaleType = false;
            this.hide = false;
            this.disableItem = false;
        }
    }

    deleteAllItem() {
        this.oldMulitiCurrencyId = null;
        this.itemList = [];
        this.disabled = false;
        this.disabledSaleType = false;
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

    addItemFromSaleOrder(id: string) {
        this.loadingOrder = true;
        this._saleOrderService.getItemSaleOrders(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                x.saleOrderItems.map(y => {
                    let POObj = SaleOrderItemSummaryOut.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        qty: y.qty,
                        total: y.total,
                        unitCost: y.unitCost,
                        averageCost: y.item.averageCost,
                        discountRate: y.discountRate,
                        //totalReceiptQty: y.totalReceiptQty,
                        //totalBillQty: y.totalBillQty,
                        //totalReceiptBillQty: y.totalReceiptBillQty
                    });

                    let obj = ItemListDetailCustomDto.fromJS({
                        id: y.id,//id temp to check existing in item list
                        saleOrderNumber: x.orderNumber,
                        saleOrderItemId: y.id,
                        saleOrderId: x.id,
                        saleOrderItem: POObj,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        qtyOnHand: y.item.qtyOnHand,
                        averageCost: y.item.averageCost,
                        qty: y.remain,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        purchaseAccountId: y.item.purchaseAccountId,
                        purchaseAccount: y.item.purchaseAccount,
                        invoiceItemId: null,
                        remain: y.remain,
                        useBatchNo: y.useBatchNo,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });

                    if (this.oldMulitiCurrencyId) {
                        if (this.oldMulitiCurrencyId != x.multiCurrencyId) {
                            this.message.error(
                                this.l('CanNotSaleOrderDifferentCurrency')
                            ); return;
                        }
                        else {
                            this.itemList.push(obj);
                        }
                    }
                    else {
                        this.itemList.push(obj);
                        this.oldMulitiCurrencyId = x.multiCurrencyId;
                    }


                });
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];
                this.disabled = true;
                this.disabledSaleType = true;
                this.model.customerId = x.customerId;
                this.customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId
                });
                this.customerCombo.addItem(this.customerObj);
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.model.transactionTypeId = x.saleTransactionTypeId;
                this.calculateTotalItem();
                this.refreshSaleOrder();
            }
            );
    }


    addItemFromDelivery(id: string) {
        this.loadingOrder = true;
        this.model.total = 0;
        this._deliveryScheduleService.getItemDeliverySchedules(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                x.items.map(y => {
                    let POObj = DeliveryItemSummaryOut.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        qty: y.qty,
                        saleOrderItemId : y.saleOrderItemId,
                        description : y.description,
                        remain : y.remain,                          
                    });

                    let obj = ItemListDetailCustomDto.fromJS({
                        id: y.id,
                        saleOrderNumber: y.saleOrderNumber,
                        saleOrderReference: y.saleOrderReference,
                        deliveryNo: x.deliveryNo,
                        saleOrderItemId: null,
                        saleOrderId: null,
                        saleOrderItem: null,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,                      
                        qtyOnHand: y.item.qtyOnHand,                   
                        qty: y.remain,      
                        unitCost: 0,
                        discountRate: 0,            
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        purchaseAccountId: y.item.purchaseAccountId,
                        purchaseAccount: y.item.purchaseAccount,
                        invoiceItemId: null,
                        remain: y.remain,   
                        deliveryScheduleItemId : y.id,
                        deliveryScheduleId : x.id,                     
                        total: 0,
                        useBatchNo: y.item.useBatchNo,
                        trackSerial: y.item.trackSerial,
                        trackExpiration: y.item.trackExpiration
                    });
                    this.itemList.push(obj);               

                });
                this.date = this.toLocalDate(x.finalDeliveryDate);
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];          
                this.model.customerId = x.customerId;
                this.disabled = true;
                this.disabledSaleType = false;
                this.customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId
                });
                this.customers = [x.customerId];
                this.customerCombo.addItem(this.customerObj);  
                this.calculateTotalItem();          
                this.refreshDelivery();
            }
            );
    }

    refreshDelivery() {
        this.deliveryscheduleListItem = this.deliveryScheduleHeaderList ? this.deliveryScheduleHeaderList.filter(f => !this.model.customerId || this.model.customerId == f.customerId) : [];
    }

    checkNumber(params): number {
        if (!params.saleOrderItem) return;
        if (params.saleOrderItem.totalInvoiceQty == 0) {
            let v = (params.saleOrderItem.qty - (params.saleOrderItem.totalIssueInvoiceQty + params.saleOrderItem.totalIssueQty)) - params.saleOrderItem.totalInvoiceQty;
            return v;
        } else {
            let v = params.saleOrderItem.qty - (params.saleOrderItem.totalIssueInvoiceQty + params.saleOrderItem.totalIssueQty);
            return v;
        }
    }
    viewOrder(id: string) {
        this.viewOrderModal.showFromItemIssue(id, moment(this.date));
    };

    viewInvoice(id: string) {
        this.viewInvoiceModal.show(id, moment(this.date), this.canSeePrice);
    };

    viewDelivery(id :string){
        this.viewDeliverySheduleItemModel.showFromInvoice(id);
    }

    addItemFromInvoice(id: string) {
        this.loadingOrder = true;

        this._invoiceService.getInvoiceItems(id, moment(this.date), this.locationId)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                //clear variable
                this.itemObj = null;
                this.model.invoiceId = x.id;
                this.model.transactionTypeId = x.transactionSaleTypeId;
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.classId = String(x.classId);
                //this.model.transactionTypeId =  x.
                console.log(x.locationId);
                this.disabledLocation = true;
                x.invoiceItems.map(y => {
                    let POObj = CreateOrUpdateSaleOrderItemInput.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        qty: y.qty,
                        total: y.total,
                        unitCost: y.unitCost,
                        averageCost: y.item.averageCost > 0 ? y.item.averageCost : y.unitCost,
                        discountRate: y.discountRate * 100
                    });
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: y.id,
                        fromLotDetail: y.lotDetail,
                        fromLotId: y.lotId,
                        orderItemId: y.orderItemId,
                        saleOrderItem: POObj,
                        saleOrderItemId: y.orderItemId,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        qty: y.qty,
                        saleOrderId: y.saleOrderId,
                        qtyOnHand: y.item.qtyOnHand,
                        averageCost: y.item.averageCost,
                        unitCost: y.item.averageCost,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        purchaseAccountId: y.item.purchaseAccountId,
                        purchaseAccount: y.item.purchaseAccount,
                        invoiceItemId: y.id,
                        remain: y.qty,
                        useBatchNo: y.useBatchNo,
                        trackExpiration: y.trackExpiration,
                        trackSerial: y.trackSerial
                    });

                    this.itemList.push(obj);
                });
                this.disabled = true;
                this.disabledSaleType = true;
                this.hide = true;
                this.model.reference = x.reference;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.model.customerId = x.customerId;
                this.customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId
                });
                this.customerCombo.addItem(this.customerObj);
                this.calculateTotalItem();
            }
            );
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.date = moment(this.toUTCDate(this.date));
        this.model.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemIssueItemInput.fromJS({
                id: null,
                lotId: x.fromLotId,
                saleOrderItemId: x.saleOrderItemId,
                invoiceItemId: x.invoiceItemId,
                saleOrderId: x.saleOrderId,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                purchaseAccountId: x.purchaseAccountId,
                item: ItemSummaryDetailOutput.fromJS({
                    id: x.itemId,
                    itemName: x.item.itemName,
                    itemCode: x.item.itemCode,
                    qtyOnHand: x.qtyOnHand
                }),
                itemBatchNos: x.itemBatchNos,
                deliveryScheduleItemId : x.deliveryScheduleItemId,
                deliveryScheduleId :x.deliveryScheduleId,
            });
            return obj;
        });
        this._itemIssueService.create(this.model)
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

    // Functionality for check display has-error class in list of item
    displayHasError(params: ItemListDetailCustomDto, bool: boolean): boolean {
        let b1 = params.saleOrderNumber ? params.qty > params.remain && bool : false;
        let b2 = params.qty > params.qtyOnHand ? true && bool : false;
        if (b1 || b2) {
            return true;
        }
        else {
            return false;
        }
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;

        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId
            && this.locationId
            && this.model.customerId
            && this.itemList.length > 0
            && requireReference
        ) {
            this.confirm(this.model);
            if (this.isValidate == false) {
                this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    reset(form: NgForm) {
        //form.reset();
        this.isSubmitted = false;
        this.clearSelected();
        this.itemCombo.filterItem("", this.date);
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
        let modalRef = this.modalService.show(
            BrowseItemForIssueComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',

                initialState: {
                    isHasAccountId: true,
                    locationId: this.locationId,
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

export class GetItemBalanceQtyInput {
    date: moment.Moment;
    items: Array<string>;
    locations: Array<number>;
}
