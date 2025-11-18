import { Component, Injector, ViewChild, HostListener, OnInit, ChangeDetectorRef, Input, AfterViewInit } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, ItemGetListOutput, PropertyServiceProxy, GetItemListInputPOSFind, CreateOrUpdateInvoiceItemInput, ItemSummaryDetailOutput, CreatePOSInput, POSServiceProxy, GetPOSCategoryListInput, CreateReceivePaymentInput, PaymentMethodServiceProxy, GetPaymentMethodListInput, PaymentMethodDetailOutput, POSPaymentSummaryByPaymentMethodInput, CustomerServiceProxy, PagedResultDtoOfItemGetListOutput, ExChangeServiceProxy, CreateOrUpdateExchangeInput, ItemIssueServiceProxy, CustomerCreditDetailInput, CreateCustomerCreditInput, CustomerCreditServiceProxy, CAddress, ItemIssueSummaryOutput, POSStoreCreditPaymentInput, FilterType3, CreateOrUpdatePOSSettingInput, POSSettingServiceProxy, CardServiceProxy } from '@shared/service-proxies/service-proxies';
import { FilterOption } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { finalize, publish } from 'rxjs/operators';
import * as moment from 'moment';
import { strict } from 'assert';
import { AppConsts } from '@shared/AppConsts';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { POSCacheService } from '../shared/cache.service';
import { Title } from '@angular/platform-browser';
import { ViewPopupPointOfSaleComponent } from './view-popup-point-of-sale/view-popup-point-of-sale.component';
import { EditPopupPointOfSaleComponent } from './edit-products/edit-production-pos.component';
import { ViewPopupUnpaidInvoiceComponent } from './view-popup-unpaid-invoice/view-popup-unpaid-invoice.component';
import { SelectCustomerComponent } from './select-customer/select-customer.component';
import { embeddedViewEnd } from '../../../../node_modules/@angular/core/src/render3/instructions';
import { Event } from '../../../../node_modules/@angular/router';
import { SelectLocationComponent } from './select-location/select-location.component';
import { CreateCustomerPOSComponent } from './create-customer/create.component';
import { IfStmt } from '@angular/compiler';
import { ChartAccountCombo } from '../shared/chart-account-combo.component';
import { EditPopupItemSaleReturnComponent } from './edit-item-sale-return/edit-item-sale-return.component';
import { t } from '@angular/core/src/render3';
import { PopUpSaleReturnComponent } from './popup-list-sale-return/popup-list-sale-return.component';
import { EventEmitter } from 'events';
import { PopUpSaleReturnUnPaidComponent } from './popup-list-sale-return-unpaid/popup-list-sale-return-unpaid.component';
import { read } from 'fs';
import { EditItemBatchNoComponent } from '../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { FindBatchNoComponent } from '../batch-no/find-batch-no.component';
import { BsModalService } from '../../../../node_modules/ngx-bootstrap';
import { ScanCardComponent } from './scan-card/scan-cardcomponent';

@Component({
    selector: 'point-of-sale',
    templateUrl: './point-of-sale.component.html',
    styleUrls: ['./point-of-sale.component.css'],

    animations: [appModuleAnimation()]
})
export class POSComponent extends GalleryComponentBase implements OnInit, AfterViewInit {
    
    selectedPaymentMenthod: PaymentMethodDetailOutput;
    customerAccountId: string;
    customerId: string;
    customerName: string;
    isfilter: boolean = false;
    itemLists: Array<any> = [];
    itemListSaleReturns: Array<any> = [];
    filterItem: GetItemListInputPOSFind;
    filterItemSaleReturn: GetItemListInputPOSFind;
    filterProperty: GetPOSCategoryListInput;
    fitlerType: string;
    isPay: boolean;
    @ViewChild('dataTable') dataTable: Table;
    //@ViewChild('paginator') paginator: Paginator;
    paymentList: POSPaymentSummaryByPaymentMethodInput[] = [];
    paymentListCredit: POSStoreCreditPaymentInput[] = [];
    paymentListSaleReturn: POSPaymentSummaryByPaymentMethodInput[] = [];
    model: FilterOption;
    modelInvoice: CreatePOSInput;
    qty: number;
    @ViewChild('viewPopupPointOfSaleModal') viewPopupPointOfSaleModal: ViewPopupPointOfSaleComponent;
    @ViewChild('viewPopupSaleReturnModal') viewPopupSaleReturnModal: PopUpSaleReturnComponent;
    @ViewChild('viewPopupSaleReturnUnpaidModal') viewPopupSaleReturnUnpaidModal: PopUpSaleReturnUnPaidComponent;
    @ViewChild('ViewPopupUnpaidInvoiceModal') ViewPopupUnpaidInvoiceModal: ViewPopupUnpaidInvoiceComponent;
    @ViewChild('editPopupPointOfSaleModal') editPopupPointOfSaleModal: EditPopupPointOfSaleComponent;
    @ViewChild('editPopupSaleReturnModal') editPopupSaleReturnModal: EditPopupItemSaleReturnComponent;
    @ViewChild('selectCustomerModal') selectCustomerModal: SelectCustomerComponent;
    @ViewChild('scanCardHereModal') scanCardHereModal: ScanCardComponent;
    @ViewChild('selectLocationModal') selectLocationModal: SelectLocationComponent;
    @ViewChild('createModal') createCustomerModal: CreateCustomerPOSComponent;
    displayStatus: boolean = true;
    cache: any;
    innerHeightAdd: number;
    innerHeightAddSaleReturn: number;
    innerHeightList: number;
    id: any;
    sidebar: number;
    display: boolean = false;
    index: number;
    itembuttons: Array<any> = [];
    paymentMethods: PaymentMethodDetailOutput[];
    locations: any;
    locationId: number;
    classId: number;
    loading: boolean = false;
    currencyId: number;
    dispayCharge: number = 0;
    dispaySaleReturnCharge: number = 0;
    isCharge: boolean = false;
    locationName: string;
    canPrint: boolean = this.permission.isGranted(PermissionName.tenant.pos.print);
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.pos.create);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.pos.canSeePrice);
    canGet: boolean = this.permission.isGranted(PermissionName.tenant.pos.get);
    canCreateCustomer: boolean = this.permission.isGranted(PermissionName.tenant.pos.createCustomer);
    canlistcustomer: boolean = this.permission.isGranted(PermissionName.tenant.pos.getlistCustomer);
    canSetting: boolean = this.permission.isGranted(PermissionName.tenant.pos.getlistCustomer);

    saleReturn: boolean = this.permission.isGranted(PermissionName.tenant.pos.saleReturn);
    createSaleReturn: boolean = this.permission.isGranted(PermissionName.tenant.pos.createSaleReturn);
    getListSaleReturn: boolean = this.permission.isGranted(PermissionName.tenant.pos.getListSaleReturn);
    viewSaleReturn: boolean = this.permission.isGranted(PermissionName.tenant.pos.viewSaleReturn);
    getListSaleReturnUnpaid: boolean = this.permission.isGranted(PermissionName.tenant.pos.getListSaleReturnUnpaid);
    canPosSetting: boolean = this.permission.isGranted(PermissionName.tenant.pos.createPosSetting);
    canPOS: boolean = this.permission.isGranted(PermissionName.tenant.pos.pos);
    balance: number;
    balanceSaleReturn: number;
    exchaneModel: CreateOrUpdateExchangeInput;
    fromCurency: number;
    toCurrency: number;
    date: moment.Moment;
    symbolMultiCurrrency: string;
    exchangeRate: number;
    isRefund: boolean = false;
    multiCurrencySymbol: string;
    card: boolean = true;
    indexPage: number = 0;
    countLocation: number;
    cacheName: string = "pos-cache";
    ButtonTypes: any;
    isPOS: boolean = true;
    isCustomer: boolean = false;
    isSetting: boolean = false;
    isSaleReturn: boolean = false;
    receiveFrom: string;
    itemListsReceiptIssues: Array<any> = [];
    exceptId: string = "";
    selectedItems: any[] = [];
    symborCurrency: string;
    modelSaleReturn: CreateCustomerCreditInput;
    chartOfAccountObj: ChartAccountCombo;
    modelCard : CreateOrUpdatePOSSettingInput = new CreateOrUpdatePOSSettingInput();
    @Input() disableToDate: boolean = false;
    @Input() toDate: Date = new Date();
    @Input() fromDate: Date = new Date();
    @Input() disableFromDate: boolean = false;
    @Input() hideAsOfSelectDate: boolean = false;
    @Input() displayAsOfSelectDate: boolean = false;
    @Input() selectDefaultDateName: string;
    @Input() disableDateRageSelected: boolean = false;  
    dateLists: Array<any>;

    useBatchNo: boolean = this.appSession.tenant.useBatchNo;

    constructor(injector: Injector,
        private _itemService: ItemServiceProxy,
        private _posSeveivce: POSServiceProxy,
        private _propertyService: PropertyServiceProxy,
        private titleService: Title,
        private _paymenthodService: PaymentMethodServiceProxy,
        private _customerService: CustomerServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _cacheService: POSCacheService,
        private _itemIssueSaleService: ItemIssueServiceProxy,
        private _customerCreditService: CustomerCreditServiceProxy,
        private modalService: BsModalService,
        private _posSettingService : POSSettingServiceProxy,     
        private cdref: ChangeDetectorRef) {
        super(injector);
     
       
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
     
    }

    ngAfterViewInit(): void {
        this.titleService.setTitle(this.l("POS") + this.corarlApp);       
            
    }

    updateHeightContainerMulti() {
        setTimeout(() => {
            this.setMinHeightTable();
            let fullHeight = window.innerHeight - (this.defaultMaxHeightList);

            let listHeight = fullHeight - 5;

            this.innerHeightAdd = listHeight - (this.modelCard.useMemberCard ? 170 : 155);
            this.setMinHeightTable(".full-height", this.innerHeightAdd);

        }, 100);


    }

    updateHeightContainerMultiSaleReturn() {
        setTimeout(() => {
            this.setMinHeightTable();
            let fullHeight = window.innerHeight - (this.defaultMaxHeightList);

            let listHeight = fullHeight - 5;

            this.innerHeightAddSaleReturn = listHeight - 140;
            this.setMinHeightTable(".full-height", this.innerHeightAddSaleReturn);

        }, 100);


    }


    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 120;
        this.innerHeightList = this.innerHeight + 110;
        this.setMinHeightTable();
        if (this.isPOS) {
            this.updateHeightContainerMulti();
        } else if (this.isSaleReturn) {
            this.updateHeightContainerMultiSaleReturn();
        }


    }

    oldpos = 0;
    newpos = 0;
    isLoadMore: boolean = false;
    onScroll(event: any) {
        let element = event.target as HTMLDivElement;
        this.oldpos = element.scrollTop;
        let pos = Math.ceil(element.scrollTop + element.offsetHeight);
        let max = element.scrollHeight;
        if (pos >= max && this.newpos < this.oldpos) {
            if (!this.isLoadMore) {
                this.isLoadMore = true;
                setTimeout(() => { this.isLoadMore = false; }, 600);

                let isLastPage = (this.indexPage + 1) * this.maxResultCount >= this.primengTableHelper.totalRecordsCount;
                if (!this.primengTableHelper.isLoading && !isLastPage) {
                    this.indexPage++;
                    if (this.isPOS) {
                        this.refreshListItem(null, true);
                    } else {

                        this.refreshListIssuesales(null, true);


                    }

                }
            }
        }
        this.newpos = element.scrollTop;
    }

    bindVirtulaScrollEvent() {
        let div = document.querySelector(".virtual-scroll .ui-table-scrollable-body") as HTMLDivElement;
        if (!div) return;
        div.style.minHeight = div.style.maxHeight;
        div.addEventListener("scroll", (e) => {
            this.onScroll(e);
        });
    }

    public loadDataFirtPage(event: LazyLoadEvent) {
        if (this.indexPage == 0 && !this.primengTableHelper.isLoading) {
            this.getLists(event);
        }
    }


    ngOnInit() {
        this.ButtonTypes = [{ id: 1, name: this.l('POS'), icon: 'icon-POS', isSelect: this.isPOS, cancreate: this.canGet },
             { id: 2, name: this.l('SaleReturn'), icon: 'icon-Invoice', isSelect: this.isSaleReturn, cancreate: this.getListSaleReturn },   
             { id: 3, name: this.l('Customer'), icon: 'icon-m-customer', isSelect: this.isCustomer, cancreate: this.canlistcustomer },
             { id: 4, name: this.l('Setting'), icon: 'icon-settings', isSelect: this.isSetting, cancreate: this.canPosSetting }];
        this.paymentMethods = [];
        this.model = new FilterOption();
        this.modelInvoice = new CreatePOSInput();
        this.model.properties = [];

        if (this.appSession.tenant.defaultUserLocationId) {
            this.locationId = this.appSession.tenant.defaultUserLocationId;
            this.locationName = this.appSession.tenant.defaultUserLocation ? this.appSession.tenant.defaultUserLocation.locationName : "";
        }
        else {
            this.locationId = this.appSession.tenant.locationId;
            this.locationName = this.appSession.tenant.location ? this.appSession.tenant.location.locationName : "";
        }
      
        this.classId = this.appSession.tenant.classId;
        this.currencyId = this.appSession.tenant.currencyId;
        this.symborCurrency = this.appSession.tenant.posCurrency.symbol;
        this.locations = [this.locationId];
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 120;
        this.innerHeightList = this.innerHeight + 110;       
        this.filterItem = new GetItemListInputPOSFind();
        this.filterItemSaleReturn = new GetItemListInputPOSFind();
        this.filterProperty = new GetPOSCategoryListInput();
        this.filterItem.date = moment(this.toUTCDate(new Date));
        this.filterItem.locations = this.locations;
        this.filterItemSaleReturn.locations = this.locations;
        this.primengTableHelper.isLoading = true;
        this.getPropertyFilter();
        this.modelInvoice.subTotal = 0;
        this.modelInvoice.tax = 0;
        this.modelInvoice.total = 0;

        this.modelInvoice.multiCurrencyTotal = 0;
        this.modelInvoice.multiCurrencySubTotal = 0;
        this.modelInvoice.multiCurrencyTax = 0;
        this.countLocation = this.appSession.tenant.userLocations ? this.appSession.tenant.userLocations.length : 0;
        this.qty = 1;
        this.modelInvoice.invoiceItems = [];
        this.fitlerType = "Exact";
        this.exchaneModel = new CreateOrUpdateExchangeInput();
        this.symbolMultiCurrrency = this.appSession.tenant.posCurrency.code;
        this.multiCurrencySymbol = this.appSession.tenant.posCurrency.code;
        this.getExchange();
        this.balance = this.modelInvoice.multiCurrencyTotal;

        this.loadCache();
        this.maxResultCount = 25;

        this.getPaymentMethod();
        this.getdefaultCustomer();
        this.receiveFrom = this.l("None");
        this.modelSaleReturn = new CreateCustomerCreditInput;
        this.chartOfAccountObj = new ChartAccountCombo();
        this.modelSaleReturn.customerCreditDetail = [];

        this.selectDefaultDateName = 'asOf';

        this.selectDate({ value: this.selectDefaultDateName });
        this.model.fromDate = this.fromDate ? this.fromDate : new Date();
        this.model.toDate = this.toDate ? this.toDate : new Date();
        this.initDateRange();
        this.model.fromDate = new Date("1970-01-01");
        this.model.toDate = new Date();
        this.balanceSaleReturn = this.modelSaleReturn.multiCurrencyTotal;    
        this.getPOSSetting();    
      
        
    }


   
  

    loadCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.card = cache == undefined || cache == true;
    }

    setCache() {
        this._cacheService.setCache(this.cacheName, this.card);
    }

    selectedCustomerTypeId: number | undefined;

    getdefaultCustomer() {
        this._customerService.findDefault(this.locationId).subscribe((result) => {
            this.customerId = result.id;
            this.customerName = result.customerName;
            this.customerAccountId = result.accountId;
            this.selectedCustomerTypeId = result.customerTypeId;
            this.filterItem.customerTypes = [result.customerTypeId];
            this.filterItemSaleReturn.customerTypes = [result.customerTypeId];
            this.isWalkIn = result.isWalkIn;
            this.modelSaleReturn.accountId = result.accountId;
            if (this.isPOS) {
                this.getLists();
            } else {
                this.getlistsSaleReturn();
            }

        });
    }

  


    getExchange() {
        this.date = moment(new Date);
        this.fromCurency = this.appSession.tenant.posCurrencyId;
        this.toCurrency = this.appSession.tenant.currencyId;
        this._exchangeService.getExChangeCurrency(this.date, this.fromCurency, this.toCurrency)
            .subscribe((result) => {
                this.exchaneModel = result;
                this.exchangeRate = this.exchaneModel == undefined || this.exchaneModel.fromCurrencyId == this.exchaneModel.toCurrencyId ? 1 : this.exchaneModel.isInves ? 1 / this.exchaneModel.ask : this.exchaneModel.ask;
                return result;
            });
    }

    getPOSSetting(){
        this.loading = true;
        this._posSettingService.getDetail()
        .pipe(finalize(() => this.loading = false))
        .subscribe((result) => {
        if(result == null){
            this.modelCard.id = null;
            this.modelCard.useMemberCard = false;
            this.modelCard.allowSelectCustomer =false;
        }else{
            this.modelCard.id = result.id;
            this.modelCard.useMemberCard = result.useMemberCard;
            this.modelCard.allowSelectCustomer =result.allowSelectCustomer;
        }
        this.updateHeightContainerMulti();
        });
    }

    savePOSSetting(){
        this.loading = true;
        this._posSettingService.createOrUpdate(this.modelCard)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));              
            });
    }
    calculateTotalItem() {
        this.modelInvoice.subTotal = 0;
        this.modelInvoice.tax = 0;
        this.modelInvoice.total = 0;
        this.modelInvoice.multiCurrencySubTotal = 0;
        this.modelInvoice.multiCurrencyTax = 0;
        this.modelInvoice.multiCurrencyTotal = 0;

        for (let i of this.modelInvoice.invoiceItems) {

            let subTotal = this.trimRoundValue(i.qty * i.multiCurrencyUnitCost);
            let totaldiscount = this.trimRoundValue(subTotal * i.discountRate / 100);
            let total = subTotal - totaldiscount;
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = total * taxRate;

            i.multiCurrencyTotal = total;
            i.total = this.trimRoundValue(i.multiCurrencyTotal * this.exchangeRate);
            i.unitCost = this.trimRoundValueUnitCost(i.multiCurrencyUnitCost * this.exchangeRate);

            this.modelInvoice.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.modelInvoice.multiCurrencyTax += totalTaxRate;

            this.modelInvoice.subTotal += this.trimRoundValue(i.multiCurrencyTotal * this.exchangeRate);
            this.modelInvoice.tax += this.trimRoundValue(totalTaxRate * this.exchangeRate);
        }

        this.modelInvoice.multiCurrencyTotal = this.modelInvoice.multiCurrencySubTotal + this.modelInvoice.multiCurrencyTax;
        this.modelInvoice.total = this.modelInvoice.subTotal + this.modelInvoice.tax;
        this.balance = this.modelInvoice.multiCurrencyTotal - this.dispayCharge;
    }


    calculateTotalItemForSaleReturn() {
        this.modelSaleReturn.subTotal = 0;
        this.modelSaleReturn.tax = 0;
        this.modelSaleReturn.total = 0;
        this.modelSaleReturn.multiCurrencySubTotal = 0;
        this.modelSaleReturn.multiCurrencyTax = 0;
        this.modelSaleReturn.multiCurrencyTotal = 0;

        for (let i of this.modelSaleReturn.customerCreditDetail) {

            let subTotal = this.trimRoundValue(i.qty * i.multiCurrencyUnitCost);
            let totaldiscount = this.trimRoundValue(subTotal * i.discountRate / 100);
            let total = subTotal - totaldiscount;
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = total * taxRate;

            i.multiCurrencyTotal = total;
            i.total = this.trimRoundValue(i.multiCurrencyTotal * this.exchangeRate);
            i.unitCost = this.trimRoundValueUnitCost(i.multiCurrencyUnitCost * this.exchangeRate);

            this.modelSaleReturn.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.modelSaleReturn.multiCurrencyTax += totalTaxRate;

            this.modelSaleReturn.subTotal += this.trimRoundValue(i.multiCurrencyTotal * this.exchangeRate);
            this.modelSaleReturn.tax += this.trimRoundValue(totalTaxRate * this.exchangeRate);
        }

        this.modelSaleReturn.multiCurrencyTotal = this.modelSaleReturn.multiCurrencySubTotal + this.modelSaleReturn.multiCurrencyTax;
        this.modelSaleReturn.total = this.modelSaleReturn.subTotal + this.modelSaleReturn.tax;
        this.balanceSaleReturn = this.modelSaleReturn.multiCurrencyTotal - this.dispaySaleReturnCharge;
    }


    addItemFromNone(params: any) {
        if (!params) return;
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
            }),
            description: "",
            taxId: params.saleTaxId,
            tax: params.saleTax,
            qty: this.qty,

            // unitCost: params.salePrice ? params.salePrice : 0,
            multiCurrencyUnitCost: params.salePrice ? params.salePrice : 0,
            discountRate: 0,
            // total: this.qty * params.salePrice,
            accountId: accId,
            account: acc,
            lotId: params.lotId,
            multiCurrencyTotal: this.qty * params.salePrice,
            useBatchNo: params.useBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });

        this.qty = 1;
        this.modelInvoice.invoiceItems.push(obj);
        this.calculateTotalItem();

    }

    addItemFromIssueHelper(params: any) {
        let selectedInvoice = this.itemListsReceiptIssues.find(s => s.id == this.modelSaleReturn.itemIssueSaleId);
        if (selectedInvoice) selectedInvoice["isCheck"] = false;
        params.isCheck = true;
        this.loading = true;
        this.isWalkIn = false;
        this.modelSaleReturn.customerCreditDetail = [];
        this._itemIssueSaleService.getItemInvoiceItemForCustomerCredit(params.id, "")
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.modelSaleReturn.itemIssueSaleId = x.id;
                this.modelSaleReturn.reference = x.reference;
                this.modelSaleReturn.itemIssueSaleId = x.id,
                    this.modelSaleReturn.customerId = x.customerId;
                this.customerName = x.customer.customerName;
                this.customerId = x.customerId;
                this.modelSaleReturn.sameAsShippingAddress = x.sameAsShippingAddress;
                this.modelSaleReturn.billingAddress = x.billingAddress;
                this.modelSaleReturn.shippingAddress = x.shippingAddress;
                this.modelSaleReturn.classId = x.classId;
                this.modelSaleReturn.locationId = x.locationId;
                this.modelSaleReturn.reference = x.reference;
                this.modelSaleReturn.accountId = x.customer.accountId;
                x.itemIssueItems.map(exist => {
                    let obj = CustomerCreditDetailInput.fromJS({
                        id: null,
                        itemId: exist.itemId,
                        lotId: exist.toLotId,
                        description: exist.description,
                        taxId: exist.item.purchaseTaxId,
                        qty: exist.qty,
                        oginalQtyFromSale: exist.qty,
                        unitCost: exist.unitCost,
                        discountRate: exist.discountRate / 100,
                        total: exist.total,
                        accountId: exist.item.saleAccountId,
                        item: exist.item,
                        multiCurrencyTotal: exist.multiCurrencyTotal,
                        multiCurrencyUnitCost: exist.multiCurrencyUnitCost,
                        itemIssueSaleItemId: exist.id,
                        itemReceiptCustomerCreditItemId: null,
                        salePrice: exist.sellingPrice,
                        itemIssueId: x.id,
                        useBatchNo: exist.item.useBatchNo,
                        itemBatchNos: exist.itemBatchNos,
                        trackSerial: exist.trackSerial,
                        trackExpiration: exist.trackExpiration
                    })
                    this.selectedItems.push(obj.itemIssueSaleItemId);
                    this.modelSaleReturn.customerCreditDetail.push(obj);
                    this.calculateTotalItemForSaleReturn();
                });

            }
            );
    }

    addItemFromIssueSale(id: string, params: any, index?: number) {
        if (this.modelSaleReturn.itemIssueSaleId != undefined && this.modelSaleReturn.itemIssueSaleId != id) {

            this.message.confirm(
                this.l('WouldYouLikeToChangeYourSelection', params.customerName),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.addItemFromIssueHelper(params);
                    }
                }
            );
        }
        else {
            this.addItemFromIssueHelper(params);
        }      


    }
    private refreshListItem(event?: LazyLoadEvent, isLoadMore: boolean = false) {
        this.primengTableHelper.showLoadingIndicator();

        this.filterItem.maxResultCount = this.maxResultCount;
        this.filterItem.skipCount = this.indexPage * this.maxResultCount;
        this.filterItem.includeService = true;

        this._itemService.pOSFind(this.filterItem)
            .subscribe((result) => {

                if (!isLoadMore) this.itemLists = [];
                result.items.map(x => {

                    let item = {
                        id: x.id,
                        averageCost: x.averageCost,
                        description: x.description,
                        inventoryAccount: x.inventoryAccount,
                        inventoryAccountId: x.inventoryAccountId,
                        isActive: x.isActive,
                        itemCode: x.itemCode,
                        itemName: x.itemName,
                        itemType: x.itemType,
                        lotId: x.lotId,
                        lotName: x.lotName,
                        property: x.property,
                        purchaseAccount: x.purchaseAccount,
                        purchaseAccountId: x.purchaseAccountId,
                        purchaseCost: x.purchaseCost,
                        purchaseTax: x.purchaseTax,
                        purchaseTaxId: x.purchaseTaxId,
                        qtyOnHand: x.qtyOnHand,
                        reorderPoint: x.reorderPoint,
                        saleAccount: x.saleAccount,
                        saleAccountId: x.saleAccountId,
                        salePrice: x.salePrice,
                        saleTax: x.saleTax,
                        saleTaxId: x.saleTaxId,
                        trackSerial: x.trackSerial,
                        qty: 1,
                        imageId: x.imageId,
                        imageUrl: this.blankItemImageUrl,
                        batchNoId: x.batchNoId,
                        batchNumber: x.batchNumber,
                        useBatchNo: x.useBatchNo,
                        trackExpiration: x.trackExpiration
                    };

                    if(item.imageId) this.loadImage(item);

                    this.itemLists.push(item);

                });

                if (this.filterItem.filterType == 3 && this.filterItem.filter != undefined && this.filterItem.filter != '')
                    this.autoAddSaleItemByExactSearch(result.items);


                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();

                this.bindVirtulaScrollEvent();
            });
    }

    loadImage(model: any) {
        //download image
        if (model.imageId) {
            this.download(model.imageId, "blob", ds => {
                model.imageUrl = URL.createObjectURL(ds);
            });
        }
    }


    filterType2: FilterType3 = FilterType3._1;

    private refreshListIssuesales(event?: LazyLoadEvent, isLoadMore: boolean = false) {
        this.primengTableHelper.showLoadingIndicator();
        let fromDate = moment(this.model.fromDate);
        let toDate = moment(this.model.toDate);

        this.filterItemSaleReturn.maxResultCount = this.maxResultCount;
        this.filterItemSaleReturn.skipCount = this.indexPage * this.maxResultCount;
        this._itemIssueSaleService.getNewItemInvoiceForCutomerCredit(
            [this.customerId],
            this.filterItemSaleReturn.locations,
            null,
            fromDate,
            toDate,
            null,
            this.filterType2,
            this.filterItemSaleReturn.filter,
            this.filterItemSaleReturn.sorting,
            this.filterItemSaleReturn.maxResultCount,
            this.filterItemSaleReturn.skipCount,
            this.exceptId,

        ).subscribe((result) => {
            if (!isLoadMore) this.itemListsReceiptIssues = [];
            this.indexPage = 0;
            result.items.map(x => {
                let item = {
                    isCheck: (this.selectedItems.length && this.modelSaleReturn.customerCreditDetail.length > 0) && (this.selectedItems.indexOf(x.id) >= 0),
                    isDisable: false,
                    date: x.date,
                    id: x.id,
                    itemIssueSaleId: x.itemIssueId,
                    receiptNo: x.invoiceNo,
                    invoiceId: x.invoiceId,
                    customerId: x.customerId,
                    customer: x.customer,
                    countItems: x.countItems,
                    total: x.total,
                    currencyId: x.currencyId,
                    currency: x.currency,
                    reference: x.reference,
                };
                this.itemListsReceiptIssues.push(item);

            });

            this.modelSaleReturn.itemIssueSaleId = undefined;
            this.modelSaleReturn.customerCreditDetail = [];
            this.selectedItems = [];

            if (this.filterType2 == 3 && this.filterItemSaleReturn.filter != undefined && this.filterItemSaleReturn.filter != '' && this.itemListsReceiptIssues.length > 0) {
                let addItem = this.itemListsReceiptIssues[0];
                addItem["isCheck"] = true;
                this.autoAddSaleReturnByExactSearch(addItem);
            }

            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();
            this.bindVirtulaScrollEvent();
        });
    }

    autoAddSaleItemByExactSearch(items: ItemGetListOutput[]) {
        if (!items.length) return;
        let itemToAdd = items[0];
        let found = this.modelInvoice.invoiceItems.find(s => s.itemId === itemToAdd.id);
        if (found) {
            found.qty += 1;
            this.calculateTotalItem();

        }
        else {
            this.addItemFromNone(itemToAdd);
        }

        //clear code
        this.model.filter = "";

        let txtSearch = document.querySelector('[name="filter"]') as HTMLInputElement;
        txtSearch.focus();

    }

    autoAddSaleReturnByExactSearch(itemToAdd: ItemIssueSummaryOutput) {

        let found = this.modelSaleReturn.customerCreditDetail.find(s => s.itemIssueSaleItemId === itemToAdd.id);
        if (!found) {
            this.addItemFromIssueSale(itemToAdd.id, itemToAdd);
        }

        //clear code
        this.model.filter = "";
        this.filterItemSaleReturn.filter = "";
        let txtSearch = document.querySelector('[name="returnFilter"]') as HTMLInputElement;
        txtSearch.focus();

    }


    getLists(event?: LazyLoadEvent): void {
        this.indexPage = 0;
        this.refreshListItem(event);
    }
    getlistsSaleReturn(event?: LazyLoadEvent): void {
        this.indexPage = 0;
        this.refreshListIssuesales(event);


    }

    getPropertyFilter() {
        this.filterProperty.maxResultCount = 500;
        this._propertyService.findPOSFilterCategories(this.filterProperty)
            .subscribe((result) => {
                this.itembuttons = [];

                this.itembuttons = [{ id: 0, value: this.l('SelectAll'), isfilter: true }];
                result.items.map(x => {
                    let item = {
                        id: x.id,
                        value: x.value,
                        property: x.property,
                        isActive: x.isActive,
                        netWeight: x.netWeight,
                        isfilter: false,
                    };
                    this.itembuttons.push(item);
                });
            });
    }

    getPaymentMethod() {
        let input = new GetPaymentMethodListInput();
        input.isActive = true;
        input.locationId = this.locationId != null ? this.locationId : this.appSession.tenant.defaultUserLocationId;
        this._paymenthodService.find(input).subscribe((result) => {
            this.paymentMethods = result.items;
            let find = result.items.find(f => f.isDefault);
            this.selectedPaymentMenthod = find ? find : result.items.length ? result.items[0] : undefined;            
        });
    }

    paymentMethodClick(paymentMethod: PaymentMethodDetailOutput) {
        this.selectedPaymentMenthod = paymentMethod;
        for (let c of this.paymentMethods) {
            if (c.name == paymentMethod.name) {
                c.isDefault = true;
            } else {
                c.isDefault = false;
            }
        }
    }
    deleteItem(params?: any, index?: number) {
        if (this.isPOS) {
            this.modelInvoice.invoiceItems.splice(index, 1);
            this.calculateTotalItem();
        }
        else {
            this.modelSaleReturn.customerCreditDetail.splice(index, 1);
            this.calculateTotalItemForSaleReturn();
            if (this.modelSaleReturn.customerCreditDetail.length <= 0) {
                this.modelSaleReturn = new CreateCustomerCreditInput();
                this.modelSaleReturn.customerCreditDetail = [];
                this.modelSaleReturn.itemIssueSaleId = undefined;
                this.refreshListIssuesales();
            }

        }


    }

    increaseValse(index: number, item: any) {
        //params.qtyOnHand ++;
        if (this.isPOS) {
            this.modelInvoice.invoiceItems[index].qty++;
            //this.calculateTotalItem();
            this.qtyChange(item, null);
        } else {

            this.modelSaleReturn.customerCreditDetail[index].qty++;
            //  this.modelSaleReturn.customerCreditDetail[index]['displayQty'] =  -this.modelSaleReturn.customerCreditDetail[index].qty;
            this.calculateTotalItemForSaleReturn();
        }


    }
    descreaseValse(index: number, params: any) {
        if (this.isPOS) {
            if (params.qty == 1) {
                return;
            } else {
                this.modelInvoice.invoiceItems[index].qty--;
                //this.calculateTotalItem();
                this.qtyChange(params, null);
            }

        } else {
            if (params.qty == 1) {
                return;
            } else {
                this.modelSaleReturn.customerCreditDetail[index].qty--;
                //this.modelSaleReturn.customerCreditDetail[index]['displayQty'] =  -this.modelSaleReturn.customerCreditDetail[index].qty;
                this.calculateTotalItemForSaleReturn();
            }

        }

    }
    editItem(params: any, index: number) {
        if (this.isPOS) {
            let obj = Object.assign({}, params);
            this.editPopupPointOfSaleModal.show(obj, this.canSeePrice);
            this.index = index;
        } else {
            let obj = Object.assign({}, params);
            this.editPopupSaleReturnModal.show(obj, this.canSeePrice);
            this.index = index;
        }

    }

    selectCustomer() {
        this.selectCustomerModal.show();
    }

    selectCard() {
        this.scanCardHereModal.show();
    }


    selectLocation() {
        this.selectLocationModal.show(this.locations);
    }

    updateItem(params: any, index) {
        if (this.isPOS) {
            let obj = CreateOrUpdateInvoiceItemInput.fromJS({
                id: params.id,
                orderNumber: params.orderNumber,
                orderItemId: params.orderItemId,
                saleOrderItem: params.saleOrderItem,
                saleOrder: params.saleOrder,
                saleOrderId: params.saleOrderId,
                itemId: params.itemId,
                item: params.item,
                description: params.description,
                taxId: params.taxId,
                tax: params.tax,
                qty: params.qty,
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
                useBatchNo: params.useBatchNo,
                itemBatchNos: params.itemBatchNos,
                trackSerial: params.trackSerial,
                trackExpiration: params.trackExpiration
            });
            this.modelInvoice.invoiceItems[this.index] = obj;
            this.calculateTotalItem();
        } else {
            let obj = CustomerCreditDetailInput.fromJS({
                id: null,
                itemId: params.itemId,
                item: params.item,
                taxId: params.taxId,
                tax: params.tax,
                qty: params.qty,
                unitCost: params.unitCost,
                discountRate: params.discountRate,
                total: params.total,
                accountId: params.item.saleAccountId,
                account: params.item.saleAccount,
                lotId: params.lotId,
                lotDetail: params.lotDetail,
                multiCurrencyTotal: params.multiCurrencyTotal,
                multiCurrencyUnitCost: params.multiCurrencyUnitCost,
                oginalQtyFromSale: params.oginalQtyFromSale,
                itemIssueSaleItemId: params.itemIssueSaleItemId,
                itemIssueId: params.itemIssueId,
                salePrice: params.salePrice,
                itemReceiptCustomerCreditItemId: params.itemReceiptCustomerCreditItemId,
                itemReceiptCustomerCreditTotal: params.itemReceiptCustomerCreditTotal,
                itemReceiptCustomerCreditUnitCost: params.itemReceiptCustomerCreditUnitCost,
                useBatchNo: params.useBatchNo,
                itemBatchNos: params.itemBatchNos,
                trackSerial: params.trackSerial,
                trackExpiration: params.trackExpiration

            });

            this.modelSaleReturn.customerCreditDetail[this.index] = obj;
            this.calculateTotalItemForSaleReturn();

        }



    }

    viewPOS() {
        this.updateHeightContainerMulti();
        this.viewPopupPointOfSaleModal.show(this.locations);
    };
    viewSaleReturnList() {
        this.updateHeightContainerMultiSaleReturn();
        this.viewPopupSaleReturnModal.show(this.locationId, this.customerId);
    }
    viewSaleReturnListUnPaid() {
        this.updateHeightContainerMultiSaleReturn();
        this.viewPopupSaleReturnUnpaidModal.show(this.locationId, this.customerId);
    }

    viewUnPaidInvoice() {
        this.updateHeightContainerMulti();
        this.ViewPopupUnpaidInvoiceModal.show(this.locations);
    };

    ResetNew() {
        this.clearForm();
        this.getPaymentMethod();
        if (!this.isWalkIn) this.getdefaultCustomer();
    }

    createNewCustomer(): void {
        this.createCustomerModal.show(this.locationId);
    }

    addbuttonStyle() {
        this.ButtonTypes = [{ id: 1, name: this.l('POS'), icon: 'icon-POS', isSelect: this.isPOS, cancreate: this.canGet },
        { id: 2, name: this.l('SaleReturn'), icon: 'icon-Invoice', isSelect: this.isSaleReturn, cancreate: this.getListSaleReturn },
        { id: 3, name: this.l('Customer'), icon: 'icon-m-customer', isSelect: this.isCustomer, cancreate: this.canlistcustomer },
        { id: 4, name: this.l('Setting'), icon: 'icon-setting', isSelect: this.isSetting, cancreate: this.canPosSetting }];
        
    }


    clearForm() {
        this.isPay = false;
        this.addbuttonStyle();
        this.dispayCharge = 0;
        this.modelInvoice = new CreatePOSInput();
        this.modelInvoice.invoiceItems = [];
        this.isCharge = false;
        this.paymentList = [];
        this.paymentListCredit = [];
        this.balance = this.modelInvoice.multiCurrencyTotal;
        this.modelInvoice.multiCurrencyTotal = 0;

    }
    clearFormSaleReturn() {
        this.modelSaleReturn = new CreateCustomerCreditInput();
        this.modelSaleReturn.customerCreditDetail = [];
        this.dispaySaleReturnCharge = 0;
        this.modelSaleReturn.multiCurrencyTotal = 0;
        this.paymentListSaleReturn = [];
        this.addbuttonStyle();
        this.isRefund = false;
        this.isPOS = false;
        this.isSaleReturn = true;
        this.isPay = false;
        this.balanceSaleReturn = this.modelSaleReturn.multiCurrencyTotal;
        this.refreshListIssuesales();
    }

    pay() {
        this.isPay = true;
    }

    AddPropertyFilter(params: any) {
        this.isfilter = true;
        //this.filterItem.propertyDics.push(params.id);
    }

    btnClick(id?, propeties?, model?: FilterOption) {

        let btns = document.querySelectorAll("[name^='Category_']");
        Array.from(btns).forEach(element => {
            element.classList.remove('btn-primary');
            element.classList.add('btn-default');
        });

        let btn = document.getElementById('Category_' + id) as HTMLElement;
        if (btn) {
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-default');

        }
        if (propeties.id == 0) {

            this.model.properties = [];

        } else {
            this.model.properties = [propeties.id];
        }

        this.filterSubmit(model);

    }

    btnClickType(buttonId?, bodelButtonTypes?) {

        let btns = document.querySelectorAll("[name^='Button_']");
        Array.from(btns).forEach(element => {
            element.classList.remove('btn-primary');
            element.classList.add('btn-default');
        });

        let btn = document.getElementById('Button_' + buttonId) as HTMLElement;
        if (btn) {
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-default');
        } 
        if (bodelButtonTypes.id == 1) {
            this.isPOS = true;
            this.isCustomer = false;
            this.isSaleReturn = false;
            this.isSetting = false;
          
            this.titleService.setTitle(this.l("POS") + this.corarlApp);
            this.getPOSSetting();                
        }
        else if (bodelButtonTypes.id == 2) {
            this.isPOS = false;
            this.isSaleReturn = true;
            this.isCustomer = false;
            this.isSetting = false;
            this.updateHeightContainerMultiSaleReturn();
            if (this.modelSaleReturn.customerCreditDetail.length <= 0) {
                this.getlistsSaleReturn();
            }

            this.titleService.setTitle(this.l("SaleReturn") + this.corarlApp);
        }
       else if(bodelButtonTypes.id == 4){
            this.isSaleReturn = false;
            this.isCustomer = false;
            this.isPOS = false;
            this.isSetting = true;
            this.titleService.setTitle(this.l("Setting") + this.corarlApp);
            this.getPOSSetting();
        }
        else if(bodelButtonTypes.id == 3) {
            this.isSaleReturn = false;
            this.isCustomer = true;
            this.isPOS = false;
            this.isSetting = false;
            this.titleService.setTitle(this.l("Customers") + this.corarlApp);
        }
    }

    filterSubmit(params: FilterOption) {

        if (this.isSaleReturn) {
            this.filterItemSaleReturn.filter = params.filter;
            this.filterItemSaleReturn.locations = this.locations;
            if (this.fitlerType == 'Contain') {
                this.filterType2 = 1;
            }
            else if (this.fitlerType == 'StartWith') {
                this.filterType2 = 2;
            }
            else {
                this.filterType2 = 3;
            }
            this.getlistsSaleReturn();
        }
        else if (this.isPOS) {
            this.filterItem.date = moment(this.toUTCDate(new Date));
            this.filterItem.filter = params.filter;
            this.filterItem.locations = this.locations;
            this.filterItem.propertyValueIds = params.properties;
            if (this.fitlerType == 'Contain') {
                this.filterItem.filterType = 1;
            }
            else if (this.fitlerType == 'StartWith') {
                this.filterItem.filterType = 2;
            }
            else {
                this.filterItem.filterType = 3;
            }

            this.getLists();
        }



    }

    setValueDefaultInvoice() {

        this.modelInvoice.customerId = this.customerId;
        this.modelInvoice.accountId = this.customerAccountId;
        this.modelInvoice.classId = this.classId;
        this.modelInvoice.locationId = Number(this.locations);
        this.modelInvoice.currencyId = this.appSession.tenant.currencyId;
        this.modelInvoice.multiCurrencyId = this.appSession.tenant.posCurrencyId;
        this.modelInvoice.date = moment(this.toUTCDate(new Date));
        this.modelInvoice.receivePayments = this.paymentList;
        this.modelInvoice.storeCreditPayments = this.paymentListCredit;
        this.modelInvoice.total = this.modelInvoice.total;
        this.modelInvoice.subTotal = this.modelInvoice.subTotal;
        this.modelInvoice.tax = this.modelInvoice.tax;


        this.modelInvoice.invoiceItems = this.modelInvoice.invoiceItems.map(x => {
            x.discountRate = x.discountRate / 100;
            x.unitCost = x.unitCost;
            x.total = x.total;
            return x;
        })


    }


    private save(): void {
        this.loading = true;
        this.setValueDefaultInvoice();
        this._posSeveivce.createAndGetHTMLPrintContent(this.modelInvoice)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                
                this.showPrint(result, "", "", false, 2);

                this.ResetNew();

                this.notify.info(this.l('SavedSuccessfully'));
            });
    }

    discard() {
        this.addbuttonStyle();
        this.isPay = false;
        this.isRefund = false;
        this.balance = this.modelInvoice.multiCurrencyTotal;
        this.paymentListCredit = [];
    }
    discardSaleReturn() {
        this.addbuttonStyle();
        this.isRefund = false;
        this.isPay = false;
        this.balanceSaleReturn = this.modelSaleReturn.multiCurrencyTotal;
    }
    payMore(paymentModel: POSPaymentSummaryByPaymentMethodInput) {
        this.balance = this.modelInvoice.multiCurrencyTotal - this.dispayCharge;
    }

    payMoreSaleReurn(paymentModel: POSPaymentSummaryByPaymentMethodInput) {
        this.balanceSaleReturn = this.modelSaleReturn.multiCurrencyTotal - this.dispaySaleReturnCharge;
    }

    checkOut(paymentModel: POSPaymentSummaryByPaymentMethodInput) {
        this.save();
    }
    checkOutSaleReturn(paymentModel: POSPaymentSummaryByPaymentMethodInput) {
        this.saveSaleReturn();
    }
    owe() {
        //Check Customer
        if (this.isWalkIn) {
            this.selectCustomer();
            return;
        }
        this.save();
    }

    fund() {
        this.saveSaleReturn();
    }

    isWalkIn: boolean;
    isWalkInSaleReturn: boolean = true;
    updateCustomer(params: any) {
        this.customerId = params.id;
        this.customerName = params.customerName;
        this.customerAccountId = params.accountId;
        this.filterItem.customerTypes = [params.customerTypeId];
        this.filterItemSaleReturn.customerTypes = [params.customerTypeId];
        this.isWalkIn = params.isWalkIn;
        if (this.selectedCustomerTypeId != params.customerTypeId) {
            this.clearForm();
            this.getLists();
        }
        this.selectedCustomerTypeId = params.customerTypeId;
    }

    updateLocation(params: any, callBack?: Function, callBackInput?: any) {
        this.locationId = params.id;
        this.locations = [params.id];
        this.filterItem.locations = [];
        this.filterItemSaleReturn.locations = [];
        this.filterItem.locations = [params.id];
        this.filterItemSaleReturn.locations = [params.id];
        this.locationName = params.locationName;
        this.getdefaultCustomer();
        this.clearForm();
        this.getLists();
        this.selectCustomerModal.onLocationChange(this.locationId);

        if (callBack) callBack(callBackInput, this);
    }


    saveSaleReturn(): void {
        this.loading = true;
        this.modelSaleReturn.multiCurrencyId = Number(this.currencyId);
        this.modelSaleReturn.classId = Number(this.classId);
        this.modelSaleReturn.locationId = Number(this.locationId);
        this.modelSaleReturn.currencyId = this.appSession.tenant.currencyId;
        this.modelSaleReturn.creditDate = moment(this.toUTCDate(new Date));
        this.modelSaleReturn.receiveDate = moment(this.toUTCDate(new Date));
        this.modelSaleReturn.dueDate = moment(this.toUTCDate(new Date));
        this.modelSaleReturn.accountId = this.customerAccountId;
        this.modelSaleReturn.convertToItemReceipt = this.modelSaleReturn.itemIssueSaleId != null || this.modelSaleReturn.itemIssueSaleId != undefined ? false : true;
        this.modelSaleReturn.customerId = this.customerId;
        this.modelSaleReturn.itemIssueSaleId = this.modelSaleReturn.itemIssueSaleId;
        this.modelSaleReturn.itemReceiptCustomerCreditId = this.modelSaleReturn.itemReceiptCustomerCreditId;
        this.modelSaleReturn.memo = this.modelSaleReturn.memo;
        this.modelSaleReturn.multiCurrencyId = this.appSession.tenant.posCurrencyId;
        this.modelSaleReturn.multiCurrencySubTotal = this.modelSaleReturn.multiCurrencyTotal;
        this.modelSaleReturn.multiCurrencyTax = this.modelSaleReturn.multiCurrencyTax;
        this.modelSaleReturn.multiCurrencyTotal = this.modelSaleReturn.multiCurrencyTotal;
        this.modelSaleReturn.receiveFrom = 11;
        this.modelSaleReturn.reference = this.modelSaleReturn.reference;
        this.modelSaleReturn.sameAsShippingAddress = true;
        this.modelSaleReturn.status = 2;
        this.modelSaleReturn.subTotal = this.modelSaleReturn.subTotal;
        this.modelSaleReturn.tax = this.modelSaleReturn.tax;
        this.modelSaleReturn.total = this.modelSaleReturn.total;
        this.modelSaleReturn.subTotal = this.modelSaleReturn.subTotal;
        this.modelSaleReturn.billingAddress = new CAddress();
        this.modelSaleReturn.shippingAddress = new CAddress();
        this.modelSaleReturn.isPOS = true;
        this.modelSaleReturn.convertToItemReceipt = true;
        this.modelSaleReturn.receivePayments = this.paymentListSaleReturn;
        this.modelSaleReturn.customerCreditDetail = this.modelSaleReturn.customerCreditDetail.map(x => {
            let obj = CustomerCreditDetailInput.fromJS({
                id: null,
                itemId: x.itemId,
                lotId: x.lotId,
                description: x.description,
                taxId: x.taxId,
                qty: x.qty,
                oginalQtyFromSale: x.oginalQtyFromSale,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                accountId: x.accountId,
                item: x.item,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                itemIssueSaleItemId: x.itemIssueSaleItemId,
                itemReceiptCustomerCreditItemId: x.itemReceiptCustomerCreditItemId,
                salePrice: x.salePrice,
                itemBatchNos: x.itemBatchNos
            });
            return obj;
        });
        this._customerCreditService.create(this.modelSaleReturn)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.clearFormSaleReturn();
                //this.refreshListIssuesales();
            });
    }


    private initDateRange() {
        this.dateLists = [
            {
                value: 'asOf',
                label: this.l('AsOf')
            },
            {
                value: 'asOfToday',
                label: this.l('AsOfToday')
            },
            {
                value: 'today',
                label: this.l('Today')
            },
            {
                value: 'thisWeek',
                label: this.l('ThisWeek')
            },
            {
                value: 'thisWeekToDate',
                label: this.l('ThisWeekToDate')
            },
            {
                value: 'thisMonth',
                label: this.l('ThisMonth')
            },
            {
                value: 'thisMonthToDate',
                label: this.l('ThisMonthToDate')
            },
            {
                value: 'thisQuarter',
                label: this.l('ThisQuarter')
            },
            {
                value: 'thisQuarterToDate',
                label: this.l('ThisQuarterToDate')
            },
            {
                value: 'thisSemester',
                label: this.l('ThisSemester'),
            },
            {
                value: 'thisSemesterToDate',
                label: this.l('ThisSemesterToDate'),
            },
            {
                value: 'thisYear',
                label: this.l('ThisYear')
            },
            {
                value: 'thisYearToDate',
                label: this.l('ThisYearToDate')
            },
            {
                value: 'thisYearToLastMonth',
                label: this.l('ThisYearToLastMonth')
            },
            {
                value: 'yesterday',
                label: this.l('Yesterday')
            },
            {
                value: 'lastWeek',
                label: this.l('LastWeek')
            },
            {
                value: 'lastWeekToDate',
                label: this.l('LastWeekToDate')
            },
            {
                value: 'lastMonth',
                label: this.l('LastMonth')
            },
            {
                value: 'lastMonthToDate',
                label: this.l('LastMonthToDate')
            },
            {
                value: 'lastQuarter',
                label: this.l('LastQuarter')
            },
            {
                value: 'lastQuarterToDate',
                label: this.l('LastQuarterToDate')
            },
            {
                value: 'lastSemester',
                label: this.l('LastSemester')
            },
            {
                value: 'lastSemesterToDate',
                label: this.l('LastSemesterToDate')
            },
            {
                value: 'lastYear',
                label: this.l('LastYear')
            },
            {
                value: 'lastYearToDate',
                label: this.l('LastYearToDate')
            },
            {
                value: 'custom',
                label: this.l('DateRangeCustom')
            }
        ];

        if (this.hideAsOfSelectDate) {
            this.dateLists = this.dateLists.splice(2);//remove 2 elements of as of
        }
        if (this.displayAsOfSelectDate) {
            this.dateLists = [this.dateLists[0], this.dateLists[1]];
        }
    }

    selectDate(date: any) {
        this.disableFromDate = true;
        this.disableToDate = true;
        let fromDate, toDate;
        switch (date.value) {
            case 'asOf':
                fromDate = moment("1970-01-01");
                toDate = this.model.toDate;//moment();
                this.getDate(fromDate, toDate);
                break;
            case 'asOfToday':
                fromDate = moment("1970-01-01");
                toDate = moment();
                this.disableToDate = false;
                this.getDate(fromDate, toDate);
                break;
            case 'today':
                fromDate = moment();
                toDate = moment();
                this.getDate(fromDate, toDate);
                break;
            case 'thisWeek':
                fromDate = moment().startOf('week');
                toDate = moment().endOf('week');
                this.getDate(fromDate, toDate);
                break;
            case 'thisWeekToDate':
                fromDate = moment().startOf('week');
                toDate = moment();
                this.getDate(fromDate, toDate);
                break;
            case 'thisMonth':
                fromDate = moment().startOf('month');
                toDate = moment().endOf('month');
                this.getDate(fromDate, toDate);
                break;
            case 'thisMonthToDate':
                fromDate = moment().startOf('month');
                toDate = moment();
                this.getDate(fromDate, toDate);
                break;
            case 'thisQuarter':
                fromDate = moment().startOf('quarter');
                toDate = moment().endOf('quarter');
                this.getDate(fromDate, toDate);
                break;
            case 'thisQuarterToDate':
                fromDate = moment().startOf('quarter');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'thisSemester':
                if (moment().month() <= 5) {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 0,
                            day: 1
                        })).startOf('month');
                    toDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 5,
                            day: 1
                        })).endOf('month');
                } else {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 6,
                            day: 1
                        })).startOf('month');
                    toDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 11,
                            day: 1
                        })).endOf('month');
                }
                this.getDate(fromDate, toDate);
                break;
            case 'thisSemesterToDate':
                if (moment().month() <= 5) {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 0,
                            day: 1
                        })).startOf('month');
                    toDate = moment().endOf('day');
                } else {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 6,
                            day: 1
                        })).startOf('month');
                    toDate = moment().endOf('day');
                }
                this.getDate(fromDate, toDate);
                break;
            case 'thisYear':
                fromDate = moment().startOf('year');
                toDate = moment().endOf('year');
                this.getDate(fromDate, toDate);
                break;
            case 'thisYearToDate':
                fromDate = moment().startOf('year');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'thisYearToLastMonth':
                fromDate = moment().startOf('year');
                toDate = moment().subtract(1, 'months').endOf('month');
                this.getDate(fromDate, toDate);
                break;
            case 'yesterday':
                fromDate = moment().subtract(1, 'days').startOf('day');
                toDate = moment().subtract(1, 'days').endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'lastWeek':
                fromDate = moment().subtract(1, 'weeks').startOf('week');
                toDate = moment().subtract(1, 'weeks').endOf('week');
                this.getDate(fromDate, toDate);
                break;
            case 'lastWeekToDate':
                fromDate = moment().subtract(1, 'weeks').startOf('week');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'lastMonth':
                fromDate = moment().subtract(1, 'months').startOf('month');
                toDate = moment().subtract(1, 'months').endOf('month');
                this.getDate(fromDate, toDate);
                break;
            case 'lastMonthToDate':
                fromDate = moment().subtract(1, 'months').startOf('month');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'lastQuarter':
                fromDate = moment().subtract(1, 'quarters').startOf('quarter');
                toDate = moment().quarter(moment().quarter() - 1).endOf('quarter');
                this.getDate(fromDate, toDate);
                break;
            case 'lastQuarterToDate':
                fromDate = moment().subtract(1, 'quarters').startOf('quarter');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'lastSemester':
                if (moment().month() <= 5) {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 6,
                            day: 1
                        })).startOf('month');
                    toDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 11,
                            day: 1
                        })).endOf('month');
                } else {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 0,
                            day: 1
                        })).startOf('month');
                    toDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 5,
                            day: 1
                        })).endOf('month');
                }
                this.getDate(fromDate, toDate);
                break;
            case 'lastSemesterToDate':
                if (moment().month() <= 5) {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 6,
                            day: 1
                        })).startOf('month');
                    toDate = moment().endOf('day');
                } else {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 0,
                            day: 1
                        })).startOf('month');
                    toDate = moment().endOf('day');
                }
                this.getDate(fromDate, toDate);
                break;
            case 'lastYear':
                fromDate = moment({
                    year: (moment().year() - 1),
                    month: 0,
                    day: 1
                });
                toDate = moment({
                    year: (moment().year() - 1),
                    month: 11,
                    day: 31
                });
                this.getDate(fromDate, toDate);
                break;
            case 'lastYearToDate':
                fromDate = moment({
                    year: (moment().year() - 1),
                    month: 0,
                    day: 1
                });
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            default:
                fromDate = this.model.fromDate ? this.model.fromDate : moment().startOf('day');
                toDate = this.model.toDate ? this.model.toDate : moment().endOf('day');
                this.getDate(fromDate, toDate);
                //this.disableFromDate = false;
                //this.disableToDate = false;
                break;
        }

    }
    private getDate(fromDate: Date, toDate: Date) {
        this.model.fromDate = new Date(fromDate);
        this.model.toDate = new Date(toDate);
    }

    compareFromDate() {
        if (this.model.fromDate > this.model.toDate) {
            this.model.toDate = this.model.fromDate;
        }
    }

    compareToDate() {
        if (this.model.toDate < this.model.fromDate) {
            this.model.fromDate = this.model.toDate;
        }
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
                    this.updateLocation({ id: result.locationId, locationName: result.locationName }, this.mapItems, result.items);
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
            self.modelInvoice.invoiceItems.push(obj);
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
        this.calculateTotalItem();

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
    }

  
}


