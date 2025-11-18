import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';

import * as moment from 'moment';
import {
    ItemIssueServiceProxy, CAddress as Address, CreateOrUpdateItemIssueItemInput,
    SaleOrderServiceProxy, GetSaleOrderListInput, SaleOrderSummaryOutput, ItemIssueDetailOutput, SaleOrderHeaderOutput,
    InvoiceSaleServiceProxy, InvoiceSummaryOutput, GetListInvoiceInput, UpdateItemIssueInput,
    UpdateItemIssueInputReceiveFrom, UpdateItemIssueInputStatus, ItemServiceProxy, CreateOrUpdateSaleOrderItemInput, ItemSummaryDetailOutput, CustomerSummaryDetailOutput, ItemIdsListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CheckExistCustomerInput, CustomerServiceProxy, GetItemListInputFindFilterType,
    DeliveryScheduleServiceProxy,
    DeliveryScheduleHeaderOutput,
    DeliveryItemSummaryOut
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { ViewInvoicePopupComponent } from '../view-invoice-popup/view-invoice-popup.component';
import { EditItemissuePopupComponent } from '../edit-itemissue-popup/edit-itemissue-popup.component';
import { ViewSaleOrderPopupComponent } from 'app/main/invoice/view-sale-order-popup/view-sale-order-popup.component';
import { ActivatedRoute } from '@angular/router';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemComboComponent } from 'app/main/shared/item-combo.component';
import { GetItemBalanceQtyInput } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { EditItemBatchNoComponent } from '../edit-item-batch-no/edit-item-batch-no.component';
import { callbackify } from 'util';
import { BrowseItemForIssueComponent } from '../browse-item-for-issue/browse-item-for-issue.component';
import { ViewDeliverySchedulePopupComponent } from '@app/main/invoice/view-delivery-schedule-popup/view-delivery-schedule-popup.component';
@Component({
    selector: 'app-edit-itemissue',
    templateUrl: './edit-itemissue.component.html',
    styleUrls: ['./edit-itemissue.component.css'],
    animations: [appModuleAnimation()]
})
export class EditItemissueComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);


    canInvoice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canInvoice) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canInvoice);
    canSaleOrder: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSaleOrder) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSO);


    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('paginatorInvoice') paginatorInvoice: Paginator;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    editConvertInvoice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.editConvertInvoice) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.editConvertInvoice);
    showConvertInvoice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.showConvertInvoice) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.showConvertInvoice);
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canDelivery: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canDelivery) ||
    this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canDelivery);
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    customerObj: CustomerSummaryDetailOutput;
    originalReceiveFrom: number;
    customers: Array<string> = [];
    disabledCustomer: boolean;
    loadingItemInfo: boolean;
    oldMultiCurrencyId: number;
    @ViewChild('itemIssueEditItem') editModal: EditItemissuePopupComponent;
    @ViewChild('viewSaleOrderItem') viewOrderModal: ViewSaleOrderPopupComponent;
    @ViewChild('viewInvoiceItem') viewInvoiceModal: ViewInvoicePopupComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('chartOfAccountCOGS') chartOfAccountCOGS: ChartAccountComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;

    disabled: boolean = false;
    disabledItem: boolean = false;
    lotObj: any;
    date: Date = new Date();
    compareDate = new Date();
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
    tempArray: any[];
    qty: number = 1;
    //customerId: Array<string> = [];
    model: ItemIssueDetailOutput;
    modelEdit: UpdateItemIssueInput;
    invoiceListItem: InvoiceSummaryOutput[] = [];
    invoiceInput: GetListInvoiceInput;
    saleOrderInput: GetSaleOrderListInput;
    saleBalanceItemList: SaleOrderHeaderOutput[] = [];
    saleOrderByCustomer: SaleOrderHeaderOutput[] = [];
    loadingOrder: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    isAutoSequence: boolean = false;
    disableDisplayCombo: boolean;
    requireReference: boolean;
    totalItemInvoice: number;
    totalItemSaleOrder: number;
    useautoBacthNo = false;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    deliveryInput: GetListInvoiceInput;
    deliveryscheduleListItem : Array<DeliveryScheduleHeaderOutput>;
    deliveryScheduleHeaderList:Array<DeliveryScheduleHeaderOutput>;
    @ViewChild('viewDeliverySheduleItem') viewDeliverySheduleItemModel: ViewDeliverySchedulePopupComponent;
    disabledSaleType : boolean = false;
    constructor(injector: Injector, private _itemIssueService: ItemIssueServiceProxy,
        private _saleOrderService: SaleOrderServiceProxy,
        private _invoiceService: InvoiceSaleServiceProxy,
        private _itemService: ItemServiceProxy,
        private _route: ActivatedRoute,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _customerService: CustomerServiceProxy,
        private titleService: Title,
        private _deliveryScheduleService: DeliveryScheduleServiceProxy
    ) {
        super(injector);
        this.updateItemIssueIds = this._route.snapshot.params['id'];
    }

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    lotSelectedChange(params) {
        this.lotObj = params;
    }

    ngOnInit() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 10;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.deliveryscheduleListItem = new Array<DeliveryScheduleHeaderOutput>();
        this.deliveryScheduleHeaderList = Array<DeliveryScheduleHeaderOutput>();
        this.useautoBacthNo = this.appSession.tenant.useBatchNo;
        this.requireReference = checkerAutoNo.requireReference;
        this.saleOrderInput = new GetSaleOrderListInput();
        this.invoiceInput = new GetListInvoiceInput();
        this.deliveryInput = new  GetListInvoiceInput();
        this.modelEdit = new UpdateItemIssueInput();
        this.invoiceListItem = Array<InvoiceSummaryOutput>();
        this.saleBalanceItemList = Array<SaleOrderHeaderOutput>();
        this.model = new ItemIssueDetailOutput();
        this.model.total = 0;
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        //this.customerId = [];
        this.itemList = Array<ItemListDetailCustomDto>();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.getDetail();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6, 10];
        this.getLockTransaction();
    }
    confirmPassword(form: NgForm, bool: boolean, event?: number) {
        this.isConfirm = true;
        this.isValidate = true;
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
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
        if (this.itemListsLock) {
            for (let lock of this.itemListsLock) {
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.date);
                let days = orderDate.diff(lockDate, "days");
                let oldDate = moment(params.date);
                let olddays = oldDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.issueNo
                    );

                if ((days <= 0 || olddays <= 0) && (checks != undefined && checks.length)) {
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



    transactionsaleSelectedTypeChange(id) {
        this.model.transactionTypeSaleId = id;
    }
    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._itemIssueService.getDetail(this.modelEdit.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.oldMultiCurrencyId = x.mulitCurrencyId;
            this.disableDisplayCombo = true;
            this.locationIds = x.locationId ? [x.locationId] : [];
            this.model.itemIssueItems = x.itemIssueItems.map(i => {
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
            this.originalReceiveFrom = x.receiveFrom;
            this.date = this.toLocalDate(x.date);
            this.compareDate = this.toLocalDate(x.date);
            this.model.transactionTypeSaleId = x.transactionTypeSaleId;
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            this.itemList = x.itemIssueItems.map(i => {
                let obj = ItemListDetailCustomDto.fromJS({
                    remain: i.saleOrderItem ? i.saleOrderItem.remain : 0,
                    id: i.id,
                    saleOrderNumber: i.saleOrderNumber,
                    saleOrderItemId: i.saleOrderItemId,
                    deliveryNo: i.deliveryNo,
                    deliveryReference: i.deliveryReference,
                    saleOrderItem: i.saleOrderItem,
                    saleOrderId: i.saleOrderId,
                    itemId: i.itemId,
                    item: i.item,
                    description: i.description,
                    qty: i.qty,
                    qtyOnHand: i.item.qtyOnHand,
                    originalQty: i.qty,
                    unitCost: i.unitCost,
                    discountRate: i.discountRate,
                    total: i.total,
                    inventoryAccountId: i.inventoryAccountId,
                    inventoryAccount: i.inventoryAccount,
                    invoiceItemId: i.invoiceItemId,
                    invoiceItem: i.invoiceItem,
                    purchaseAccount: i.purchaseAccount,
                    purchaseAccountId: i.purchaseAccountId,
                    fromLotId: i.fromLotId,
                    fromLotDetal: i.fromLotDetail,
                    useBatchNo: i.useBatchNo,
                    itemBatchNos: i.itemBatchNos,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration,
                    deliveryScheduleItemId : i.deliveryScheduleItemId,
                    deliveryScheduleId : i.deliveryScheduleId
                });
                return obj;
            });
            this.locationId = x.locationId;

            this.disabled = this.model.receiveFrom == 4 || this.model.receiveFrom == 2 || this.model.receiveFrom == 16;
            this.customers.push(this.model.customerId);

            if (x.receiveFrom == 2) {
                this.disabledItem = true;
                this.disabledSaleType =true; 
                this.getSaleList();
            }
            if (x.receiveFrom == 4) {
                this.getInvoiceList();
                this.disabledItem = true;
                this.disabledSaleType =true; 
                this.hide = true;
            }
            if(x.receiveFrom == 16){
                this.getDeliveryList();
                this.disabledSaleType =false; 
                this.disabledItem = true;              
            }
            this.classId = String(x.classId);
            this.status = x.statusCode == 2 ? this.l("Publish") : this.l("Draft");
            this.modelEdit.status = x.statusCode == 2 ? UpdateItemIssueInputStatus._2 : UpdateItemIssueInputStatus._1;

            //assign map customer combo
            this.customerObj = CustomerSummaryDetailOutput.fromJS({
                accountId: x.customer.accountId,
                id: x.customerId,
                customerCode: x.customer.customerCode,
                customerName: x.customer.customerName,
            });
            setTimeout(() => {
                this.customerCombo.addItem(this.customerObj);
            }, 10);
            let newTitle = `${this.l("Update")} ${this.l("ItemIssue")} (${x.transactionTypeName})`;
            this.titleService.setTitle(newTitle + this.corarlApp);
        });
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
        this.disabledItem = true;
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
                        id: null,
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

    viewDelivery(id :string){
        this.viewDeliverySheduleItemModel.showFromInvoice(id);
    }

    //getAccountId(id: string) {
    //    this.model.clearanceAccountId = id;
    //}
    getTotalBalanceSaleItem() {
        if (this.model.receiveFrom == 2) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 2;
                        this.itemList = [];
                        this.getSaleList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 2;
            this.itemList = [];
            this.getSaleList();
        }
    }

    getSaleList(event?: LazyLoadEvent) {
        this.saleOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.saleOrderInput.skipCount = this.saleOrderInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

        this.loadingOrder = true;
        this._saleOrderService.getSaleOrders(
            undefined,
            [],
            this.locationIds,
            null,
            this.saleOrderInput.filter,
            this.saleOrderInput.sorting,
            this.saleOrderInput.maxResultCount > 0 ? this.saleOrderInput.maxResultCount : this.maxResultCount,
            this.saleOrderInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.saleBalanceItemList = x.items;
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
    clearSelected() {
        this.disabled = false;
        this.hide = false;
        this.oldMultiCurrencyId = null;
        //this.disableItem = false;
        this.customers = [];
        //this.model.customerId = "";
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        if (this.model.receiveFrom != 4) {
            this.disabledItem = false;
        } else {
            this.disabledItem = true;
        }
        // reassign value of original data if receive from is the same from getDetail 
        if (this.originalReceiveFrom == this.model.receiveFrom) {
            this.itemList = this.model.itemIssueItems.map(i => {
                let obj = ItemListDetailCustomDto.fromJS({
                    remain: i.saleOrderItem ? i.saleOrderItem.remain : 0,
                    id: i.id,
                    saleOrderNumber: i.saleOrderNumber,
                    saleOrderItemId: i.saleOrderItemId,
                    saleOrderItem: i.saleOrderItem,
                    saleOrderId: i.saleOrderId,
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
                    invoiceItemId: i.invoiceItemId,
                    invoiceItem: i.invoiceItem,
                    purchaseAccount: i.purchaseAccount,
                    purchaseAccountId: i.purchaseAccountId,
                    useBatchNo: i.useBatchNo,
                    itemBatchNos: i.itemBatchNos,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration
                });
                return obj;
            });
        }
    }
    deleteAllItem() {
        this.oldMultiCurrencyId = null;
        this.itemList = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
    }

    locationChange(id, callBack?: Function, params?: any) {
        var input = new CheckExistCustomerInput();
        input.customerId = this.model.customerId;
        input.locationId = this.model.locationId;
        this._customerService.checkExist(input).subscribe(result => {
            if (!result) {
                this.model.customerId = undefined;
                if (this.model.receiveFrom == 2) this.refreshSaleOrder();
            }
        });

        this.customers = [];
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
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
            this.customerCombo.filterCustomer("");
        }, 10);
        //if (this.model.receiveFrom == 2) {
        //    this.getSaleList();
        //} else if (this.model.receiveFrom == 4) {
        //    this.getInvoiceList();
        //}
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

    getInvoiceList(event?: LazyLoadEvent) {

        this.invoiceInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorInvoice, event);
        this.invoiceInput.skipCount = this.invoiceInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorInvoice, event);

        this.loadingOrder = true;
        this._invoiceService.getInvoices(
            this.customers,
            this.locationIds,
            this.invoiceInput.filter,
            this.invoiceInput.sorting,
            this.invoiceInput.maxResultCount > 0 ? this.invoiceInput.maxResultCount : this.maxResultCount,
            this.invoiceInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.invoiceListItem = x.items;
            this.totalItemInvoice = x.totalCount;
        });
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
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
        this.disabledItem = false;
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

        //if (this.model.receiveFrom == 2) {
        //    this.getSaleList();
        //}
        //else if (this.model.receiveFrom == 4) {
        //    this.getInvoiceList();
        //}
    }

    refreshSaleOrder() {
        this.saleOrderByCustomer = this.saleBalanceItemList ? this.saleBalanceItemList.filter(f => !this.model.customerId || this.model.customerId == f.customerId) : [];
    }

    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            saleOrderNumber: "",
            saleOrderItemId: null,
            saleOrderItem: null,
            itemId: params.id,
            item: params,
            fromLotId: params.lotId,
            description: "",
            taxId: params.purchaseTaxId,
            tax: params.purchaseTax,
            qty: this.qty,
            qtyOnHand: params.qtyOnHand,
            remain: null,
            unitCost: 0, //params.averageCost > 0 ? params.averageCost : params.salePrice,
            discountRate: 0,
            total: params.purchaseCost,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            purchaseAccountId: params.purchaseAccountId,
            purchaseAccount: params.purchaseAccount,
            invoiceItemId: null,
            invoiceNo: '',
            useBatchNo: params.useBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });

        this.itemList.push(obj);
        this.calculateTotalItem();
        this.itemId = null;
        this.qty = 1;
        this.itemObj = null;
    }
    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, this.disabledItem, params.orderNumber ? true : false, this.locationId);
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

    addItemFromSaleOrder(id: string) {
        this.loadingOrder = true;
        this._saleOrderService.getItemSaleOrders(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];
                x.saleOrderItems.map(y => {

                    let SOObj = SaleOrderSummaryOutput.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        qty: y.qty,
                        total: y.total,
                        unitCost: y.unitCost,
                        averageCost: y.unitCost > 0 ? y.unitCost : y.item.salePrice,
                        remain: y.remain,
                        discountRate: y.discountRate,

                    });
                    let obj = ItemListDetailCustomDto.fromJS({
                        id: null,

                        saleOrderNumber: x.orderNumber,
                        saleOrderItemId: y.id,
                        saleOrderId: x.id,
                        saleOrderItem: SOObj,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        originalQty: y.qty,
                        qty: y.remain,
                        unitCost: y.item.averageCost,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        purchaseAccountId: y.item.purchaseAccountId,
                        purchaseAccount: y.item.purchaseAccount,
                        invoiceItemId: null,
                        invoiceNo: '',
                        remain: y.qty,
                        userBatchNo: y.useBatchNo,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });

                    if (this.oldMultiCurrencyId) {
                        if (this.oldMultiCurrencyId != x.multiCurrencyId) {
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
                        this.oldMultiCurrencyId = x.multiCurrencyId;
                    }
                });
                this.calculateTotalItem();
            }
            );
    }

    viewOrder(id: string) {
        this.viewOrderModal.showFromItemIssue(id, moment(this.date));
    };

    viewInvoice(id: string) {
        this.viewInvoiceModal.show(id, moment(this.date), this.canSeePrice);
    };


    onDateChangedDate(date) {
        this.itemCombo.filterItem("", date);
        //this.checkItemBalance(date);
    }

    addItemFromInvoice(id: string) {
        this.loadingOrder = true;
        this._invoiceService.getInvoiceItems(id, moment(this.date), this.locationId)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                //clear variable
                this.itemObj = null;
                this.model.invoiceId = x.id;
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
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
                        // id: y.id,
                        saleOrderId: y.saleOrderId,
                        orderItemId: y.orderItemId,
                        saleOrderItem: POObj,
                        saleOrderItemId: y.orderItemId,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        qty: y.qty,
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
                        fromLotId: y.lotId,
                        fromLotDetal: y.lotDetail,
                        useBatchNo: y.useBatchNo,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });

                    this.itemList.push(obj);
                });
                this.disabled = true;
                this.hide = true;
                this.model.reference = x.reference;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.model.customerId = x.customerId;
                this.calculateTotalItem();
            }
            );
    }
    private reset(form: NgForm) {
        form.reset();
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.compareDate));
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.customerId = this.model.customerId;
        this.modelEdit.transactionTypeId = this.model.transactionTypeSaleId;
        //*this.modelEdit.clearanceAccountId = this.model.clearanceAccountId;
        this.modelEdit.total = this.model.total;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.date = moment(this.toUTCDate(this.date));
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.receiveFrom = this.model.receiveFrom == 1 ? UpdateItemIssueInputReceiveFrom._1 : (this.model.receiveFrom == 2 ? UpdateItemIssueInputReceiveFrom._2 :this.model.receiveFrom == 4 ? UpdateItemIssueInputReceiveFrom._4 : UpdateItemIssueInputReceiveFrom._16);
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.issueNo = this.model.issueNo;
        this.modelEdit.invoiceId = this.model.invoiceId;
        this.modelEdit.convertToInvoice = this.model.convertToInvoice;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemIssueItemInput.fromJS({
                id: x.id,
                saleOrderItemId: x.saleOrderItemId,
                deliveryScheduleItemId: x.deliveryScheduleItemId,
                invoiceItemId: x.invoiceItemId,
                saleOrderId: x.saleOrderId,
                deliveryScheduleId: x.deliveryScheduleId,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                lotId: x.fromLotId,
                unitCost: x.unitCost,
                averageCost: x.averageCost,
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

    trackByFn(index, item) {
        return index; // or item.id
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;

        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && requireReference && this.model.customerId && this.itemList.length) {
            this.confirm(this.model);
            if (this.isValidate == false) {
                this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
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

    checkFieldError(i: ItemListDetailCustomDto): boolean {
        let b = false;
        if (i.id != null) {
            if (i.saleOrderItem != null && i.saleOrderItem.remain == 0) {
                if (i.qty > i.originalQty) {
                    b = true;
                }
            }

            if (i.saleOrderItem != null && i.saleOrderItem.remain != 0) {
                let q = i.remain - (i.qty - i.originalQty);
                if (q < 0) {
                    b = true;
                }
            }
        } else {// check if add manual from PO for more 
            if (i.remain != null && i.remain != 0 && i.qty > i.remain) {
                b = true;
            }
        }
        return b;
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
