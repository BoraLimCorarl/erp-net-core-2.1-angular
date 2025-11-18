import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    SaleOrderServiceProxy, CAddress as Address, SaleOrderHeaderOutput, UpdateInvoiceInputStatus, ChartAccountSummaryOutput,
    InvoiceDetailOutput, GetSaleOrderListInput, UpdateInvoiceInputReceiveFrom, SaleOrderItemSummaryOut,
    ItemIssueServiceProxy, ItemIssueSummaryOutput, GetListItemReceiptInput, TaxSummaryOutput, ItemGetListOutput,
    CreateOrUpdateInvoiceItemInput, ChartAccountDetailOutput, UpdateInvoiceInput, ItemSummaryOutput, InvoiceSaleServiceProxy, CustomerSummaryDetailOutput, LotSummaryOutput, MultiCurrencyDetailOutput, ItemIdsListInput, ItemServiceProxy, ItemSummaryDetailOutput, EntityDtoOfGuid, GetListFindLockInput, GetListLockOutput, LockServiceProxy, SaleOrderItemFroInvoiceDto, GetSubitemInput, GetItemListInputFindFilterType, CreateOrUpdateExchangeInput, ExChangeServiceProxy,
    GetListInvoiceInput,
    DeliveryScheduleServiceProxy,
    DeliveryScheduleHeaderOutput,
    DeliveryItemSummaryOut,
    GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';

import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';

import { ActivatedRoute } from '@angular/router';
import { InvoiceEditItemPopupComponent } from '@app/main/invoice/edit-item-popup/edit-item-popup.component';
import { ViewSaleOrderPopupComponent } from '@app/main/invoice/view-sale-order-popup/view-sale-order-popup.component';
import { ViewItemIssueComponent } from '@app/main/invoice/view-item-issue/view-item-issue.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { PrintInvoiceComponent } from '../print-invoice/print-invoice.component';
import { AppConsts } from '@shared/AppConsts';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditSaleOrderItemPopupComponent } from '../edit-sale-order-item-popup/edit-sale-order-item-popup.component';
import { Guid } from '../../../../../node_modules/guid-typescript';
import { EditInvoiceSubitemsPopupComponent } from '../edit-invoice-subitems-popup/edit-invoice-subitems-popup.component';
import { ImportInvoiceItemPopupComponent } from '../import-invoice-item-popup/import-invoice-item-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { ItemListDetailCustomDto } from '../../dto/ItemList';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { BrowseItemForIssueComponent } from '@app/main/item-issues/browse-item-for-issue/browse-item-for-issue.component';
import { ViewDeliverySchedulePopupComponent } from '../view-delivery-schedule-popup/view-delivery-schedule-popup.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
@Component({
    selector: 'app-edit-invoice',
    templateUrl: './edit-invoice.component.html',
    styleUrls: ['./../invoice.component.css'],
    animations: [appModuleAnimation()]
})
export class EditInvoiceComponent extends PdfPreviewComponentBase implements OnInit {
    @ViewChild('paginator') paginator: Paginator;
    /*@ViewChild('viewInvoicePrint') viewInvoicePrint: PrintInvoiceComponent;*/
    @ViewChild('paginatorIssue') paginatorIssue: Paginator;
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('chartOfAccountInfo') chartOfAccountInfo: ChartAccountComboComponent;
    @ViewChild('staticTabs') staticTabs: TabsetComponent;
    @ViewChild('invoiceEditItem') editModal: InvoiceEditItemPopupComponent;
    @ViewChild('viewOrderItem') viewOrderModal: ViewSaleOrderPopupComponent;
    @ViewChild('viewItemIssueModal') viewItemIssueModal: ViewItemIssueComponent;
    status: string;
    isFilterItemType: boolean;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    lotObj: any;
    oldMultiCurrencyId: number;
    disabledCustomer: boolean;
    multicurrencyIds: any;
    disableItem: boolean;
    customerObj: CustomerSummaryDetailOutput;
    date: Date = new Date();
    lockDate: Date = new Date();
    dueDate: Date = new Date();
    etd: Date = new Date();
    issuingDate: Date = new Date();
    customers: Array<string>;
    loading: boolean;
    customerId: Array<string>;
    locationId: number;
    classId: string = "";
    itemObj: any;
    itemId: string;
    saleOrderBalanceItemList: SaleOrderHeaderOutput[];
    index: number;
    qty: number = 1;
    activeTap: number;
    disableCheckboxConvert: boolean;
    itemList: UpdateInvoiceItemInput[];
    itemReceiptInput: GetListItemReceiptInput;
    saleOrderInput: GetSaleOrderListInput;
    chartOfAccountObj: ChartAccountCombo;
    model: InvoiceDetailOutput;
    modelEdit: UpdateInvoiceInput;
    purchaseOrderInput: GetSaleOrderListInput;
    itemIssueListItem: ItemIssueSummaryOutput[];
    saleOrderList: SaleOrderHeaderOutput[];
    chartOfAccountId: string;
    accountId: string;
    accountObj: ChartAccountDetailOutput;
    hide: boolean;
    disableAutoConvert: boolean;
    locationIds: any;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    Iscurrency: boolean = false;
    disableDisplayCombo: boolean;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.chooseAccounts);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.editExchangeRate);
    canItemIssue: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canItemIssue);
    canSaleOrder: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSaleOrder);
    canEditQty: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditQty)
    canDelivery: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canDelivery) ||
    this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canDelivery);
    isAutoSequence: boolean = false;
    requireReference: boolean;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    totalItemIssue: number;
    totalItemSaleOrder: number = 0;
    hideMultiCurrency: boolean;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    updateItemIssueIds: string[] = [];
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    deliveryInput: GetListInvoiceInput;
    deliveryscheduleListItem: DeliveryScheduleHeaderOutput[];
    deliveryScheduleHeaderList : DeliveryScheduleHeaderOutput[];
    @ViewChild('viewDeliverySheduleItem') viewDeliverySheduleItemModel: ViewDeliverySchedulePopupComponent;
    constructor(
        injector: Injector,
        private _itemService: ItemServiceProxy,
        private _saleOrderService: SaleOrderServiceProxy,
        private _itemIssueService: ItemIssueServiceProxy,
        private _invoiceService: InvoiceSaleServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _lockService: LockServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private modalService: BsModalService,
        private _deliveryScheduleService : DeliveryScheduleServiceProxy

    ) {
        super(injector);
        this.titleService.setTitle(this.l("EditInvoice") + this.corarlApp);
    }


    get displayExchangeRate(): string {
        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.bid : this.model.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.multiCurrencyId && +this.multiCurrencyId != this.model.currencyId;
    }

    getExchange() {
        this.loading = true;
        this._exchangeService.getExchangeRate(moment(this.date), +this.multiCurrencyId, this.model.currencyId)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model.exchangeRate = result;

                this.calculateExchange();
            });
    }


    private calculateExchange() {

        if (!this.showExchangeRate) return;

        let rate = 1;
        if (this.model.exchangeRate) rate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.bid : this.model.exchangeRate.ask;

        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.itemList) {

            let unitCost = this.trimRoundValueUnitCost(i.multiCurrencyUnitCost * rate);
            i.unitCost = unitCost;

            let subTotal = this.trimRoundValue(i.qty * i.unitCost);
            let totaldiscount = this.trimRoundValue((subTotal * i.discountRate) / 100);

            i.total = this.trimRoundValue(subTotal - totaldiscount);// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = this.trimRoundValue(i.total * taxRate);//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
    }

    validateExchangeRate(): boolean {
        if (this.showExchangeRate && (!this.model.exchangeRate || !this.model.exchangeRate.id)) {
            this.message.error(this.l("IsRequired", this.l("ExchangeRate")));

            return true;
        }

        return false;
    }

    updateSubitemsQty(invoiceItem: CreateOrUpdateInvoiceItemInput) {
        if (invoiceItem.key) {
            this.itemList.filter(s => s.parentId == invoiceItem.key).map(i => { i.qty = this.trimRoundValue(i['subitemQty'] * invoiceItem.qty) });
        }
    }

    locationChange(locationId, callBack?: Function, params?: any) {
        if (this.activeTap == 0) {

            //remove assembly items
            this.itemList = this.itemList.filter(s => !s.key && !s.parentId);

            this.locationIds = [locationId];
            this.model.customerId = undefined;
            let itemInput = new ItemIdsListInput();
            itemInput.date = moment(this.date);
            itemInput.locations = this.locationIds;
            itemInput.itemIds = [];
            this.itemList.map(x => {
                x.lotId = null;
                itemInput.itemIds.push(x.itemId);
            });



            setTimeout(() => {
                this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
                this.customerCombo.filterCustomer("");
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
    }

    autoInventory() {
        if (this.model.convertToItemIssue) {
            this.itemCombo.isFilterAverageCost = true;
            this.itemCombo.isShowAvg = true;
        } else {
            this.itemCombo.isFilterAverageCost = false;
            this.itemCombo.isShowAvg = false;
        }

        if (this.model.receiveFrom == 3 && this.canEditQty) {
            this.itemCombo.isFilterItemType = false;
            this.itemCombo.isFilterAverageCost = true;
            this.itemCombo.isShowAvg = true;
        }

        this.itemCombo.includeService = true;//take service
        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    transactionsaleSelectedTypeChange(id) {
        this.model.trasactionTypeSaleId = id;
    }

    lotSelectedChange(params) {
        this.lotObj = params;
    }

    ngOnInit() {
        this.customerObj = new CustomerSummaryDetailOutput();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 8;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new InvoiceDetailOutput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.modelEdit = new UpdateInvoiceInput();
        this.accountObj = new ChartAccountDetailOutput();
        this.itemIssueListItem = new Array<ItemIssueSummaryOutput>();
        this.saleOrderList = Array<SaleOrderHeaderOutput>();
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.model.total = 0;
        this.saleOrderInput = new GetSaleOrderListInput();
        this.customers = [];
        this.itemList = new Array<UpdateInvoiceItemInput>();
        this.purchaseOrderInput = new GetSaleOrderListInput();
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.saleOrderBalanceItemList = new Array<SaleOrderHeaderOutput>();
        this.deliveryInput = new  GetListInvoiceInput();
        this.deliveryscheduleListItem = new Array<DeliveryScheduleHeaderOutput>();
        this.deliveryScheduleHeaderList  = new Array<DeliveryScheduleHeaderOutput>();
        this.getDetail();
        this.disableAutoConvert = this.appSession.tenant.autoPostBill;

        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [7];
        this.getLockTransaction();
    }

    referenceSameAsGoodsMovement(): boolean {
        return this.model.receiveFrom != 3 ||
            this.appSession.tenant.invoiceSetting == undefined ||
            this.appSession.tenant.invoiceSetting.referenceSameAsGoodsMovement;
    }

    confirmPassword(form: NgForm, bool: boolean, event?: number) {
        this.isConfirm = true;
        this.isValidate = true;
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        this.confirm(this.model);
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.model.accountId &&
            this.model.customerId && requireReference && this.itemList.length > 0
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
                    isHasAccountId: false,
                    locationId : this.locationId,
                    date: this.date,
                    exceptIds: this.model.itemIssueId ? [this.model.itemIssueId] : [],
                    includeService : true,
                    isFilterAverageCost : this.model.convertToItemIssue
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
                        s.transactionNo == this.model.invoiceNo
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


    private getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._invoiceService.getDetail(this.modelEdit.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                if (x.itemIssueId != undefined) {
                    this.updateItemIssueIds = [x.itemIssueId];
                }
                this.locationIds = x.locationId ? [x.locationId] : [];
                if (x.multiCurrency != null && this.IsMultiCurrency == true) {
                    this.multiCurrencyId = String(x.multiCurrency.id);
                    this.symbolMultiCurrrency = x.multiCurrency.code;
                    this.multicurrencyIds = [x.multiCurrency.id];
                }
               
                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                if (x.multiCurrency.code == this.currency) {
                    this.Iscurrency = false;
                    this.hideMultiCurrency = true;
                } else {
                    this.Iscurrency = true;
                }
                this.date = this.toLocalDate(x.date);
                this.lockDate = this.toLocalDate(x.date);
                this.dueDate = this.toLocalDate(x.dueDate);
                this.etd = this.toLocalDate(x.etd);
                this.issuingDate = this.toLocalDate(x.receiveDate);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
                this.locationId = x.locationId;
                this.classId = String(x.classId);
                this.customers.push(this.model.customerId);
                this.model.trasactionTypeSaleId = x.trasactionTypeSaleId;
                this.status = x.statusCode == 1 ? this.l("Draft") : this.l("Publish");
                this.modelEdit.status = x.statusCode == 2 ? UpdateInvoiceInputStatus._2 : UpdateInvoiceInputStatus._1;
                this.chartOfAccountObj = {
                    accountCode: x.account.accountCode,
                    accountName: x.account.accountName,
                    id: x.account.id,
                    item: x.account
                };
                this.customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId,
                    account: x.account
                });

                this.itemList = x.invoiceItems.map(x => {
                    let obj = UpdateInvoiceItemInput.fromJS({
                        remain: x.saleOrderItem ? x.saleOrderItem.remain : x.deliveryScheduleItem ?x.deliveryScheduleItem.remain : 0,
                        originalQty: x.qty,
                        creationTime: x.creationTime,
                        id: x.id,
                        lotId: x.lotId,
                        lotDetail: x.lotDetail,
                        orderNumber: x.orderNumber,
                        orderReference: x.orderReference,
                        orderItemId: x.orderItemId,
                        saleOrderId: x.saleOrderId,
                        saleOrderItem: x.saleOrderItem,
                        isItemIssue: x.isItemIssue,
                        itemId: x.itemId,
                        item: x.item,
                        description: x.description,
                        taxId: x.taxId,
                        tax: x.tax,
                        qty: x.qty,
                        unitCost: x.unitCost,
                        discountRate: x.discountRate * 100,
                        total: x.total,
                        accountId: x.accountId,
                        account: x.account,
                        itemIssueId: x.itemIssueId,
                        multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                        multiCurrencyTotal: x.multiCurrencyTotal,
                        orginalQtyFromSaleOrder: x.orginalQtyFromSaleOrder + x.qty,
                        key: x.key,
                        parentId: x.parentId,
                        displayInventoryAccount: x.displayInventoryAccount,
                        display: x.display,
                        useBatchNo: x.useBatchNo,
                        itemBatchNos: x.itemBatchNos,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration,
                        deliveryId : x.deliveryId,
                        deliveryScheduleItemId : x.deliveryScheduleItemId,
                        deliveryNo : x.deliveryNo,
                        deliveryReference : x.deliveryReference,
                        orginalQtyFromDeliverySchedule : x.orginalQtyFromDeliverySchedule + x.qty,
                    });

                    if (obj.parentId) {
                        let parent = this.model.invoiceItems.find(f => f.key == obj.parentId);
                        if (parent) obj['subitemQty'] = this.trimRoundValue(obj.qty / parent.qty);
                    }

                    return obj;
                });

                if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
                let check = this.checkIfExist(x.invoiceItems, "itemId", null);

                if (check.bool) {
                    this.activeTap = 1;
                    this.disableCheckboxConvert = true;
                } else {
                    this.activeTap = 0;
                }

                if (x.receiveFrom == 2) {
                    this.disableItem = true;
                    this.disabledCustomer = true;
                    this.getSaleOrderListItem();
                } else if (x.receiveFrom == 3) {
                    this.hide = true;
                    this.disableItem = false;
                    this.disableCheckboxConvert = true;
                    this.disabledCustomer = true;
                    this.getItemIssueList();
                    this.isFilterItemType = true;
                }
                else if(x.receiveFrom == 16){
                    this.disableItem = true;
                    this.disabledCustomer = true;
                    this.getDeliveryList();
                }
                setTimeout(() => {
                    this.customerCombo.addItem(this.customerObj);
                    this.autoInventory();
                }, 10);


            });
    }

    /*********************************************************
     * @param number: 0 for item infor, 1 for account info
     * @todo implement below 
     *********************************************************/
    switchAccount(number: number) {
        if (this.activeTap == number) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherTap'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        //this.staticTabs.tabs[number].active = true;
                        this.activeTap = number;
                        this.itemList = [];
                        this.model.subTotal = 0;
                        this.model.tax = 0;
                        this.model.total = 0;
                        this.model.receiveFrom = number > 0 ? 1 : this.model.receiveFrom;
                    } else {
                        //this.staticTabs.tabs[number == 1 ? 0 : 1].active = true;
                    }
                }
            );
        } else {
            this.activeTap = number;
        }
    }


    getAccountId(id: string) {
        this.model.accountId = id;
    }

    journalSelected($event) {
        this.status = $event;
    }

    selectedAccount(params) {
        this.accountObj = params instanceof Object ? params.item : null;
    }

    addAccount() {
        if (!this.accountObj || !this.accountObj.accountName) return;
        let obj = UpdateInvoiceItemInput.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            //purchaseOrderItem: PurchaseOrderItemSummaryOut,
            itemId: null,
            item: null,
            description: this.accountObj.description,
            taxId: this.accountObj.tax ? this.accountObj.tax.id : null,
            tax: this.accountObj.tax,
            qty: this.qty,
            unitCost: 1,
            multiCurrencyUnitCost: 1,
            discountRate: 0,
            total: 1,
            accountId: this.accountObj.id,
            account: this.accountObj,
            itemReceiptId: null,
            //billItem: BillSummaryOutput
        });

        this.itemList.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        this.accountObj = new ChartAccountDetailOutput();
        this.accountId = "";
        this.chartOfAccountInfo.clearSelected();
    }


    getListIssueItem() {
        if (this.model.receiveFrom == 3) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 3;
                        this.itemList = [];
                        this.getItemIssueList();
                        if (this.model.receiveFrom == 3 && this.canEditQty) {
                            this.itemCombo.isFilterItemType = false;
                            this.itemCombo.isFilterAverageCost = true;
                            this.itemCombo.isShowAvg = true;
                        }

                        this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
                    }
                }
            );
        } else {
            this.model.receiveFrom = 3;
            this.itemList = [];
            this.getItemIssueList();
            if (this.model.receiveFrom == 3 && this.canEditQty) {
                this.itemCombo.isFilterItemType = false;
                this.itemCombo.isFilterAverageCost = true;
                this.itemCombo.isShowAvg = true;
            }

            this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
        }
    }

    getItemIssueList(event?: LazyLoadEvent) {
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorIssue, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorIssue, event);

        this.loading = true;
        this._itemIssueService.getItemIssues(
            this.customers,
            this.locationIds,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.itemIssueListItem = x.items;
            this.totalItemIssue = x.totalCount;
        });
    }

    deleteAllItem() {
        this.oldMultiCurrencyId = null;
        this.itemList = [];
        this.model.invoiceItems = [];
        this.hide = false;
        this.disabledCustomer = false;
        // this.disableItem = false;
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
        this.isFilterItemType = false;
    }


    clearItem() {
        this.disableItem = false;
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.itemList = [];
                        this.clearSelected();
                        this.isFilterItemType == false;
                        this.autoInventory();
                    }
                }
            );
        } else {
            this.isFilterItemType == false;
            this.model.receiveFrom = 1;
            this.itemList = [];
            this.autoInventory();
            this.clearSelected();
        }
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getListSaleOrderItem() {
        this.disableItem = true;
        if (this.model.receiveFrom == 2) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 2;
                        this.activeTap = 0;
                        this.itemList = [];
                        this.clearSelected();
                        this.getSaleOrderListItem();

                        this.autoInventory();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 2;
            this.activeTap = 0;
            this.clearSelected();
            this.itemList = [];
            this.getSaleOrderListItem();
            this.autoInventory();
        }

    }

    filterSaleOrderByCustomer(): SaleOrderHeaderOutput[] {
        if (this.model.invoiceItems && this.model.invoiceItems.length > 0 && this.customerObj && this.customerObj.id && this.saleOrderBalanceItemList)
            return this.saleOrderBalanceItemList.filter(f => f.customerId == this.customerObj.id);

        return this.saleOrderBalanceItemList;
    }

    getSaleOrderListItem(event?: LazyLoadEvent) {
        this.disableItem = true;
        this.saleOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.saleOrderInput.skipCount = this.saleOrderInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);
        this.loading = true;
        this._saleOrderService.getSaleOrders(
            undefined,
            [],
            this.locationIds,
            this.multicurrencyIds,
            this.saleOrderInput.filter,
            this.saleOrderInput.sorting,
            this.saleOrderInput.maxResultCount,
            this.saleOrderInput.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.saleOrderBalanceItemList = x.items;
            this.totalItemSaleOrder = x.totalCount;
        });
    }

    clearSelected() {
        this.oldMultiCurrencyId = null;
        this.isFilterItemType = false;
        this.disabledCustomer = false;
        this.hide = false;
        this.itemId = null;
        // this.disableItem = false;
        //this.customers = [];
        //this.model.customerId = "";
        //this.model.accountId = "";
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.tax = 0;
        this.model.subTotal = 0;
        this.model.itemIssueId = null;
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    getCustomerObjChange(params) {
        this.customers = [];
        if (params) {
            this.model.customerId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();

            this.customers.push(this.model.customerId);
            this.chartOfAccountObj = {
                accountCode: params.obj.account ? params.obj.account.accountCode : "",
                accountName: params.obj.account ? params.obj.account.accountName : "",
                id: params.obj.account ? params.obj.account.id : "",
                item: params.obj.account
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.accountId = params.obj.account ? params.obj.account.id : "";
        }
        else {
            this.model.customerId = undefined;
            this.model.accountId = undefined;
            this.model.billingAddress = new Address();
            this.model.shippingAddress = new Address();
        }
        //if (this.model.receiveFrom == 2) {
        //    this.getSaleOrderListItem();
        //}
        //else if (this.model.receiveFrom == 3) {
        //    this.getItemIssueList();
        //}
    }

    addSubitems(invoiceItem: UpdateInvoiceItemInput) {
        this.loading = true;

        let input = new GetSubitemInput();
        input.pernetId = invoiceItem.itemId;
        input.locationId = this.locationId;
        input.getStockBalance = this.model.convertToItemIssue || this.model.receiveFrom == 3;
        input.date = moment(this.date);
        input.qty = this.qty;
        input.exceptIds = this.model.itemIssueId ? [this.model.itemIssueId] : [];

        this._itemService.getSubitems(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                result.items.map(s => {
                    let subItem = this.initInvoiceItem(s, this.trimRoundValue(s.qty * invoiceItem.qty));
                    subItem.parentId = invoiceItem.key;
                    subItem.display = invoiceItem.item.showSubItems;
                    subItem['subitemQty'] = s.qty;
                    this.itemList.push(subItem);
                });
            }, err => {
                this.itemList = this.itemList.filter(f => f.key != invoiceItem.key);
            });
    }

    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/
    addItem(params: ItemGetListOutput) {
        if (!params) return;

        let obj = this.initInvoiceItem(params, this.qty);

        this.itemList.push(obj);
        this.calculateTotalItem();
        this.itemId = null;
        this.itemObj = null;
        this.qty = 1;

        if (params.itemType.name == "Assembly") {
            obj.key = Guid.create().toString();
            this.addSubitems(obj);
        }
    }

    initInvoiceItem(params, qty: number): UpdateInvoiceItemInput {
      
        let obj = UpdateInvoiceItemInput.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            itemId: params.id,
            item: ItemSummaryDetailOutput.fromJS({
                itemTypeId: params.itemType.id,
                id: params.id,
                itemName: params.itemName,
                itemCode: params.itemCode,
                inventoryAccount: params.inventoryAccount,
                inventoryAccountId: params.inventoryAccountId,
                purchaseAccount: params.purchaseAccount,
                purchaseAccountId: params.purchaseAccountId,
                purchaseTax: params.purchaseTax,
                salePrice: params.salePrice,
                purchaseTaxId: params.purchaseTaxId,
                saleAccount: params.saleAccount,
                saleAccountId: params.saleAccountId,
                saleTax: params.saleTax,
                qtyOnHand: params.qtyOnHand,
                saleTaxId: params.saleTaxId,
                showSubItems: params.showSubItems
            }),
            description: "",
            taxId: params.saleTaxId,
            tax: params.saleTax,
            qty: qty,
            unitCost: params.salePrice ? params.salePrice : 0,
            multiCurrencyUnitCost: 0,
            discountRate: 0,
            orginalQtyFromSaleOrder: 0,
            total: qty * params.salePrice,
            accountId: params.saleAccountId,
            account: params.saleAccount,
            itemReceiptId: null,
            lotId: params.lotId,
            displayInventoryAccount: params.itemType.displayInventoryAccount,
            useBatchNo: params.useBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });


        return obj;
    }

    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, (params.itemIssueId && !this.canEditQty), params.orderNumber ? true : false, this.symbolMultiCurrrency, this.IsMultiCurrency, this.locationId, this.model.useExchangeRate);
        this.index = index;
    }

    updateItem(params: UpdateInvoiceItemInput, index) {
        let obj = UpdateInvoiceItemInput.fromJS({
            id: params.id,
            orderNumber: params.orderNumber,
            orderItemId: params.orderItemId,
            saleOrderItem: params.saleOrderItem,
            itemId: params.itemId,
            item: params.item,
            description: params.description,
            taxId: params.taxId,
            tax: params.tax,
            lotDetail: params.lotDetail,
            lotId: params.lotId,
            qty: params.qty,
            unitCost: params.unitCost,
            multiCurrencyUnitCost: params.multiCurrencyUnitCost,
            multiCurrencyTotal: params.multiCurrencyTotal,
            discountRate: params.discountRate,
            total: params.total,
            accountId: params.accountId,
            account: params.account,
            itemIssueId: params.itemIssueId,
            isItemIssue: params.isItemIssue,
            key: params.key,
            parentId: params.parentId,
            displayInventoryAccount: params.displayInventoryAccount,
            useBatchNo: params.useBatchNo,
            itemBatchNos: params.itemBatchNos,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });
        this.itemList[this.index] = obj;
        this.updateSubitemsQty(obj);

        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        console.log(params);
    }
    deleteItem(index: number) {
        let invoiceItem = this.itemList[index];
        let key = invoiceItem.key;
        this.itemList.splice(index, 1);

        if (key) {
            this.itemList = this.itemList.filter(s => !s.parentId || s.parentId !== key);
        }

        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    calculateTotalItem() {
        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.itemList) {
            let subTotal = i.qty * i.unitCost;
            let totaldiscount = (subTotal * i.discountRate) / 100;

            i.total = this.trimRoundValue(subTotal - totaldiscount);// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = i.total * taxRate;//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
        this.calculateMultiCurrencyTotalItem();
    }

    private calculateMultiCurrencyTotalItem() {
        this.model.multiCurrencySubTotal = 0;
        this.model.multiCurrencyTax = 0;
        for (let i of this.itemList) {
            let multisubTotal = i.qty * i.multiCurrencyUnitCost;
            let totaldiscount = (multisubTotal * i.discountRate) / 100;

            i.multiCurrencyTotal = multisubTotal - totaldiscount;// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = i.multiCurrencyTotal * taxRate;//get total tax of item

            this.model.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.model.multiCurrencyTax += totalTaxRate;
        }
        this.model.multiCurrencyTotal = this.model.multiCurrencySubTotal + this.model.multiCurrencyTax;
    }

    /****************************
    /* End Edit table list ******
    /****************************/
    addItemFromSaleOrder(id: string) {
        this.loading = true;
        this.disableItem = true;
        this._saleOrderService.getItemSaleOrders(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                x.saleOrderItems.map(y => {
                    let orderItem = SaleOrderItemSummaryOut.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        qty: y.qty,
                        total: y.total,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100,
                        tax: y.tax,
                        remain: y.remain,
                        taxId: y.taxId,
                        description: y.description,
                        multiCurrencyUnitCost: y.multiCurrencyUnitCost,
                        multiCurrencyTotal: y.multiCurrencyTotal,

                    });
                    let obj = UpdateInvoiceItemInput.fromJS({
                        id: null,
                        orderNumber: x.orderNumber,
                        orderReference: x.reference,
                        orderItemId: y.id,
                        saleOrderId: x.id,
                        saleOrderItem: orderItem,
                        itemId: y.itemId,
                        item: ItemSummaryDetailOutput.fromJS({
                            itemTypeId: y.item.itemTypeId,
                            id: y.item.id,
                            itemName: y.item.itemName,
                            itemCode: y.item.itemCode,
                            inventoryAccount: y.item.inventoryAccount,
                            inventoryAccountId: y.item.inventoryAccountId,
                            purchaseAccount: y.item.purchaseAccount,
                            purchaseAccountId: y.item.purchaseAccountId,
                            purchaseTax: y.item.purchaseTax,
                            salePrice: y.item.salePrice,
                            purchaseTaxId: y.item.purchaseTaxId,
                            saleAccount: y.item.saleAccount,
                            saleAccountId: y.item.saleAccountId,
                            saleTax: y.item.saleTax,
                            qtyOnHand: y.item.qtyOnHand,
                            saleTaxId: y.item.saleTaxId
                        }),
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        qty: y.remain,
                        orginalQtyFromSaleOrder: y.qty,
                        itemName: y.item.itemName,
                        remain: y.remain,
                        unitCost: y.unitCost,
                        multiCurrencyUnitCost: y.multiCurrencyTotal,
                        multiCurrencyTotal: y.multiCurrencyTotal,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        accountId: y.item.saleAccountId,
                        account: y.item.saleAccount,
                        itemReceiptId: null,
                        displayInventoryAccount: true,
                        useBatchNo: y.useBatchNo || y.item.useBatchNo,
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
                this.multicurrencyIds = x.multiCurrencyId ? [x.multiCurrencyId] : [];
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();
                this.disabledCustomer = true;
                this.model.accountId = x.customer.account.id;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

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
                this.model.trasactionTypeSaleId = x.saleTransactionTypeId;
               
            }
            );
    }

    addItemFromItemIssue(id: string) {
        this.loading = true;
        this.isFilterItemType = true;
        this._itemIssueService.getItemIssueItems(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.issuingDate = new Date(x.date.toString());
                this.date = new Date(x.date.toString());
                this.etd = new Date(x.date.toString());
                this.dueDate = new Date(x.date.toString());
                this.model.reference = x.reference;
                this.model.itemIssueReference = x.reference;
                this.model.itemIssueId = x.id;
                this.model.trasactionTypeSaleId = x.transactionSaleTypeId;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                //clear variable
                this.itemObj = null;
                this.hide = true;
                x.itemIssueItems.map(y => {
                    let orderItem = SaleOrderItemSummaryOut.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        qty: y.qty,
                        total: y.total,
                        unitCost: y.item.salePrice,
                        discountRate: y.discountRate * 100
                    });
                    let obj = UpdateInvoiceItemInput.fromJS({
                        //id: y.id,
                        //orderItemId: y.id,
                        //saleOrderId: x.id,
                        //saleOrder: orderItem,
                        saleOrderItem: orderItem,
                        lotId: y.fromLotId,
                        lotDetail: y.fromLotDetail,
                        itemIssueId: y.id, //must have itemIssueItemId
                        itemId: y.itemId,
                        item: ItemSummaryDetailOutput.fromJS({
                            itemTypeId: y.item.itemTypeId,
                            id: y.item.id,
                            itemName: y.item.itemName,
                            itemCode: y.item.itemCode,
                            inventoryAccount: y.item.inventoryAccount,
                            inventoryAccountId: y.item.inventoryAccountId,
                            purchaseAccount: y.item.purchaseAccount,
                            purchaseAccountId: y.item.purchaseAccountId,
                            purchaseTax: y.item.purchaseTax,
                            salePrice: y.item.salePrice,
                            purchaseTaxId: y.item.purchaseTaxId,
                            saleAccount: y.item.saleAccount,
                            saleAccountId: y.item.saleAccountId,
                            saleTax: y.item.saleTax,
                            qtyOnHand: y.item.qtyOnHand,
                            saleTaxId: y.item.saleTaxId
                        }),
                        //saleOrderId: y.saleOrderId, //must not have saleOrderId
                        //orderItemId: y.saleOrderItemId, //must not have saleOrderItemId
                        orderNumber: y.saleOrderNumber,
                        orderReference: y.saleOrderReference,
                        deliveryNo: y.deliveryNo,
                        deliveryReference: y.deliveryReference,
                        description: y.description,
                        taxId: y.item.saleTaxId,
                        tax: y.item.saleTax,
                        qty: y.qty,
                        unitCost: y.saleOrderItem ? y.saleOrderItem.unitCost : y.item.salePrice ? y.item.salePrice : y.unitCost,
                        multiCurrencyTotal: y.multiCurrencyUnitCost,
                        multiCurrencyUnitCost: y.multiCurrencyTotal,
                        discountRate: y.discountRate,
                        total: y.total,
                        accountId: y.item.saleAccountId,
                        account: y.item.saleAccount,
                        isItemIssue: true,
                        orginalQtyFromSaleOrder: 0,
                        displayInventoryAccount: true,
                        usetBatchNo: y.useBatchNo || y.item.useBatchNo,
                        itemBatchNos: y.itemBatchNos,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });
                    this.itemList.push(obj);
                });
                this.model.reference = x.reference;
                this.model.itemIssueReference = x.reference;
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();
                this.disabledCustomer = true;
                this.model.customerId = x.customerId;
                this.customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId
                });
                this.disableItem = false;
                this.customerCombo.addItem(this.customerObj);
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.model.accountId = x.customer.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);
                this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
            }
            );
    }

    private viewOrder(id: string) {
        this.viewOrderModal.showFromItemIssue(id, moment(this.date));
    };

    private viewItemIssue(id: string) {
        this.viewItemIssueModal.show(id, this.canSeePrice);
    };

    private save(form, print: boolean): void {

        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();

        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.multiCurrencyId = Number(this.multiCurrencyId);
        this.modelEdit.multiCurrencySubTotal = this.model.multiCurrencySubTotal;
        this.modelEdit.multiCurrencyTotal = this.model.multiCurrencyTotal;

        this.modelEdit.transactionTypeId = this.model.trasactionTypeSaleId;
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.invoiceNo = this.model.invoiceNo;
        this.modelEdit.accountId = this.model.accountId;
        this.modelEdit.date = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.dueDate = moment(this.toUTCDate(this.dueDate));
        this.modelEdit.etd = moment(this.toUTCDate(this.etd));
        this.modelEdit.issuingDate = moment(this.toUTCDate(this.issuingDate));
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.receiveFrom = this.model.receiveFrom == 1 ? UpdateInvoiceInputReceiveFrom._1 : (this.model.receiveFrom == 2 ? UpdateInvoiceInputReceiveFrom._2 : this.model.receiveFrom == 3? UpdateInvoiceInputReceiveFrom._3 :UpdateInvoiceInputReceiveFrom._16  );
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.itemIssueReference = this.model.itemIssueReference;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.subTotal = this.model.subTotal;
        this.modelEdit.tax = this.model.tax;
        this.modelEdit.total = this.model.total;
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.customerId = this.model.customerId;
        this.modelEdit.convertToItemIssue = this.model.convertToItemIssue;
        this.modelEdit.itemIssueId = this.model.itemIssueId;
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.modelEdit.exchangeRate = this.model.exchangeRate;

        this.modelEdit.invoiceItems = this.itemList.map(x => {
            let obj = CreateOrUpdateInvoiceItemInput.fromJS({
                id: x.id,
                lotId: x.lotId,
                orderItemId: x.orderItemId,
                saleOrderId: x.saleOrderId,
                itemIssueId: x.itemIssueId,
                itemId: x.itemId,
                item: x.item,
                description: x.description,
                taxId: x.taxId,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                accountId: x.accountId,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                orginalQtyFromSaleOrder: x.orginalQtyFromSaleOrder,
                itemName: x.itemName,
                saleOrderItem: x.saleOrderItem,
                key: x.key,
                parentId: x.parentId,
                displayInventoryAccount: x.displayInventoryAccount,
                useBatchNo: x.useBatchNo,
                itemBatchNos: x.itemBatchNos,
                trackSerial: x.trackSerial,
                trackExpiration: x.trackExpiration,
                deliveryId: x.deliveryId,
                deliveryScheduleItemId: x.deliveryScheduleItemId,
                orginalQtyFromDeliverySchedule: x.orginalQtyFromDeliverySchedule,
                deliveryScheduleItem: x.deliveryScheduleItem,
            });
            return obj;
        });
        this._invoiceService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (print) {
                    this.savePrint();
                } else {
                    this.backToPrevious();
                }
            });
    }

    private savePrint() {
        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();
        let entity = new EntityDtoOfGuid({
            id: this.model.id
        });
        this._invoiceService.print(entity)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl
                /*this.viewInvoicePrint.show(filePath);*/
                this.showPreview(filePath);
            });
    }

    getMultiCurrencyChangeObj(params) {
        this.hideMultiCurrency = false;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;

        if (this.currency == params.obj.code) {
            this.hideMultiCurrency = true;
            this.Iscurrency = false;
        }
        else {
            this.Iscurrency = true;
        }
        if (this.model.receiveFrom == 2) {
            this.itemIssueListItem = [];
            this.model.invoiceItems = [];
            this.multicurrencyIds = this.multiCurrencyId ? [this.multiCurrencyId] : [];
            this.getSaleOrderListItem();
        }

        if (this.showExchangeRate) this.getExchange();
    }

    // Functionality for display has-error class css 
    checkFieldError(i: UpdateInvoiceItemInput): boolean {
        let b = false;
        if (i.id != null) {
            if (i.saleOrderItem != null && i.saleOrderItem.remain == 0) {
                if (i.qty > i.originalQty) {
                    b = true;
                }
            }

            if (i.saleOrderItem != null && i.saleOrderItem.remain != 0) {
                let q = i.remain - (i.qty - i.originalQty);
                if (q <= 0) {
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

    onSubmit(form: NgForm, print: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.model.accountId &&
            this.model.customerId && requireReference && this.itemList.length > 0
        ) {
            this.confirm(this.model);
            if (this.isValidate == false) {
                this.save(form, print);
            }
        } else {
            this.scrollTop();
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.locationId = null;
        this.classId = "";
        this.date = new Date();
        this.dueDate = new Date();
        this.etd = new Date();
        this.purchaseOrderInput = new GetSaleOrderListInput();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.itemIssueListItem = Array<ItemIssueSummaryOutput>();
        this.saleOrderList = Array<SaleOrderHeaderOutput>();
        this.model = new InvoiceDetailOutput();
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<UpdateInvoiceItemInput>();
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.model.total = 0;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    onDateChangedReceivingDate(date) {
        if (date < this.date) {
            this.date = date;
            this.onDateChangedInvoiceDate(date);
        }
    }
    onDateChangedDueDate(date) {
        if (!date) return;
        this.dueDate = date;
        if (this.dueDate < this.date) {
            this.date = this.dueDate;
            this.itemCombo.filterItem("", date);
        }
    }

    onDateChangedInvoiceDate(date) {
        if (!date) return;
        this.date = date;
        this.itemCombo.filterItem("", date);
        this.dueDate = this.date;
        this.etd = this.date;
        if (this.model.receiveFrom != 3) this.issuingDate = this.date;

        if (this.showExchangeRate) this.getExchange();
    }


    onEtdChange(date: Date) {
        if (!date) return;
        if (this.etd < this.date) {
            this.date = this.etd;
            this.itemCombo.filterItem("", date);
        }
    }

    get hasOrder(): boolean {

        return this.itemList && this.itemList.find(s => s.orderNumber != undefined && s.orderNumber != '') != undefined;
    }

    get hasDelierySchedule(): boolean {
        return this.model.invoiceItems && this.model.invoiceItems.find(s => s.deliveryNo != undefined && s.deliveryNo != '') != undefined;
    }

    showOrderItem(item: CreateOrUpdateInvoiceItemInput) {
        let modalRef = this.modalService.show(
            EditSaleOrderItemPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    customerId: this.model.customerId,
                    customerName: this.customerObj.customerName,
                    locationIds: [this.locationId],
                    currencyIds: this.multiCurrencyId && this.multiCurrencyId != "" ? [+this.multiCurrencyId] : [],
                    itemId: item.itemId,
                    item: item.item,
                    exceptId: item.itemIssueId,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSaved.subscribe((y: SaleOrderItemFroInvoiceDto) => {

            if (item.qty > y.remainQty) {
                this.message.error(this.l("RemainQtyIsLessThanInvoiceQtyCannotApply", y.remainQty, item.qty));
                return;
            }

            let orderItem = SaleOrderItemSummaryOut.fromJS({
                id: y.id,
                itemId: y.itemId,
                qty: y.qty,
                remain: y.remainQty,
                total: y.total,
                unitCost: y.unitCost,
            });

           
            item.orderNumber = y.orderNumber;
            item.orderReference = y.reference;
            item.orderItemId = y.id;
            item.saleOrderItem = orderItem;
            item.saleOrderId = y.orderId;

        });
    }

    removeOrderItem(item: CreateOrUpdateInvoiceItemInput) {

        item.orderNumber = null;
        item.orderReference = null;
        item.orderItemId = null;
        item.saleOrderItem = null;
        item.saleOrderId = null;   
    }

    editSubitem(item: CreateOrUpdateInvoiceItemInput) {
        let modalRef = this.modalService.show(
            EditInvoiceSubitemsPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedInvoiceItem: item,
                    itemList: this.itemList,
                },
                ignoreBackdropClick: true,
            }
        );
    }

    importItems() {
        let modalRef = this.modalService.show(
            ImportInvoiceItemPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    locationId: this.locationId,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((list: CreateOrUpdateInvoiceItemInput[]) => {
            this.itemList = list.map(x => {
                let obj = UpdateInvoiceItemInput.fromJS({
                    id: null,
                    orderNumber: "",
                    orderItemId: null,
                    itemId: x.itemId,
                    item: x.item,
                    description: x.description,
                    taxId: x.taxId,
                    tax: x.tax,
                    qty: x.qty,
                    unitCost: x.unitCost,
                    multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                    discountRate: x.discountRate,
                    total: x.qty * x.unitCost,
                    accountId: x.accountId,
                    account: x.account,
                    lotId: x.lotId,
                    lotDetail: x.lotDetail,
                    displayInventoryAccount: x.displayInventoryAccount,
                    key: x.key,
                    parentId: x.parentId,
                    display: x.display,
                });

                if (obj.parentId) {
                    let parent = list.find(f => f.key == obj.parentId);
                    if (parent) obj['subitemQty'] = this.trimRoundValue(obj.qty / parent.qty);
                }

                return obj;
            });

            this.calculateTotalItem();
            this.calculateMultiCurrencyTotalItem();
        });
    }

    exportItemsTemplate() {
        this.primengTableHelper.isLoading = true;
        this._invoiceService.exportExcelInvoiceItemsTemplate()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    get showBatchNo(): boolean {
        return (this.model.convertToItemIssue || this.model.receiveFrom == 3) && this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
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
                    exceptIds: this.model.itemIssueId ? [this.model.itemIssueId] : []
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
            let obj = UpdateInvoiceItemInput.fromJS({
                itemId: s.itemId,
                item: s.item,
                lotId: s.lotId,
                lotDetail: s.lotName,
                description: "",
                taxId: s.saleTaxId,
                saleTax: s.saleTax,
                qty: s.qty,
                unitCost: s.salePrice ? s.salePrice : 0,
                multiCurrencyUnitCost: 0,
                discountRate: 0,
                total: 0,
                inventoryAccountId: s.inventoryAccountId,
                inventoryAccount: s.inventoryAccount,
                purchaseAccountId: s.purchaseAccountId,
                purchaseAccount: s.purchaseAccount,
                itemBatchNos: s.itemBatchNos,
                useBatchNo: true,
                displayInventoryAccount: s.inventoryAccountId && s.inventoryAccountId != '',
                accountId: s.saleAccountId,
                account: s.saleAccount, 
                trackExpiration: s.trackExpiration
            });
            self.itemList.push(obj);
        });

        self.calculateTotalItem();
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
        this.updateSubitemsQty(item);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();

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
    getDeliveryItem() {
        if (this.model.receiveFrom == 16) return;
        if (this.model.invoiceItems.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 16;
                        this. model.invoiceItems = [];
                        this.clearSelected();
                        this.getDeliveryList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 16;
            this. model.invoiceItems = [];
            this.clearSelected();
            this.getDeliveryList();
        }
    }

//vd
    getDeliveryList(event?: LazyLoadEvent) {
        this.loading = true;
        this.disableItem = true;
        this.deliveryInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorIssue, event);
        this.deliveryInput.skipCount = this.deliveryInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorIssue, event);

        this._deliveryScheduleService.getDeliveryShcedules(
            this.customers,
            this.locationIds,
            this.deliveryInput.filter,
            this.deliveryInput.sorting,
            this.deliveryInput.maxResultCount,
            this.deliveryInput.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.deliveryscheduleListItem = x.items;
            this.deliveryScheduleHeaderList = x.items;
            this.refreshDelivery();
            this.totalItemIssue = x.totalCount;
        });
    }
    refreshDelivery() {
        this.deliveryscheduleListItem = this.deliveryScheduleHeaderList ? this.deliveryScheduleHeaderList.filter(f => !this.model.customerId || this.model.customerId == f.customerId) : [];
    }
    viewDelivery(id :string){
        this.viewDeliverySheduleItemModel.showFromInvoice(id);
    }

    addItemFromDelivery(id: string) {
        this.loading = true;
        this.model.total = 0;
        this._deliveryScheduleService.getItemDeliverySchedules(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                x.items.map(y => {
                    let POObj = DeliveryItemSummaryOut.fromJS({
                        id: y.id,
                        itemId: y.itemId,
                        item: y.item,
                        qty: y.qty,
                        saleOrderItemId: y.saleOrderItemId,
                        description : y.description,
                        remain: y.remain
                    });

                    let obj = UpdateInvoiceItemInput.fromJS({
                        id: null,
                        deliveryNo: x.deliveryNo,
                        deliveryReference: x.reference,
                        //orderItemId: y.saleOrderItemId, //must not have saleOrderItemId
                        orderNumber: y.saleOrderNumber,
                        orderReference: y.saleOrderNumber,
                        //saleOrderId: y.saleOrderId, //must not have saleOrderId
                        itemId: y.itemId,
                        deliveryScheduleItem : POObj,
                        deliveryId : x.id,
                        item: ItemSummaryDetailOutput.fromJS({
                            itemTypeId: y.item.itemTypeId,
                            id: y.item.id,
                            itemName: y.item.itemName,
                            itemCode: y.item.itemCode,
                            inventoryAccount: y.item.inventoryAccount,
                            inventoryAccountId: y.item.inventoryAccountId,
                            purchaseAccount: y.item.purchaseAccount,
                            purchaseAccountId: y.item.purchaseAccountId,
                            purchaseTax: y.item.purchaseTax,
                            salePrice: y.item.salePrice,
                            purchaseTaxId: y.item.purchaseTaxId,
                            saleAccount: y.item.saleAccount,
                            saleAccountId: y.item.saleAccountId,
                            saleTax: y.item.saleTax,
                            qtyOnHand: y.item.qtyOnHand,
                            saleTaxId: y.item.saleTaxId,
                           
                        }),
                        description: y.description,                      
                        qtyOnHand: y.item.qtyOnHand,                   
                        qty: y.remain,      
                        unitCost: y.price,
                        discountRate: 0,            
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        purchaseAccountId: y.item.purchaseAccountId,
                        purchaseAccount: y.item.purchaseAccount,
                        invoiceItemId: null,
                        remain: y.remain,   
                        deliveryScheduleItemId: y.id, //must have deliveryScheduleItemId
                        deliveryScheduleId : x.id,                     
                        total: 0,
                        displayInventoryAccount: true,
                        taxId: y.item.saleTaxId,
                        tax: y.item.saleTax,                  
                        orginalQtyFromDeliverySchedule: y.remain,
                        itemName: y.item.itemName,                    
                        accountId: y.item.saleAccountId,
                        account: y.item.saleAccount,
                        multiCurrencyTotal: 0,
                        multiCurrencyUnitCost: 0,
                        useBatchNo: y.item.useBatchNo,
                        trackSerial: y.item.trackSerial,
                        trackExpiration: y.item.trackExpiration
                    });
                    this.itemList.push(obj);               

                });
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];          
                this.model.customerId = x.customerId;
                this.disableItem = true;             
                this.model.accountId = x.customer.account.id;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                this.customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId
                });
                this.customers = [x.customerId];
                this.customerCombo.addItem(this.customerObj);  
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();      
                this.refreshDelivery();
            }
            );
    }

    editExchangeRate() {
        let modalRef = this.modalService.show(
            EditExchangeRateDialogComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: this.model.exchangeRate,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result: GetExchangeRateDto) => {
            if (result) {
                if (!this.model.exchangeRate) {
                    this.model.exchangeRate = new GetExchangeRateDto(result);
                }
                else {
                    this.model.exchangeRate.bid = result.bid;
                    this.model.exchangeRate.ask = result.ask;
                }
            }
        });
    }

}

export class UpdateInvoiceItemInput extends CreateOrUpdateInvoiceItemInput {
    remain: number;
    originalQty: number;
    orginalQtyFromSaleOrder: number;
    init(data?: any) {
        if (data) {
            super.init(data);
            this.creationTime = data["creationTime"] ? moment(data["creationTime"].toString()) : <any>undefined;
            this.id = data["id"];
            this.remain = data["remain"];
            this.originalQty = data["originalQty"];
            this.orginalQtyFromSaleOrder = data["orginalQtyFromSaleOrder"];
            this.orderNumber = data["orderNumber"];
            this.orderReference = data["orderReference"];
            this.orderItemId = data["orderItemId"];
            this.saleOrderId = data["saleOrderId"];
            this.saleOrderItem = data["saleOrderItem"] ? SaleOrderItemSummaryOut.fromJS(data["saleOrderItem"]) : <any>undefined;
            this.isItemIssue = data["isItemIssue"];
            this.itemId = data["itemId"];
            this.item = data["item"];
            this.description = data["description"];
            this.taxId = data["taxId"];
            this.tax = data["tax"] ? TaxSummaryOutput.fromJS(data["tax"]) : <any>undefined;
            this.qty = data["qty"];
            this.unitCost = data["unitCost"];
            this.discountRate = data["discountRate"];
            this.total = data["total"];
            this.accountId = data["accountId"];
            this.account = data["account"] ? ChartAccountSummaryOutput.fromJS(data["account"]) : <any>undefined;
            this.itemIssueId = data["itemIssueId"];
            this.lotId = data["lotId"];
            this.lotDetail = data["lotDetail"] ? LotSummaryOutput.fromJS(data["lotDetail"]) : <any>undefined;

            this.multiCurrencyUnitCost = data["multiCurrencyUnitCost"];
            this.multiCurrencyTotal = data["multiCurrencyTotal"];
            this.key = data["key"];
            this.parentId = data["parentId"];
            this.displayInventoryAccount = data["displayInventoryAccount"];
            this.display = data["display"];
        }
    }

    static fromJS(data: any): UpdateInvoiceItemInput {
        let result = new UpdateInvoiceItemInput();
        result.init(data);
        return result;
    }

}


