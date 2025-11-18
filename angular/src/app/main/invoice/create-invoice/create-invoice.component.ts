import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    SaleOrderServiceProxy, InvoiceSaleServiceProxy, CAddress as Address, SaleOrderHeaderOutput,
    CreateOrUpdateInvoiceItemInput, CreateInvoiceInput, GetSaleOrderListInput,
    ItemIssueServiceProxy,  GetListItemReceiptInput, ChartAccountDetailOutput, ItemGetListOutput,
    ItemIssueSummaryOutput, SaleOrderItemSummaryOut, ItemServiceProxy, CustomerSummaryDetailOutput,
    MultiCurrencyDetailOutput, ItemIdsListInput, ItemSummaryDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, SaleOrderItemFroInvoiceDto, GetSubitemInput, GetItemListInputFindFilterType, CreateOrUpdateExchangeInput, ExChangeServiceProxy,
    DeliveryScheduleServiceProxy,
    GetListInvoiceInput,
    DeliveryScheduleHeaderOutput,
    DeliveryItemSummaryOut,
    GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { InvoiceEditItemPopupComponent } from '@app/main/invoice/edit-item-popup/edit-item-popup.component';
import { ViewItemIssueComponent } from '@app/main/invoice/view-item-issue/view-item-issue.component';
import { ViewSaleOrderPopupComponent } from '@app/main/invoice/view-sale-order-popup/view-sale-order-popup.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { AppConsts } from '@shared/AppConsts';
import { PrintInvoiceComponent } from '../print-invoice/print-invoice.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from 'ngx-bootstrap';
import { EditSaleOrderItemPopupComponent } from '../edit-sale-order-item-popup/edit-sale-order-item-popup.component';
import { EditInvoiceSubitemsPopupComponent } from '../edit-invoice-subitems-popup/edit-invoice-subitems-popup.component';
import { Guid } from '@node_modules/guid-typescript';
import { ImportInvoiceItemPopupComponent } from '../import-invoice-item-popup/import-invoice-item-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { ItemListDetailCustomDto } from '../../dto/ItemList';
import { FindBatchNoComponent } from '../../batch-no/find-batch-no.component';
import { BrowseItemForIssueComponent } from '@app/main/item-issues/browse-item-for-issue/browse-item-for-issue.component';
import { ViewDeliverySchedulePopupComponent } from '../view-delivery-schedule-popup/view-delivery-schedule-popup.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
@Component({
    selector: 'app-create-invoice',
    templateUrl: './create-invoice.component.html',
    styleUrls: ['./../invoice.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateInvoiceComponent extends PdfPreviewComponentBase implements OnInit {
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('paginatorIssue') paginatorIssue: Paginator;
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('chartOfAccountInfo') chartOfAccountInfo: ChartAccountComboComponent;
    @ViewChild('invoiceEditItem') editModal: InvoiceEditItemPopupComponent;
    @ViewChild('viewOrderItem') viewOrderModal: ViewSaleOrderPopupComponent;
    /*@ViewChild('viewInvoicePrint') viewInvoicePrint: PrintInvoiceComponent;*/
    @ViewChild('viewItemIssueModal') viewItemIssueModal: ViewItemIssueComponent;
    status: string = this.l("Publish");
    chartOfAccountObj: ChartAccountCombo;
    isFilterItemType: boolean = false;
    customerObj: CustomerSummaryDetailOutput;
    isSubmitted: boolean = false;
    hide: boolean = false;
    moreSetting: boolean = false;
    loading: boolean = false;
    errorList = [];
    disableCheckboxConvert: boolean;
    errorValidationList = [];
    saving: boolean = false;   
    date: Date = new Date();
    dueDate: Date = new Date();
    etd: Date = new Date();
    customers: Array<string>;
    activeTap: number;
    locationId: number;
    locationIds: any;
    disableItem: boolean = false;
    disabledCustomer: boolean = false;
    classId: string = "";
    itemObj: any;
    itemId: string;
    index: number;
    qty: number;
    oldMultiCurrencyId: number;
    multicurrencyIds: any;
    Iscurrency: boolean = false;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    itemReceiptInput: GetListItemReceiptInput;
    //itemList: ItemListDetailCustom[];
    model: CreateInvoiceInput;
    saleOrderInput: GetSaleOrderListInput;
    itemIssueListItem: ItemIssueSummaryOutput[];
    saleOrderBalanceItemList: SaleOrderHeaderOutput[];
    deliveryInput: GetListInvoiceInput;
    chartOfAccountId: string;
    accountId: string;
    lotObj: any;
    accountObj: ChartAccountDetailOutput;
    issuingDate: Date;
    disableAutoConvert: boolean;
    canEditQty: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditQty)
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.chooseAccounts);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.editExchangeRate);
    canItemIssue: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canItemIssue);
    canSaleOrder: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSaleOrder);
    canDelivery: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canDelivery) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canDelivery);
    isAutoSequence: boolean = false;
    requireReference: boolean;
    totalItemSaleOrder: number;
    totalItemIssue: number;
    hideMultiCurrency: boolean;
    filePath: string;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    @ViewChild('viewDeliverySheduleItem') viewDeliverySheduleItemModel: ViewDeliverySchedulePopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");

    deliveryscheduleListItem: DeliveryScheduleHeaderOutput[];
    deliveryScheduleHeaderList : DeliveryScheduleHeaderOutput[];
    disabledSaleType: boolean;
    constructor(
        injector: Injector,
        private _saleOrderService: SaleOrderServiceProxy,
        private _itemIssueService: ItemIssueServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private _invoiceService: InvoiceSaleServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _deliveryScheduleService: DeliveryScheduleServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewInvoice") + this.corarlApp);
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
        for (let i of this.model.invoiceItems) {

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

    updateStatus(status) {
        this.model.status = status;
    }

    transactionsaleSelectedTypeChange(id) {
        this.model.transactionTypeId = id;
    }

    ngOnInit() {
        this.customerObj = new CustomerSummaryDetailOutput();
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [7];
        this.getLockTransaction();     
    }

    referenceSameAsGoodsMovement(): boolean {
        return this.model.receiveFrom != 3 ||
            this.appSession.tenant.invoiceSetting == undefined ||
            this.appSession.tenant.invoiceSetting.referenceSameAsGoodsMovement;
    }

    lotSelectedChange(params) {
        this.lotObj = params;
    }
    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;      
        let requireReference = true;
        this.confirm(this.model);
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && requireReference &&
            this.model.accountId && this.model.customerId && this.model.invoiceItems.length > 0 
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
                    includeService : true,
                    isFilterAverageCost : this.model.convertToItemIssue,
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
                }
                else
                {
                    this.isValidate = false;
                }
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
        this.deliveryscheduleListItem = Array< DeliveryScheduleHeaderOutput>();
        this.deliveryScheduleHeaderList = Array< DeliveryScheduleHeaderOutput>()
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 8;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        if (this.IsMultiCurrency) {

            this.multiCurrencyId = String(this.appSession.tenant.currencyId);
            this.symbolMultiCurrrency = this.currency;
            this.hideMultiCurrency = true;
        }
        this.multicurrencyIds = this.multiCurrencyId ? [this.multiCurrencyId] : [];
        this.requireReference = checkerAutoNo.requireReference;
        this.qty = 1;
        this.model = new CreateInvoiceInput();
        this.model.reference = "";
        this.model.itemIssueReference = "";
        this.model.invoiceItems = [];
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.itemIssueListItem = Array<ItemIssueSummaryOutput>();
        this.saleOrderBalanceItemList = Array<SaleOrderHeaderOutput>();
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.customers = [];
        this.activeTap = 0;
        this.model.status = 2;
        this.status = this.l("Publish");
        this.model.total = 0;
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.saleOrderInput = new GetSaleOrderListInput();
        this.deliveryInput = new GetListInvoiceInput();
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.issuingDate = new Date();
        this.classId = String(this.appSession.tenant.classId);
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];
        this.disableAutoConvert = this.appSession.tenant.autoPostBill;
        if (this.disableAutoConvert == true) {
            this.model.convertToItemIssue = true;
        }
    }

    autoInventory() {
        if (this.model.convertToItemIssue) {
            this.itemCombo.isFilterAverageCost = true;
            this.itemCombo.isShowAvg = true;
            //this.itemCombo.isHasBalance = true;
        } else {
            this.itemCombo.isFilterAverageCost = false;
            this.itemCombo.isShowAvg = false;
            //this.itemCombo.isHasBalance = false;
        }


        if (this.model.receiveFrom == 3 && this.canEditQty) {
            this.itemCombo.isFilterItemType = false;
            this.itemCombo.isFilterAverageCost = false;
            this.itemCombo.isShowAvg = false;
        }

        this.itemCombo.includeService = true;//take service
        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    /*********************************************************
     * @param number: 0 for item infor, 1 for account info
     * @todo implement below 
     *********************************************************/
    switchAccount(number: number) {
        if (this.activeTap == number) return;
        if (this.model.invoiceItems.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherTap'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.activeTap = number;
                        //this.staticTabs.tabs[number].active = true;
                        this.model.invoiceItems = [];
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

    selectedAccount(params) {
        this.accountObj = params instanceof Object ? params.item : null;
    }

    addAccount() {
        if (!this.accountObj || !this.accountObj.accountName) return;
        let obj = CreateOrUpdateInvoiceItemInput.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            //saleOrder: SaleOrderDetailOutput,
            //itemId: this.accountObj.id,
            //item: this.accountObj,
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
        });
        this.model.invoiceItems.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        this.accountObj = new ChartAccountDetailOutput();
        this.accountId = "";
        this.chartOfAccountInfo.clearSelected();
    }

    getListSaleOrderItem() {
        this.disableItem = true;
        this.disabledSaleType = true;
        if (this.model.receiveFrom == 2) return;
        if (this.model.invoiceItems.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 2;
                        this.activeTap = 0;
                        this.model.invoiceItems = [];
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
            this.model.invoiceItems = [];
            this.getSaleOrderListItem();
            this.autoInventory();
        }
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getSaleOrderListItem(event?: LazyLoadEvent) {       
        this.loading = true;
        this.saleOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.saleOrderInput.skipCount = this.saleOrderInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);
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

    filterSaleOrderByCustomer(): SaleOrderHeaderOutput[] {
        if (this.model.invoiceItems && this.model.invoiceItems.length > 0 && this.customerObj && this.customerObj.id && this.saleOrderBalanceItemList)
            return this.saleOrderBalanceItemList.filter(f => f.customerId == this.customerObj.id);

        return this.saleOrderBalanceItemList;
    }

    getListIssueItem() {
        this.disableItem = false;
        this.disabledSaleType = false;
        if (this.model.receiveFrom == 3) return;
        if (this.model.invoiceItems.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 3;
                        this.activeTap = 0;
                        this.clearSelected();
                       
                        this.model.invoiceItems = [];
                        this.getItemIssueList();

                        if (this.canEditQty) {
                            this.itemCombo.isFilterItemType = false;
                            this.itemCombo.isFilterAverageCost = true;
                            this.itemCombo.isShowAvg = true;
                        }

                        this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
                    }
                }
            );
        }
        else
        {
            this.model.receiveFrom = 3;
            this.activeTap = 0;
            this.model.invoiceItems = [];
            this.clearSelected();
            this.getItemIssueList();

            if (this.canEditQty) {
                this.itemCombo.isFilterItemType = false;
                this.itemCombo.isFilterAverageCost = true;
                this.itemCombo.isShowAvg = true;
            }

            this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
        }

    }

    getItemIssueList(event?: LazyLoadEvent) {
        this.loading = true;
        this.disableItem = false;
        this.disabledSaleType = true;
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorIssue, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorIssue, event);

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

    clearItem() {
        this.disableItem = false;
        this.disabledSaleType = false;
        if (this.model.receiveFrom == 1) return;
        if (this.model.invoiceItems.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.model.invoiceItems = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.model.invoiceItems = [];
            this.clearSelected();
        }
        this.autoInventory();
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    journalSelected($event) {
        this.status = $event;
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
            if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.accountId = params.obj.account ? params.obj.account.id : "";           
        } else {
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

    addSubitems(invoiceItem: CreateOrUpdateInvoiceItemInput) {
        this.loading = true;

        let input = new GetSubitemInput();
        input.pernetId = invoiceItem.itemId;
        input.locationId = this.locationId;
        input.getStockBalance = this.model.convertToItemIssue || this.model.receiveFrom == 3;
        input.date = moment(this.date);
        input.qty = this.qty;

        this._itemService.getSubitems(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                result.items.map(s => {
                    let subItem = this.initInvoiceItem(s, this.trimRoundValue(s.qty * invoiceItem.qty));
                    subItem.parentId = invoiceItem.key;
                    subItem.display = invoiceItem.item.showSubItems;
                    subItem['subitemQty'] = s.qty;
                    this.model.invoiceItems.push(subItem);
                });
            }, err => {
                this.model.invoiceItems = this.model.invoiceItems.filter(f => f.key != invoiceItem.key);
            });
    }


    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/
    addItem(params: ItemGetListOutput) {
        if (!params) return;

        let obj = this.initInvoiceItem(params, this.qty);                
        this.model.invoiceItems.push(obj);
        this.calculateTotalItem();
       
        this.itemId = null;
        this.itemObj = null;
        this.qty = 1;

        if (params.itemType.name == "Assembly") {
            obj.key = Guid.create().toString();
            this.addSubitems(obj);
        }
    }

    initInvoiceItem(params, qty: number): CreateOrUpdateInvoiceItemInput {
        
        let accId = params.saleAccountId;
        let acc = params.saleAccount;

        let obj = CreateOrUpdateInvoiceItemInput.fromJS({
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
                showSubItems: params.showSubItems,
                useBatchNo: params.useBatchNo,
                trackSerial: params.trackSerial,
                trackExpiration: params.trackExpiration
            }),
            description: "",
            taxId: params.saleTaxId,
            tax: params.saleTax,
            qty: qty,
            unitCost: params.salePrice ? params.salePrice : 0,
            multiCurrencyUnitCost: 0,
            discountRate: 0,
            total: qty * params.salePrice,
            accountId: accId,
            account: acc,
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
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount,(params.itemIssueId && !this.canEditQty), params.orderNumber ? true : false, this.symbolMultiCurrrency, this.IsMultiCurrency, this.locationId, this.model.useExchangeRate);
        this.index = index;
    }

    updateItem(params: CreateOrUpdateInvoiceItemInput, index) {
        let obj = CreateOrUpdateInvoiceItemInput.fromJS({
            id: params.id,
            orderNumber: params.orderNumber,
            deliveryNo : params.deliveryNo,
            deliveryReference : params.deliveryReference,
            deliveryScheduleItemId : params.deliveryScheduleItemId,
            deliveryId : params.deliveryId,
            orderItemId: params.orderItemId,
            saleOrderItem: params.saleOrderItem,
            saleOrder: params.saleOrder,
            saleOrderId: params.saleOrderId,
            orginalQtyFromDeliverySchedule: params.orginalQtyFromDeliverySchedule,
            itemId: params.itemId,
            item: params.item,
            description: params.description,
            taxId: params.taxId,
            tax: params.tax,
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
            lotId: params.lotId,
            lotDetail: params.lotDetail,
            key: params.key,
            parentId: params.parentId,
            displayInventoryAccount: params.displayInventoryAccount,
            useBatchNo: params.useBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration,
            itemBatchNos: params.itemBatchNos
        });
        //console.log(obj);
        this.model.invoiceItems[this.index] = obj;
        this.updateSubitemsQty(obj);

        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }

    deleteItem(index: number) {
        let invoiceItem = this.model.invoiceItems[index];
        let key = invoiceItem.key;
        this.model.invoiceItems.splice(index, 1);

        if (key) {
            this.model.invoiceItems = this.model.invoiceItems.filter(s => !s.parentId || s.parentId !== key);
        }

        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        if (this.model.invoiceItems.length == 0) {
            this.disabledCustomer = false;
            this.hide = false;
        }
    }

    private calculateTotalItem() {
        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.model.invoiceItems) {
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
        for (let i of this.model.invoiceItems) {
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

    checkNumber(params): number {
        if (!params.purchaseOrderItem) return;
        if (params.purchaseOrderItem.totalBillQty == 0) {
            let v = (params.purchaseOrderItem.unit - (params.purchaseOrderItem.totalReceiptBillQty + params.purchaseOrderItem.totalReceiptQty)) - params.purchaseOrderItem.totalBillQty;
            return v;
        } else {
            let v = params.purchaseOrderItem.unit - (params.purchaseOrderItem.totalReceiptBillQty + params.purchaseOrderItem.totalReceiptQty);
            return v;
        }
    }

    addItemFromSaleOrder(id: string) {
        this.loading = true;
        this.disableItem = true;
        this.disabledSaleType = true;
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
                        remain: y.remain,
                        multiCurrencyTotal: y.multiCurrencyTotal,
                        multiCurrencyUnitCost: y.multiCurrencyUnitCost,

                    });
                    let accId, acc;
                    if (y.item.inventoryAccountId) {
                        accId = y.item.inventoryAccountId;// this.appSession.tenant.transitAccountId;
                        acc = y.item.inventoryAccount;//this.appSession.tenant.transitAccount;
                    } else {
                        accId = y.item.purchaseAccountId;
                        acc = y.item.purchaseAccount;
                    }
                    let obj = CreateOrUpdateInvoiceItemInput.fromJS({
                        id: y.id,
                        orderItemId: y.id,
                        orderNumber: x.orderNumber,
                        orderReference: x.reference,
                        saleOrderId: x.id,
                        saleOrder: orderItem,
                        saleOrderItem: orderItem,
                        itemIssueId: null,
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
                            saleTaxId: y.item.saleTaxId,
                           
                        }),
                        description: y.description,
                        taxId: y.item.saleTaxId,
                        tax: y.item.saleTax,
                        qty: y.remain,
                        orginalQtyFromSaleOrder: y.remain,
                        itemName: y.item.itemName,
                        multiCurrencyTotal: y.multiCurrencyTotal,
                        multiCurrencyUnitCost: y.multiCurrencyUnitCost,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate,
                        total: y.total,
                        accountId: y.item.saleAccountId,
                        account: y.item.saleAccount,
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
                            this.model.invoiceItems.push(obj);
                        }
                    }
                    else {
                        this.model.invoiceItems.push(obj);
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
                this.model.transactionTypeId = x.saleTransactionTypeId;               
            }
        );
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
                        saleOrderItemId : y.saleOrderItemId,
                        description : y.description,
                        remain: y.remain
                    });

                    let obj = CreateOrUpdateInvoiceItemInput.fromJS({
                        id: null,
                        deliveryNo: x.deliveryNo,
                        deliveryReference : x.reference,
                        //orderItemId: y.saleOrderItemId, //must not has saleOrderItemId
                        orderNumber: y.saleOrderNumber,
                        orderReference: y.saleOrderNumber,
                        //saleOrderId: y.saleOrderId,  //must not has saleOrderId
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
                        deliveryScheduleItemId: y.id, //must has this deliveryScheduleItemId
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
                    this.model.invoiceItems.push(obj);               

                });
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];          
                this.model.customerId = x.customerId;
                this.disableItem = true;
                this.disabledSaleType = false;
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



    addItemFromItemIssue(id: string) {
       
        this.loading = true;
        this._itemIssueService.getItemIssueItems(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model.itemIssueId = x.id;
                this.date = new Date(x.date.toString());
                this.etd = new Date(x.date.toString());
                this.dueDate = new Date(x.date.toString());
                this.issuingDate = new Date(x.date.toString());
                this.model.reference = this.referenceSameAsGoodsMovement() ? x.reference : "";;
                this.model.itemIssueReference = x.reference;
                this.model.transactionTypeId = x.transactionSaleTypeId;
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
                        unitCost: y.item.salePrice ? y.item.salePrice : 0,
                        discountRate: y.discountRate * 100
                    });
                    let obj = CreateOrUpdateInvoiceItemInput.fromJS({
                        id: y.id,
                        deliveryNo: y.deliveryNo,
                        deliveryReference: y.deliveryReference,
                        orderNumber: y.saleOrderNumber,
                        orderReference: y.saleOrderReference,
                        saleOrderItem: orderItem,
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
                        //saleOrderId: y.saleOrderId, //must not has saleOrderId
                        //orderItemId: y.saleOrderItemId, //must not has saleOrderItemId
                        description: y.description,
                        taxId: y.item.saleTaxId,
                        tax: y.item.saleTax,
                        qty: y.qty,
                        multiCurrencyTotal: y.multiCurrencyUnitCost,
                        multiCurrencyUnitCost: y.multiCurrencyTotal,
                        unitCost: y.saleOrderItem ? y.saleOrderItem.unitCost : y.item.salePrice ? y.item.salePrice : y.unitCost,
                        discountRate: y.discountRate,
                        total: y.total,
                        accountId: y.item.saleAccountId,
                        account: y.item.saleAccount,
                        isItemIssue: true,
                        lotId: y.fromLotId,
                        lotDetail: y.fromLotDetail,
                        orginalQtyFromSaleOrder: 0,
                        displayInventoryAccount: true,
                        useBatchNo: y.useBatchNo || y.item.useBatchNo,
                        itemBatchNos: y.itemBatchNos,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });
                    
                    this.model.invoiceItems.push(obj);
                });
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();
                this.disabledCustomer = true;
                this.disableItem = false;
                this.disabledSaleType = true;
                this.model.customerId = x.customerId;
                this.customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId
                });
                this.customerCombo.addItem(this.customerObj);
                //this.model.customerId = x.customerId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                //this.classId = String(x.classId);
                //this.locationId = String(x.locationId);
                this.model.accountId = x.customer.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);
                               
            }
        );
    }

    getMultiCurrencyChangeObj(params) {
        this.hideMultiCurrency = false;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;
        if (this.currency == params.obj.code) {
            this.Iscurrency = false;
            this.hideMultiCurrency = true;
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

    clearSelected() {
        this.disableCheckboxConvert = false; 
        this.disabledCustomer = false;
        this.hide = false;
        this.itemId = null;
       // this.disableItem = false;
       // this.customers = [];
       // this.model.customerId = null;
       // this.model.accountId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.tax = 0;
        this.model.subTotal = 0;
        this.oldMultiCurrencyId = null;
        this.model.itemIssueId = null;        
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);//refresh combo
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
        this.dueDate = this.date;
        this.etd = this.date;
        this.itemCombo.filterItem("", date);
        if (this.model.receiveFrom != 3) this.issuingDate = date;

        if (this.showExchangeRate) this.getExchange();
    }


    updateSubitemsQty(invoiceItem: CreateOrUpdateInvoiceItemInput) {
        if (invoiceItem.key) {
            this.model.invoiceItems.filter(s => s.parentId == invoiceItem.key).map(i => { i.qty = this.trimRoundValue(i['subitemQty'] * invoiceItem.qty) });
        }
    }

    locationChange(id, callBack?: Function, params?: any) {
        if (this.activeTap == 0) {
            //remove assembly items
            this.model.invoiceItems = this.model.invoiceItems.filter(s => !s.key && !s.parentId);

            this.model.customerId = undefined;
            this.locationIds = [id];
            let itemInput = new ItemIdsListInput();
            itemInput.date = moment(this.date);
            itemInput.locations = this.locationIds;
            itemInput.itemIds = [];
            this.model.invoiceItems.map(x => {
                x.lotId = null;
                itemInput.itemIds.push(x.itemId);
            });
            //if (this.model.receiveFrom == 2) {
            //    this.getSaleOrderListItem();
            //} else if (this.model.receiveFrom == 3) {
            //    this.getItemIssueList();
            //}
            setTimeout(() => {
                this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
                this.customerCombo.filterCustomer("");
            }, 10);
            this._itemService.checkItemExist(itemInput)
                .subscribe(x => {
                    let existItem = [];
                    x.forEach(x => {
                        var index = this.model.invoiceItems.findIndex(t => t.itemId === x.id);
                        if (index >= 0) {
                            existItem.push(this.model.invoiceItems[index]);
                        }
                    });
                    this.model.invoiceItems = existItem;

                    if (callBack) callBack(params, this);
                });
        }
    }

    onEtdChange(date: Date) {
        if (!date) return;
        if (this.etd < this.date) {
            this.date = this.etd;
            this.onDateChangedInvoiceDate(date);
        }
    }

    onDateChangedReceivingDate(date: Date) {
        if (date < this.date) {
            this.date = date;
            this.onDateChangedInvoiceDate(date);
        }
    }

    viewOrder(id: string) {
        this.viewOrderModal.showFromInvoice(id);
    }

    viewItemIssue(id: string) {
        this.viewItemIssueModal.show(id, this.canSeePrice);
    }

    private savePrint(form: NgForm) {
        if (this.validateExchangeRate()) return;

        this.loading = true;

        this.calculateExchange();
        this.setValue();
        this._invoiceService.createAndPrint(this.model)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.reset(form);
                this.filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                /*this.viewInvoicePrint.show(this.filePath);*/
                this.showPreview(this.filePath);
            });
    }

    private setValue() {
        this.model.multiCurrencyId = Number(this.multiCurrencyId);
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.date = moment(this.toUTCDate(this.date));
        this.model.dueDate = moment(this.toUTCDate(this.dueDate));
        this.model.etd = moment(this.toUTCDate(this.etd));
        this.model.invoiceItems = this.model.invoiceItems.map(x => {
            x.discountRate = x.discountRate / 100;
            x.multiCurrencyTotal = x.multiCurrencyTotal;
            x.multiCurrencyUnitCost = x.multiCurrencyUnitCost;
            return x;
        })
        this.model.issuingDate = moment(this.toUTCDate(this.issuingDate));
    }

    private save(form, bool: boolean): void {
        if (this.validateExchangeRate()) return;

        this.loading = true;

        this.setValue();

        this.calculateExchange();

        this._invoiceService.create(this.model)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }

    onSubmit(form: NgForm, bool: boolean, print = false) {
       
        this.isSubmitted = true;      
        let requireReference = true;
        
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && requireReference &&
            this.model.accountId && this.model.customerId && this.model.invoiceItems.length > 0 
        ) {
            this.confirm(this.model);
            if(this.isValidate == false)
              {
                if (print) {
                    this.savePrint(form);
                } else {
                
                    this.save(form, bool);
                }
              }
        } else {
            this.scrollTop(); 
        }
    }
    

    deleteAllItem() {
        this.oldMultiCurrencyId = null;
        this.model.invoiceItems = [];
        this.hide = false;
        this.disabledCustomer = false;
       // this.disableItem = false;
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
    }

    private reset(form: NgForm) {
        form.reset();
        if (this.activeTap != 1)
        {
            this.itemCombo.filterItem("", this.date);
            this.disableCheckboxConvert = false;
        }
        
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

    get hasOrder(): boolean {
        return this.model.invoiceItems && this.model.invoiceItems.find(s => s.orderNumber != undefined || s.orderNumber != '') != undefined;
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


            let orderItem =  SaleOrderItemSummaryOut.fromJS({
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
                    itemList: this.model.invoiceItems,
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
            this.model.invoiceItems = list.map(x => {
                let obj = CreateOrUpdateInvoiceItemInput.fromJS({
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
                    useBatch: x.useBatchNo,
                    trackSerial: x.trackSerial,
                    trackExpiration: x.trackExpiration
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
        return this.model  && (this.model.convertToItemIssue || this.model.receiveFrom == 3) && this.model.invoiceItems && this.model.invoiceItems.find(s => s.useBatchNo == true) != undefined;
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
            let obj = CreateOrUpdateInvoiceItemInput.fromJS({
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
            self.model.invoiceItems.push(obj);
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
