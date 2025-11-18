import {
    Component, ViewChild, Injector,
    Input, Output, EventEmitter, OnInit, TemplateRef, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as moment from 'moment';
import {
    AccountTypeServiceProxy, GetAccountTypeListInput, // account Type service
    PropertyServiceProxy, GetItemTypeListInput,  // item
    ItemTypeServiceProxy, // item type
    GetChartAccountListInput, // chart of account
    ReportServiceProxy,
    ReportOutputTemplateType,
    ReportOutput,
    CollumnOutput,
    ReportTemplateServiceProxy, 
    ReportAccountingServiceProxy,
    DefaultSaveTemplateOutput,
    ReportCustomerServiceProxy,
    ReportVendorServiceProxy,
    GetListPropertyFilter,
    CreateTemplatePermissionReadWrite,
    ReportOutputPermissionReadWrite,
    MoreFunction,

    ReportTemplateOutput,
    InvoiceDetailOutput,
    GetListActivityOutput,

    GetReportStatusOutput,
    ReportCategory,
    Status12,
    CalculationStates2,
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
import { ChartAccountComboComponent } from '@app/main/shared/chart-account-combo.component';
import { GetReportTemplateInput } from '../reports/reports.component';
import { unchangedTextChangeRange } from '../../../../node_modules/typescript';
import { InventoryTransactionTypeComboComponent } from './inventory-transaction-type-combo.component';

@Component({
    selector: 'filter-saction',
    templateUrl: './filter-saction.component.html',
})

export class FilterSactionComponent extends AppComponentBase implements OnInit {
    @Input() template: string | TemplateRef<any>;
    stockBalanceList = [
        {
            label: this.l("Positive"),
            value: "Positive"
        },
        {
            label: this.l("Negative"),
            value:"Negative"
        },
        {
            label: this.l("Zero"),
            value: "Zero"
        }];

    openingBalanceList = [
        {
            label: this.l("All"),
            value: "1"
        },
        {
            label: this.l("Opening"),
            value: "2"
        },
        {
            label: this.l("Zero"),
            value: "3"
        }];

    inventoryMovementList = [
        {
            label: this.l("Beginning"),
            value: "Beginning"
        },
        {
            label: this.l("StockIn"),
            value: "StockIn"
        },
        {
            label: this.l("StockOut"),
            value: "StockOut"
        }];
    billTypes: any = [{ id: 0, name: this.l('SelectAll') }, { id: 1, name: this.l('Item') }, { id: 2, name: this.l("Account") }];
    orderApplys: any = [{ id: 0, name: this.l('SelectAll') }, { id: 1, name: this.l('Applied') }, { id: 2, name: this.l("NotApply") }];
    viewOptions: any[] = [{ id: 1, name: this.l('Standard') }, { id: 2, name: this.l("Locations") }, { id: 3, name: this.l("Monthly") }];

    ShowHides: any = [{ id: 1, name: this.l('Show') }, { id: 2, name: this.l("Hide") }];
    
    errorState : any = [{id:0,name : this.l('All')},{id:1 ,name:this.l('Error')},{id:2,name:this.l('Success')}];

    CurencyFilter: any = [{ id: 1, name: this.l('AccountCurrency') }, { id: 2, name: this.l("MultiCurrency") }];
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('relatedAccount') relatedAccount: ChartAccountComboComponent;
    @ViewChild('inventorytransactiontypecombo') inventorytransactiontypecombo: InventoryTransactionTypeComboComponent;
    private _display: boolean;
    @Input()
    get display(): boolean { return this._display; }
    set display(value: boolean) { this._display = value; this.onResize(); }
    @Output() displayChange: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Input() displayReportFilter: boolean;
    @Input() reportTypeList: GetReportStatusOutput[] = [];
    @Input() reportCategory: ReportCategory[];
    @Output() reportCategoryChange: EventEmitter<ReportCategory[]> = new EventEmitter<ReportCategory[]>();
    @Input() reportStatus: Status12;
    @Output() reportStatusChange: EventEmitter<Status12> = new EventEmitter<Status12>();
    propertyList: GetListPropertyFilter[] = [];
    @Output() loaded: EventEmitter<any> = new EventEmitter<any>();
    @Output() dataBinded: EventEmitter<any> = new EventEmitter<any>();

    @Input() displayShowCalculationState: boolean;
    @Input() showCalculationState: boolean;
    @Output() showCalculationStateChange: EventEmitter<any> = new EventEmitter<any>();
    
    @Input() isFilterByAuto: boolean;//This Property true will auto submit from filter of report
    @Input() isUpdateDate: boolean = true;//This Property use for some case user click link report from report template so the date must be the same as from original one
    @Input() filter: any;
    @Input() displayCustomerFilter: boolean = false;

    @Input() displayFilter: boolean = true;

    @Input() displayReportBalanceTemplate: boolean = false;
    @Input() canEditAllReport: boolean = false;
    @Input() displayReportInventoryTemplate: boolean = false;
    @Input() displayReportStockBalanceTemplate: boolean = false;
    @Input() displayReportAssetBalanceTemplate: boolean = false;
    @Input() displayReportAssetItemDetailTemplate: boolean = false;
    @Input() displayReportPurchasingTemplate: boolean = false;
    @Input() displayReportQCTestTemplate: boolean = false;
    @Input() displayReportPurchaseOrderSummaryTemplate: boolean = false;
    @Input() displayReportSaleOrderSummaryTemplate: boolean = false;
    @Input() displayReportSaleOrderDetailTemplate: boolean = false;
    @Input() displayReportSaleOrderByItemPropertyTemplate: boolean = false;
    @Input() displayReportDeliveryScheduleByItemPropertyTemplate: boolean = false;
    @Input() displayReportSaleInvoiceByItemPropertyTemplate: boolean = false;
    @Input() displayReportPurchaseByItemPropertyTemplate: boolean = false;
    @Input() displayReportDeliveryScheduleDetailTemplate: boolean = false;
    @Input() displayReportDeliveryScheduleSummaryTemplate : boolean=false;
    @Input() displayReportProfitByInvoiceTemplate: boolean = false;
    @Input() displayReportSaleInvoiceTemplate: boolean = false;
    @Input() displayReportSaleInvoiceDetailTemplate: boolean = false;
    @Input() displayReportSaleReturnTemplate: boolean = false;
    @Input() displayReportBatchNoTraceabilityTemplate: boolean = false;
    @Input() displayReportBatchNoBalanceTemplate: boolean = false;
    @Input() displayReportTrialBalanceTemplate: boolean = false;
    @Input() displayReportIncome: boolean = false;
    @Input() displayAdvanceFilterReceivePayment: boolean = false;
    @Input() displayIssueFilter: boolean = false;
    @Input() displayLocationFilter: boolean = false;
    @Input() displayInventoryTransactionTypeFilter: boolean = false;
    @Input() displayInventoryTypeFilter: boolean = false;
    @Input() displayTransactionTypeFilter: boolean = false;
    @Input() inventoryTransactionTypes: any[] = [];
    @Input() isFilterItemPurchase: boolean = false;
    @Input() isShowActiveStatus: boolean = true;
    @Input() disableDateRageSelected: boolean = false;
    @Input() displayInvoiceFilter: boolean = false;
    @Input() displayStatus: boolean = false;
    @Input() displayDateFilter: boolean = false;
    @Input() displayAccountType: boolean = false;
    @Input() displayVendorFilter: boolean = false;
    @Input() displayBillFilter: boolean = false;
    @Input() displayOrderFilter: boolean = false;
    @Input() displaySaleOrderFilter: boolean = false;
    @Input() displayItemFilter: boolean = false;
    @Input() displayItemForBOM: boolean = false;
    @Input() isOnlyTypeMenu: boolean = false;
    @Input() displayErrorStateFilter: boolean =false;
    @Input() displayPaidStatusFilter: boolean = false;
    @Input() displayItemTypeFilter: boolean = false;
    @Input() isHasAccountIdOfItem: boolean = false;
    @Input() displayPurchaseAccountFilter: boolean = false;
    @Input() displaySaleAccountFilter: boolean = false;
    @Input() filterText: string;
    @Input() displayReportInventoryDetailTemplate: boolean = false;
    @Input() displayReportCustomerAgingTemplate: boolean = false;
    @Input() displayReportCustomerByInvoiceTemplate: boolean = false;
    @Input() displayReportCustomerByInvoiceWithPaymentTemplate: boolean = false;
    @Input() displayAsOfSelectDate: boolean = false;
    @Input() displayReportVendorAgingTemplate: boolean = false;
    @Input() displayReportVendorByBillTemplate: boolean = false;
    @Input() displayUserActivityTransactionFilter: boolean = false;
    @Input() displayUserActivityFilter: boolean = false;
    @Input() displayInventoryAccountFilter: boolean = false;
    @Input() displayAccountFilter: boolean = false;
    @Input() displayPropertyFilter: boolean = false;
    @Input() displayReceiveFilter: boolean = false;
    @Input() disableFromDate: boolean = false;
    @Input() displayListForInventory: boolean = false;
    @Input() displayListForItemReceipt: boolean = false;
    @Input() displayListForItemIssue: boolean = false;
    @Input() disableToDate: boolean = false;
    @Input() toDate: Date = new Date();
    @Input() fromDate: Date = new Date();
    @Input() selectDefaultDateName: string;
    @Input() displayListForBill: boolean = false;
    @Input() displayListForInvoice: boolean = false;
    @Input() displayReportInventoryTransactionTemplate: boolean = false;
    @Input() displayReportProductionTemplate: boolean = false;
    @Input() displayReportProductionOrderTemplate: boolean = false;
    @Input() hideFromDate: boolean = false;
    @Input() displayJournalStatus: boolean = false;
    @Input() displayJournalType: boolean = false;
    @Input() displayCustomerType: boolean = false;
    @Input() displayVendorType: boolean = false;
    @Input() displayTransactionSaleType: boolean = false;
    @Input() displayClass: boolean = false;
    @Input() displayPermissionLockFilter: boolean = false;
    @Input() displayScheduleStatus: boolean = false;
    @Input() displayCalculationState: boolean = false;
    @Input() displayDeliveryStatus: boolean = false;
    @Input() displayProductionPlanStatus: boolean = false;
    @Input() displayProductionLine: boolean = false;
    @Input() displayProductionProcess: boolean = false;
    @Input() displayProductionPlan: boolean = false;
    @Input() displayProductionProcessType: boolean = false;
    @Input() displayQCTestTemplateFilter: boolean = false;
    @Input() displayLabTestStatusFilter: boolean = false;
    @Input() displayLabFilter: boolean = false;
    @Input() displayPassFailFilter: boolean = false;
    
    @Input() displayCurrency: boolean = false;
    @Input() hideAsOfSelectDate: boolean = false;
    @Input() hideCustomDateSelectDate: boolean = false;
    @Input() displayAdvanceFilterGeneral: boolean = true;
    @Input() displayAdvanceFilterForPayBill: boolean = false;
    @Input() reportTemplateId: number;
    @Input() advanceFilter: boolean = false;
    @Input() displayAdvanceFilterReport: boolean = false;
    @Input() disableAdvanceFilterReport: boolean = false;
    @Input() displayUserFilter: boolean = false;
    @Input() paidStatus: Array<string>;
    @Input() customerTypes: Array<string>;
    @Input() vendorTypes: Array<string>;
    @Input() transactionSaleTypes: Array<string>;
    @Input() reportJournalTemplate: boolean;
    @Input() reportLedgerTemplate: boolean;
    @Input() reportCashTemplate: boolean;
    @Input() reportCashFlowTemplate: boolean;
    @Input() reportDirectCashFlowTemplate: boolean;
    @Input() canFilterAccount: boolean = true;
    @Output() customerSelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedCustomerChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() advanceFilterChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() vendorSelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() reportTemplateSelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() reportTemplate2SelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() reportTemplate3SelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedClassChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() displayCardStatus: boolean = false; 
    dateLists: Array<any>;
    model: FilterOption;
    accountTypeLists: Array<any>;
    moreSetting: boolean = true;
    //advanceFilter: boolean = false;
    //start item properties
    propertyValueId: any;    
    itemTypeInput: GetItemTypeListInput;
    itemTypeLists: Array<any>;
    chartAccountLists: Array<any>;
    properties: Array<any> = [];
    propertiesTemp = [];
    chartAccountInput: GetChartAccountListInput;
    loadingChartOfAccout: boolean;
    loadingAccountType: boolean;
    loadingReport: boolean;
    groupBy: any;
    tempColumn: any;
    tempFitler: any;
    isReadOnly: boolean = false;

    tempHeaderReportTitle: string;
    constructor(injector: Injector,
        private _accountTypeServiceProxy: AccountTypeServiceProxy,
        private _itemPropertyService: PropertyServiceProxy,
        private _reportService: ReportServiceProxy,
        private _reportCustomerService: ReportCustomerServiceProxy,
        private _reportVendorService: ReportVendorServiceProxy,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _reportAccounting: ReportAccountingServiceProxy,
        private _itemTypeService: ItemTypeServiceProxy) {
        super(injector)
    }

    /**
     * Functionality for submit component
     * it return model from in side to out side of component
     * @param $event
     */
    filterSubmit(fromClick: boolean): void {
        this.model.isClickSubmit = fromClick;
        /**************************************************************************
         * start condition to map properties and return for the report filter only
        ******************************************************************************/
        if (this.model && this.model.groupbyFilter && this.model.groupbyFilter.length > 0) {
            this.model.properties = [];
            this.model.groupbyFilter.map(x => {
                if (x.visible && x.filterType == 13) {// check if type of item properties of dynamic from DB
                    if (x.filterValue instanceof Array && x.filterValue.length > 0) {

                        let properties = GetListPropertyFilter.fromJS({
                            propertyId: x.defaultValueId,
                            propertyValueIds: x.filterValue
                        });
                        this.model.properties = this.model.properties.concat(properties);
                    }
                }
            });
        }

        /*************************************************
         * condition item properties in item list search
        ****************************************************/
        if (this.properties && this.properties.length > 0) {
            this.model.properties = [];
            this.properties.map(x => {
                if (x.propertyValueIds && x.propertyValueIds instanceof Array && x.propertyValueIds.length > 0) {
                    //this.model.properties = this.model.properties.concat(x.propertyValueIds);
                    let properties = GetListPropertyFilter.fromJS({
                        propertyId: x.id,
                        propertyValueIds: x.propertyValueIds
                    });
                    this.model.properties = this.model.properties.concat(properties);
                }
            });
        }
        if (this.selectDefaultDateName) {//custom return date name to out side of the scope 
            let monthSelected = this.dateLists.filter(x => {
                if (x.value == this.selectDefaultDateName) {
                    return x.label;
                }
            });
            if (monthSelected && monthSelected.length > 0) {
                this.model.monthSelected = monthSelected[0].value;//return with translate key
            } else {
                this.model.monthSelected = this.dateLists[0].value;//take default one
            }
        }

        if (this.model.fromDate) {
            //need to use get year month days pass to javascript date to avoid use format of moment error with localize culture
            let year = moment(this.model.fromDate).year();
            let month = moment(this.model.fromDate).month() + 1;//count from 0
            let day = moment(this.model.fromDate).date();
            let newDate = new Date(year + "/" + month + "/" + day);//convert to current date time
            this.model.fromDate = this.toUTCDate(newDate);
        }
        if (this.model.toDate) {
            //need to use get year month days pass to javascript date to avoid use format of moment error with localize culture
            let year = moment(this.model.toDate).year();
            let month = moment(this.model.toDate).month() + 1;//count from 0
            let day = moment(this.model.toDate).date();
            let newDate = new Date(year + "/" + month + "/" + day);//convert to current date time
            this.model.toDate = this.toUTCDate(newDate);
        }
        setTimeout(() => {
            this.submitChange.emit(this.model);
        }, 50);
    }

    ngOnInit() {
        if (this.displayReportIncome) {
            this.viewOptions.push({ id: 4, name: this.l("Class") })
        }
        else if (this.displayReportDeliveryScheduleByItemPropertyTemplate) {
            this.viewOptions = this.viewOptions.filter(f => f.id != 2);
        }

        this.model = new FilterOption();
        this.model.noProductionPlan = false;
        this.model.errorStates = 0;
        this.model.fromDate = this.fromDate ? this.fromDate : new Date();
        this.model.toDate = this.toDate ? this.toDate : new Date();
        this.model.filter = this.filterText;
        this.model.reportTemplate = new ReportOutput();
        this.model.currency = 1;
        if (this.paidStatus) {//map to string 
            this.paidStatus = this.paidStatus.map(String);
        }
        if (this.displayDateFilter) {
            this.initDateRange();
            this.model.fromDate = new Date(this.fromDate);
            this.model.toDate = new Date(this.toDate);
        }

        if (this.displayAccountType) {
            this.getAccountType();
        }
        if (this.displayItemTypeFilter) {
            this.model.itemTypes = [];
            this.getItemType();
        }
        if (this.displayPropertyFilter) {
            this.model.properties = [];//verify properties is array
            this.getItemProperties();
        }
        if (this.displayPurchaseAccountFilter || this.displayAccountFilter || this.displaySaleAccountFilter || this.displayInventoryAccountFilter) {
            this.getChartOfAccount();
        }

        if (this.reportJournalTemplate) {
            this.getCollumnReportJournal();
        }
        else if (this.reportLedgerTemplate) {
            this.getCollumnReportLedger();
        }
        else if (this.reportCashTemplate) {
            this.getCollumnReportCash();
        }
        else if (this.reportCashFlowTemplate) {
            this.getCollumnReportCashFlow();
        }
        else if (this.reportDirectCashFlowTemplate) {
            this.getCollumnReportDirectCashFlow();
        }
        else if (this.displayReportBalanceTemplate) {
            this.getCollumnReportBalanceSheet();
        }
        else if (this.displayReportTrialBalanceTemplate) {
            this.getCollumnReportTrialBalance();
        }
        else if (this.displayReportIncome) {
            this.getCollumnReportIncome();
        }
        else if (this.displayReportInventoryTemplate) {
            this.getCollumnReportInventory();
        }
        else if (this.displayReportStockBalanceTemplate) {
            this.getCollumnReportStockBalance();
        }
        else if (this.displayReportAssetBalanceTemplate) {
            this.getCollumnReportAssetBalance();
        }
        else if (this.displayReportAssetItemDetailTemplate) {
            this.getCollumnReportAssetItemDetail();
        }
        else if (this.displayReportInventoryDetailTemplate) {
            this.getCollumnReportInventoryDetail();
        }
        else if (this.displayReportInventoryTransactionTemplate) {
            this.getCollumnReportInventoryTransaction();
        }
        else if (this.displayReportProductionTemplate) {
            this.getCollumnReportProduction();
        }
        else if (this.displayReportProductionOrderTemplate) {
            this.getCollumnReportProductionOrder();
        }
        else if (this.displayReportBatchNoTraceabilityTemplate) {
            this.getCollumnReportBatchNoTraceability();
        }
        else if (this.displayReportBatchNoBalanceTemplate) {
            this.getCollumnReportBatchNoBalance();
        }
        else if (this.displayReportPurchasingTemplate) {
            this.getCollumnReportPurchasing();
        }
        else if (this.displayReportQCTestTemplate) {
            this.getCollumnReportQCTest();
        }
        else if (this.displayReportPurchaseOrderSummaryTemplate) {
            this.getCollumnReportPurchaseOrderSummary();
        }
        else if (this.displayReportSaleOrderSummaryTemplate) {
            this.getCollumnReportSaleOrderSummary();
        }
        else if (this.displayReportSaleOrderDetailTemplate) {
            this.getCollumnReportSaleOrderDetail();
        }
        else if (this.displayReportSaleOrderByItemPropertyTemplate) {
            this.getCollumnReportSaleOrderByItemProperty();
        }
        else if (this.displayReportSaleInvoiceByItemPropertyTemplate) {
            this.getCollumnReportSaleInvoiceByItemProperty();
        }
        else if (this.displayReportPurchaseByItemPropertyTemplate) {
            this.getCollumnReportPurchaseByItemProperty();
        }
        else if (this.displayReportDeliveryScheduleByItemPropertyTemplate) {
            this.getCollumnReportDeliveryScheduleByItemProperty();
        }
        else if(this.displayReportDeliveryScheduleDetailTemplate){
            this.getCollumnReportDeliveryScheduleDetail();
        }
        else if(this.displayReportDeliveryScheduleSummaryTemplate){
            this.getCollumnReportDeliveryScheduleSummary();
        }
        else if (this.displayReportProfitByInvoiceTemplate) {
            this.getCollumnReportProfitByInvoice();
        }
        else if (this.displayReportSaleInvoiceTemplate) {
            this.getCollumnReportSaleInvioce();
        }
        else if (this.displayReportSaleInvoiceDetailTemplate) {
            this.getCollumnReportSaleInvioceDetail();
        }
        else if (this.displayReportSaleReturnTemplate) {
            this.getCollumnReportSaleReturn();
        }

        else if (this.displayReportCustomerAgingTemplate) {
            this.getCollumnReportCustomerAging();
        }
        else if (this.displayReportCustomerByInvoiceTemplate) {
            this.getCollumnReportCustomerByInvoice();
        }
        else if (this.displayReportCustomerByInvoiceWithPaymentTemplate) {
            this.getCollumnReportCustomerByInvoiceWithPayment();
        }
        else if (this.displayReportVendorAgingTemplate) {
            this.getCollumnReportVendorAging();
        }
        else if (this.displayReportVendorByBillTemplate) {
            this.getCollumnReportVendorByInvoice();
        }

        this.loaded.emit(this);
    }

    get summaryBy(){
        return this.displayReportSaleOrderByItemPropertyTemplate ||
            this.displayReportDeliveryScheduleByItemPropertyTemplate ||
            this.displayReportSaleInvoiceByItemPropertyTemplate ||
            this.displayReportPurchaseByItemPropertyTemplate;
    }

    screenHeight: number;
    @HostListener('window:resize', ['$event'])
    onResize() {
        this.screenHeight = window.innerHeight;
        let menuHeaderElement = document.querySelector(".menu-header") as HTMLElement;
        let menuBodyElement = document.querySelector(".menu-body") as HTMLElement;

        if (!menuBodyElement) return;
        let headerHeight = menuHeaderElement.offsetHeight > 45 ? menuHeaderElement.offsetHeight : 45;
        let footerHeight = 51;
        let padding = 16;
        let fullHeight = this.screenHeight - headerHeight - footerHeight - padding;      
        menuBodyElement.style.height = fullHeight + 'px';
    }

    onPropertyValueChange(valueIds: number[], propertyId: number) {

        let properties = this.propertyList.map(p => new GetListPropertyFilter(p));
        let property = properties.find(p => p.propertyId == propertyId);
        if (property) {
            property.propertyValueIds = valueIds;
        }
        else {
            let property = new GetListPropertyFilter();
            property.propertyId = propertyId;
            property.propertyValueIds = valueIds;
            properties.push(property)
        }

        this.propertyList = properties;
    }

    /*********************************************
     * Start Functionality for Report Template ***
     *********************************************/

    public selectedCurrencyChange($event?) {
        if (this.displayReportSaleInvoiceTemplate || this.displayReportSaleInvoiceDetailTemplate) return;

        this.model.currency = this.model.currency ? this.model.currency : 1;
        if (this.model.currency == 1) {
            this.model.columnInfo.map(t => {
                if (t.columnName == "TotalAmounts" || t.columnName == "TotalPaids" || t.columnName == "Balances") {
                    t.disableDefault = true;
                    t.allowFunction = null;
                    t.visible = false;
                    t.isDisplay = false;
                }

                else if (t.columnName == "TotalAmount" || t.columnName == "TotalPaid" || t.columnName == "Balance") {
                    t.allowFunction = "Sum";
                    t.moreFunction = [
                        new MoreFunction({
                            keyName: null
                        }),
                        new MoreFunction({
                            keyName: "Sum"
                        }),
                    ];
                }

                else if (t.columnName == "Currency") {
                    t.visible = false;
                }
            });
        } else {
            this.model.columnInfo.map(t => {
                if (t.columnName == "TotalAmount" || t.columnName == "TotalPaid" || t.columnName == "Balance") {
                    t.allowFunction = null;
                    t.moreFunction = null;
                }

                else if (t.columnName == "TotalAmounts" || t.columnName == "TotalPaids" || t.columnName == "Balances" || t.columnName == "LastPaymentAmounts") {
                    t.disableDefault = false;
                    t.allowFunction = "Sum";
                    t.visible = true;
                    t.isDisplay = true;
                }
                else if (t.columnName == "Currency") {
                    t.visible = true;
                }
            });
        }
    }

    public groupBySelectedChange() {
        
        // validate only report inventory transaction to disable cols total qty
        if (this.displayReportInventoryTransactionTemplate) {
            if (this.model.groupBy == "Item") {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "TotalQty") {
                        t.disableDefault = false;
                        t.allowFunction = "Sum";
                        t.visible = true;
                        t.isDisplay = true;
                    }
                    else if (t.columnName == "Beginning") {
                        t.disableDefault = false;
                        
                        t.visible = true;
                        t.isDisplay = true;
                    }
                });
            } else {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "TotalQty") {
                        t.disableDefault = true;
                     
                        t.visible = false;
                        t.isDisplay = false;
                    }
                   else if (t.columnName == "Beginning") {
                        t.disableDefault = true;
                       
                        t.visible = false;
                        t.isDisplay = false;
                    }
                });
            }
        }

        else if (this.reportLedgerTemplate) {
            if (this.model.groupBy == "Account") {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "AccumBalance") {
                        t.disableDefault = false;
                        t.visible = true;
                        t.isDisplay = true;
                    }
                });
            } else {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "AccumBalance") {
                        t.disableDefault = true;
                        t.visible = false;
                        t.isDisplay = false;
                    }
                });
            }
        }

        else if (this.reportCashTemplate) {
            if (this.model.groupBy == "Account") {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Balance") {
                        t.disableDefault = false;
                        t.visible = true;
                        t.isDisplay = true;
                    }
                });
            } else {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Balance") {
                        t.disableDefault = true;
                        t.visible = false;
                        t.isDisplay = false;
                    }
                });
            }
        }

        //else if (this.reportCashFlowTemplate) {
        //    this.model.columnInfo.map(t => {
        //        if (t.columnName == "Total") {
        //            t.disableDefault = true;
        //            t.visible = false;
        //            t.isDisplay = false;
        //        }
        //    });
        //}

        else if (this.displayReportSaleInvoiceTemplate) {
            if (this.model.groupBy == "JournalNo") {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Paid" || t.columnName == "Balance") {
                        t.disableDefault = false;
                        t.visible = true;
                        t.isDisplay = true;
                    }
                });
            } else {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Paid" || t.columnName == "Balance") {
                        t.disableDefault = true;
                        t.visible = false;
                        t.isDisplay = false;
                    }
                });
            }
        }
        else if (this.displayReportSaleInvoiceDetailTemplate) {
            if (this.model.groupBy == "JournalNo") {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "PaidCash" || t.columnName == "PaidBank" || t.columnName == "PaidCredit" || t.columnName == "PaidOther" || t.columnName == "Balance") {
                        t.disableDefault = false;
                        t.visible = true;
                        t.isDisplay = true;
                    }
                });
            } else {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "PaidCash" || t.columnName == "PaidBank" || t.columnName == "PaidCredit" || t.columnName == "PaidOther" || t.columnName == "Balance") {
                        t.disableDefault = true;
                        t.visible = false;
                        t.isDisplay = false;
                    }
                });
            }
        }

    }

    viewOptionChange(id?) {
        if (this.displayReportIncome) {
            if (this.model.viewOption == 2) {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Location") {
                        t.visible = true;
                        t.disableDefault = true;
                        t.columnTitle = "Location";
                    }
                    else if (t.columnName == "LocationPercentage") {
                        t.visible = t.visible;
                        t.disableDefault = false;
                        t.columnTitle = "Location %";
                    }
                });
            } else if (this.model.viewOption == 3) {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Location") {
                        t.visible = true;
                        t.disableDefault = true;
                        t.columnTitle = "Monthly";
                    }
                    else if (t.columnName == "LocationPercentage") {
                        t.visible = t.visible;
                        t.disableDefault = false;
                        t.columnTitle = "Month %";
                    }
                });            
            } else if (this.model.viewOption == 4) {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Location") {
                        t.visible = true;
                        t.disableDefault = true;
                        t.columnTitle = "Class";
                    }
                    else if (t.columnName == "LocationPercentage") {
                        t.visible = t.visible;
                        t.disableDefault = false;
                        t.columnTitle = "Class %";
                    }
                });
            } else {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Location") {
                        t.visible = false;
                        t.disableDefault = true;
                    } else if (t.columnName == "LocationPercentage") {
                        t.visible = false;
                        t.disableDefault = true;
                    }
                });
            }
        }

        if (this.displayReportBalanceTemplate || this.reportCashFlowTemplate || this.reportDirectCashFlowTemplate || this.displayReportTrialBalanceTemplate) {
            if (this.model.viewOption == 3) {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Total") {
                        t.visible = false;
                    }
                });
            } else {
                this.model.columnInfo.map(t => {
                    if (t.columnName == "Total") {
                        t.visible = true;
                    }
                });
            }
        }
    }

    public initDefaultTemplateDetailOfReport(id: number) {
        if (!id) return;
        this.loadingReport = true;
        //get Default report template 
        this._reportTemplate.getDetail(id)
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe((result) => {
                // reset column visable to false as we get new data from save template 
                this.model.columnInfo.map(f => {
                    f.visible = false;
                });
                this.setReportDefaultValue(result);
                this.filterSubmit(true);
            });
    }

    public setReportDefaultValue(data: ReportTemplateOutput) {
        this.model.groupBy = !this.model.isReplaceValue ? data.groupby : this.model.groupBy;

        this.model.templatePermission = data.templatePermission;
        this.model.reportSaveTemplate = data.defaultTemplateReport;
        this.model.reportSaveTemplate2 = data.defaultTemplateReport2;
        this.model.reportSaveTemplate3 = data.defaultTemplateReport3;
        let cols = data.columns != null && data.columns.length > 0 ? true : false;
        let filters = data.filters != null && data.filters.length > 0 ? true : false;
        if (cols && filters) {
            this.model.reportTemplate.headerTitle = data.headerTitle;
            this.model.reportTemplate.templateName = data.templateName;
            this.model.reportTemplate.permissionReadWrite = data.permissionReadWrite == 1 ? ReportOutputPermissionReadWrite._1
                : ReportOutputPermissionReadWrite._2;
            this.model.reportTemplate.memberGroupItemTamplate = data.memberGroupItemTamplates;
            this.model.reportTemplate.templateType = data.templateType == 1 ?
                ReportOutputTemplateType._1
                : data.templateType == 2 ? ReportOutputTemplateType._2
                    : data.templateType == 3 ? ReportOutputTemplateType._3
                        : ReportOutputTemplateType._4;
            this.groupBySelectedChange();
            for (let t of data.columns) {//match cols
                let index = this.model.columnInfo.findIndex(i => {
                    return _.camelCase(t.columnName) == _.camelCase(i.columnName);
                    //if (t.columnType == 13) {
                    //    return _.camelCase(t.defaultValue) == _.camelCase(i.);
                    //} else {
                    //    return _.camelCase(t.columnName) == _.camelCase(i.columnName);
                    //}
                });
                if (index >= 0) {
                    this.model.columnInfo[index].visible = t.visible;
                    this.model.columnInfo[index].id = t.id;
                    this.model.columnInfo[index].columnTitle = t.columnTitle;
                    this.model.columnInfo[index].allowFunction = t.allowFunction;
                    this.model.columnInfo[index].sortOrder = t.sortOrder;
                    this.model.columnInfo[index].columnLength = t.columnLength;
                    this.model.columnInfo[index].disableDefault = t.disableDefault;
                    this.model.columnInfo[index].isDisplay = t.isDisplay;
                }
                // else {
                //     t.visible = false;
                //     let newObj = CollumnOutput.fromJS({
                //         allowFunction: t.allowFunction,
                //         allowFilter: false,
                //         allowGroupby: t.allowGroupby,
                //         columnLength: t.columnLength,
                //         columnName: t.columnName,
                //         columnTitle: t.columnTitle,
                //         columnType: t.columnType,
                //         defaultValue: null,
                //         disableDefault: t.disableDefault,
                //         groupHeader: null,
                //         id: t.id,
                //         isDisplay: t.isDisplay,
                //         moreFunction: null,
                //         sortOrder: t.sortOrder,
                //         visible: t.visible,
                       
                //     });
                    
                //     this.model.columnInfo.push(newObj);
                // }
            }

            for (let t of data.filters) {
                //set default value filter
                if (t.filterName == "Search") {
                    if (!this.model.isReplaceValue) {
                        this.model.filter = t.filterValue ? t.filterValue : undefined;
                    }                    
                    if (this.model.filter != undefined) t.visible = true;

                }
                else if (t.filterName == "BatchNumber") {
                    if (!this.model.isReplaceValue) {
                        this.model.batchNumber = t.filterValue ? t.filterValue : undefined;
                    }
                    if (this.model.batchNumber != undefined) t.visible = true;

                }
                else if (t.filterName == "ShowGroupHeaderIfNoRecords") {
                    this.model.showGroupHeaderIfNoRecords = t.filterValue == "true" ? true : false;
                }
                else if (t.filterName == "BillType" || t.filterName == "InvoiceType" || t.filterName == "Type" ) {

                    if (!this.model.isReplaceValue) {
                        this.model.billType = t.filterValue ? Number(t.filterValue) : undefined;
                    }

                    if (this.model.billType != undefined) t.visible = true;
                }
                else if (t.filterName == "OrderApply" ) {

                    if (!this.model.isReplaceValue) {
                        this.model.orderApply = t.filterValue ? Number(t.filterValue) : undefined;
                    }

                    if (this.model.orderApply != undefined) t.visible = true;
                }

                else if (t.filterName == "ViewOption") {

                    if (!this.model.isReplaceValue) {
                        this.model.viewOption = t.filterValue ? Number(t.filterValue) : undefined;
                    }
                    if (this.model.viewOption != undefined) t.visible = true;
                }
                else if (t.filterName == "VendorType" || t.filterName == "LabType") {

                    if (!this.model.isReplaceValue) {
                        this.model.vendorTypes = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.vendorTypes && this.model.vendorTypes.length > 0) t.visible = true;
                }
                else if (t.filterName == "CustomerType") {

                    if (!this.model.isReplaceValue) {
                        this.model.customerTypes = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.customerTypes && this.model.customerTypes.length > 0) t.visible = true;
                }
                else if (t.filterName == "Currency") {
                    if (!this.model.isReplaceValue) {
                        this.model.currency = t.filterValue ? Number(t.filterValue) : undefined;
                    }
                    if (this.model.currency != undefined) t.visible = true;
                }
                else if (t.filterName == "JournalType" || t.filterName == "JournalTypeName") {
                    if (!this.model.isReplaceValue) {
                        this.model.journalType = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.journalType && this.model.journalType.length > 0) t.visible = true;
                }
                else if (t.filterName == "SaleType") {
                    if (!this.model.isReplaceValue) {
                        this.model.transactionSaleTypes = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.transactionSaleTypes && this.model.transactionSaleTypes.length > 0) t.visible = true;
                }
                else if (t.filterName == "Lot") {
                    if (!this.model.isReplaceValue) {
                        this.model.lots = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.lots && this.model.lots.length > 0) t.visible = true;
                }
                else if (t.filterName == "User") {
                    if (!this.model.isReplaceValue) {
                        this.model.users = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.users && this.model.users.length > 0) t.visible = true;
                }
                else if (t.filterName == "Customer") {
                    if (!this.model.isReplaceValue) {
                        this.model.customerList = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.customerList && this.model.customerList.length > 0) t.visible = true;
                }

                else if (t.filterName == "Item" || t.filterName == "ItemName") {

                    if (!this.model.isReplaceValue) {
                        this.model.ItemList = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.ItemList && this.model.ItemList.length > 0) t.visible = true;

                }
                else if (t.filterName == "Vendor" || t.filterName == "LabName") {
                    if (!this.model.isReplaceValue) {
                        this.model.vendorList = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.vendorList && this.model.vendorList.length > 0) t.visible = true;
                }

                else if (t.filterName == "Location" || t.filterName == "LocationName") {

                    if (!this.model.isReplaceValue) {
                        this.model.locations = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.locations && this.model.locations.length > 0) t.visible = true;
                }
                else if (t.filterName == "JournalTransactionType" || t.filterName == "JournalTransactionTypeName") {

                    if (!this.model.isReplaceValue) {
                        this.model.journalTransactionTypeIds = t.filterValue ? t.filterValue.split(",").map(String) : [];
                    }
                    if (this.model.journalTransactionTypeIds && this.model.journalTransactionTypeIds.length > 0) t.visible = true;
                }

                else if (t.filterName == "InventoryTypes" || t.filterName == "InventoryTypesName") {

                    if (!this.model.isReplaceValue) {
                        this.model.inventoryTypes = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.inventoryTypes && this.model.inventoryTypes.length > 0) t.visible = true;
                }

                else if (t.filterName == "Account" || t.filterName == "InventoryAccount") {

                    if (!this.model.isReplaceValue) {
                        this.model.inventoryAccount = t.filterValue ? t.filterValue.split(",") : [];
                    }

                    if (this.model.inventoryAccount && this.model.inventoryAccount.length > 0) {
                        t.visible = true;
                        setTimeout(() => {
                            this.chartOfAccount.initDefaultSelect(this.model.inventoryAccount);
                        }, 100);
                    }
                }
                else if (t.filterName == "RelatedAccount") {
                    if (!this.model.isReplaceValue) {
                        this.model.relatedAccounts = t.filterValue ? t.filterValue.split(",") : [];
                    }

                    if (this.model.relatedAccounts && this.model.relatedAccounts.length > 0) {
                        t.visible = true;
                        setTimeout(() => {
                            this.relatedAccount.initDefaultSelect(this.model.relatedAccounts);
                        }, 100);
                    }
                }
                else if (t.filterName == "AccountType") {
                    if (!this.model.isReplaceValue) {
                        this.model.accountTypes = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.accountTypes && this.model.accountTypes.length > 0) t.visible = true;
                }
                else if (t.filterName == "RelatedAccountType") {
                    if (!this.model.isReplaceValue) {
                        this.model.relatedAccountTypes = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.relatedAccountTypes && this.model.relatedAccountTypes.length > 0) t.visible = true;
                }
                else if (t.filterName == "StockBalance") {
                    if (!this.model.isReplaceValue) {
                        this.model.stockBalance = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.stockBalance && this.model.stockBalance.length > 0) t.visible = true;
                }
                else if (t.filterName == "OpeningBalance") {
                    if (!this.model.isReplaceValue) {
                        this.model.openingBalance = t.filterValue ? t.filterValue : "1";
                    }
                    if (this.model.openingBalance) t.visible = true;
                }
                else if (t.filterName == "InventoryMovement") {
                    if (!this.model.isReplaceValue) {
                        this.model.inventoryMovements = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.inventoryMovements && this.model.inventoryMovements.length > 0) t.visible = true;
                }
                else if (t.filterName == "DeliveryStatus") {
                    if (!this.model.isReplaceValue) {
                        this.model.deliveryStatuses = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.deliveryStatuses && this.model.deliveryStatuses.length > 0) t.visible = true;
                }
                else if (t.filterName == "Status") {
                    if (!this.model.isReplaceValue) {
                        this.model.journalStatus = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.journalStatus && this.model.journalStatus.length > 0) t.visible = true;
                }
                else if (t.filterName == "ProductionLine") {
                    if (!this.model.isReplaceValue) {
                        this.model.productionLines = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.productionLines && this.model.productionLines.length > 0) t.visible = true;
                }
                else if (t.filterName == "ProductionPlanStatus") {
                    if (!this.model.isReplaceValue) {
                        this.model.productionPlanStatus = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.productionPlanStatus && this.model.productionPlanStatus.length > 0) t.visible = true;
                }
                else if (t.filterName == "ProductionPlanNo") {
                    if (!this.model.isReplaceValue) {
                        this.model.productionPlans = t.filterValue ? t.filterValue.split(",") : [];
                    }
                    if (this.model.productionPlans && this.model.productionPlans.length > 0) t.visible = true;
                }
                else if (t.filterName == "ProductionProcess") {
                    if (!this.model.isReplaceValue) {
                        this.model.productionProcess = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.productionProcess && this.model.productionProcess.length > 0) t.visible = true;
                }
                else if (t.filterName == "ProductionProcessType") {
                    if (!this.model.isReplaceValue) {
                        this.model.productionProcessTypes = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.productionProcessTypes && this.model.productionProcessTypes.length > 0) t.visible = true;
                }
                else if (t.filterName == "TrackType") {

                    if (!this.model.isReplaceValue) {
                        this.model.trackType = t.filterValue ? t.filterValue : undefined;
                    }
                    if (this.model.trackType != undefined) t.visible = true;
                }
                else if (t.filterName == "TestParameter") {

                    if (!this.model.isReplaceValue) {
                        this.model.testParameters = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.trackType != undefined) t.visible = true;
                }
                else if (t.filterName == "QCTestTemplate") {

                    if (!this.model.isReplaceValue) {
                        this.model.qcTestTemplates = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.trackType != undefined) t.visible = true;
                }
                else if (t.filterName == "LabTestStatus") {

                    if (!this.model.isReplaceValue) {
                        this.model.labTestStatus = t.filterValue ? t.filterValue.split(",").map(Number) : [];
                    }
                    if (this.model.trackType != undefined) t.visible = true;
                }
                else if (t.filterName == "PassFail") {

                    if (!this.model.isReplaceValue) {
                        this.model.passFail = t.filterValue ? t.filterValue.toLowerCase() == 'true' : undefined;
                    }
                    if (this.model.trackType != undefined) t.visible = true;
                }
                else if (t.filterName == "DateRange") {
                    if (this.model.isReplaceValue) {
                        //this.model.fromDate = ;
                        //this.model.toDate = new Date(dateRange[2]);
                        this.selectDate({ value: this.selectDefaultDateName });
                    }
                    else if (this.isUpdateDate != true) {
                        let dateRange = t.filterValue ? t.filterValue.split(",") : [];
                        if (dateRange && dateRange.length > 0) {
                            this.selectDefaultDateName = _.camelCase(dateRange[0]);
                            var dateValue = this.dateLists.find(t => t.value == this.selectDefaultDateName);
                            if (!dateValue) {
                                this.selectDefaultDateName = this.dateLists[0].value;//select default one 
                            }
                            this.model.fromDate = new Date(dateRange[1]);
                            this.model.toDate = new Date(dateRange[2]);

                            if (this.selectDefaultDateName != "custom") {
                                this.selectDate({ value: this.selectDefaultDateName });
                            }
                        }
                    }
                }
                //match filter setting
                let index, filterByProperties;
                if (t.defaultValueId) {
                    index = this.model.groupbyFilter.findIndex(i => _.camelCase(t.defaultValueId) == _.camelCase(i.defaultValueId));
                    filterByProperties = t.filterValue ? t.filterValue.split(",") : [];
                }
                else {
                    index = this.model.groupbyFilter.findIndex(i => _.camelCase(t.filterName) == _.camelCase(i.columnName));
                }
                if (index >= 0) {
                    this.model.groupbyFilter[index].visible = t.visible;
                    this.model.groupbyFilter[index].id = t.id;
                    this.model.groupbyFilter[index].showHideFilter = t.showHideFilter;
                    this.model.groupbyFilter[index].allowShowHideFilter = t.allowShowHideFilter;
                    this.model.groupbyFilter[index].filterValue = filterByProperties ? filterByProperties : t.filterValue;
                    if ((this.model.groupbyFilter[index].allowShowHideFilter && !this.model.groupbyFilter[index].showHideFilter) && !data.templatePermission) {
                        this.model.groupbyFilter.splice(index, 1);
                    }
                }
            }
            this.checkField();
           // this.filterSubmit(true);
        }

        if (this.displayReportIncome) {
            this.viewOptionChange();
        }
    }

    private getCollumnReportBalanceSheet() {
        this.loadingReport = true;
        this._reportAccounting.getReportTemplateBalanceSheet()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportTrialBalance() {
        this.loadingReport = true;
        this._reportAccounting.getReportTemplateTrialBalance()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportIncome() {
        this.loadingReport = true;
        this._reportAccounting.getReportTemplateIncome()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportInventoryDetail() {
        this.loadingReport = true;
        this._reportService.getReportTemplateInventoryValuationDetail()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportInventoryTransaction() {
        this.loadingReport = true;
        this._reportService.getReportTemplateInventoryTransaction()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportProduction() {
        this.loadingReport = true;
        this._reportService.getReportTemplateProduction()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportProductionOrder() {
        this.loadingReport = true;
        this._reportService.getReportTemplateProductionOrder()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    public getTemplateReportId(params) {
        this.model.reportSaveTemplate = params;
        this.reportTemplateSelectedChange.emit(this.model.reportSaveTemplate);       
    }

    public getTemplate2ReportId(params) {
        this.model.reportSaveTemplate2 = params;
        this.reportTemplate2SelectedChange.emit(this.model.reportSaveTemplate2);
    }

    public getTemplate3ReportId(params) {
        this.model.reportSaveTemplate3 = params;
        this.reportTemplate3SelectedChange.emit(this.model.reportSaveTemplate3);
    }

    private getCollumnReportInventory() {
        this.loadingReport = true;
        this._reportService.getReportTemplateInventory()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportStockBalance()
    {
        this.loadingReport = true;
        this._reportService.getReportTemplateStock()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportAssetBalance() {
        this.loadingReport = true;
        this._reportService.getReportTemplateAsset()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportAssetItemDetail() {
        this.loadingReport = true;
        this._reportService.getReportTemplateAssetItemDetail()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportBatchNoTraceability() {
        this.loadingReport = true;
        this._reportService.getReportTemplateBatchNoTraceability()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportBatchNoBalance() {
        this.loadingReport = true;
        this._reportService.getReportTemplateBatchNoBalance()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportPurchasing() {
        this.loadingReport = true;
        this._reportVendorService.getReportTemplateBill()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportQCTest() {
        this.loadingReport = true;
        this._reportVendorService.getReportTemplateQCTest()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportPurchaseOrderSummary() {
        this.loadingReport = true;
        this._reportVendorService.getReportTemplatePurchaseOrderSummary()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportSaleOrderSummary() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateSaleOrderSummary()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }
    
    private getCollumnReportSaleOrderDetail() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateSaleOrderDetail()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }
    private getCollumnReportSaleOrderByItemProperty() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateSaleOrderByItemProperty()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }
    private getCollumnReportSaleInvoiceByItemProperty() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateSaleInvoiceByItemProperty()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }
    private getCollumnReportPurchaseByItemProperty() {
        this.loadingReport = true;
        this._reportVendorService.getReportTemplatePurchaseByItemProperty()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }
    private getCollumnReportDeliveryScheduleByItemProperty() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateDeliveryScheduleByItemProperty()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }
    private getCollumnReportDeliveryScheduleDetail() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateDeliveryScheduleDetail()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }
    
    private getCollumnReportDeliveryScheduleSummary() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateDeliveryScheduleSummary()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }
    

    private getCollumnReportProfitByInvoice() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateProfitByInvoice()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportVendorByInvoice() {
        this.loadingReport = true;
        this._reportVendorService.getReportTemplateVendorByBill()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportCustomerByInvoice() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateCustomerByInvoice()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportCustomerByInvoiceWithPayment() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateCustomerByInvoiceWithPayment()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportCustomerAging() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateCustomerAging()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportVendorAging() {
        this.loadingReport = true;
        this._reportVendorService.getReportTemplateVendorAging()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportSaleInvioce() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateSaleInvoice()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportSaleInvioceDetail() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateSaleInvoiceDetail()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportSaleReturn() {
        this.loadingReport = true;
        this._reportCustomerService.getReportTemplateSaleReturn()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportJournal() {
        this.loadingReport = true;
        this._reportAccounting.getReportTemplateJournal()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportLedger() {
        this.loadingReport = true;
        this._reportAccounting.getReportTemplateLedger()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportCash() {
        this.loadingReport = true;
        this._reportAccounting.getCashReportTemplate()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportCashFlow() {
        this.loadingReport = true;
        this._reportAccounting.getCashFlowReportTemplate()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    private getCollumnReportDirectCashFlow() {
        this.loadingReport = true;
        this._reportAccounting.getDirectCashFlowReportTemplate()
            .pipe(finalize(() => this.loadingReport = false))
            .subscribe(x => {
                this.initSetReportTemplate(x);
            });
    }

    // functionality for set default some setting from report default template
    private initSetReportTemplate(input: ReportOutput) {
        this.model.reportTemplate = input;
        this.model.groupByItems = [];
        this.model.groupbyFilter = [];
        this.model.columnInfo = [];
        this.model.templatePermission = true;//default original template 
        this.model.defaultTemplate = input.defaultTemplate;
        this.model.defaultTemplate2 = input.defaultTemplate2;
        this.model.defaultTemplate3 = input.defaultTemplate3;
        this.model.groupBy = input.groupby;
     
        input.columnInfo.map(t => {
            if (t.allowFilter) {
                var copy = Object.assign({}, t);
                copy.visible = false;

                if (this.displayReportBatchNoTraceabilityTemplate && t.columnName == "Search") {
                    copy.visible = true;
                }
                else if (this.displayReportBatchNoTraceabilityTemplate && t.columnName == "BatchNumber") {
                    copy.visible = true;
                }
                // Start custom set conditional of visable
                else if (t.columnName == "Account" || t.columnName == "InventoryAccount") {
                    if (this.model.inventoryAccount && this.model.inventoryAccount.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail
                        copy.visible = true;
                    }
                    if (this.model.inventoryAccount && this.model.inventoryAccount.length > 0) {
                        setTimeout(() => {
                            this.chartOfAccount.initDefaultSelect(this.model.inventoryAccount);
                        }, 100);
                    }
                }
                else if (t.columnName == "RelatedAccount") {
                    if (this.model.relatedAccounts && this.model.relatedAccounts.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail
                        copy.visible = true;
                    }
                    if (this.model.relatedAccounts && this.model.relatedAccounts.length > 0) {
                        setTimeout(() => {
                            this.relatedAccount.initDefaultSelect(this.model.relatedAccounts);
                        }, 100);
                    }
                }
                else​​ if (t.columnName == "Customer") {
                    if (this.model.customerList) {//mean has value from outside assign by default EX: click from balance sheet report acc detail
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "CustomerType" || t.columnName == "CustomerTypeName") {
                    if (this.model.customerTypes && this.model.customerTypes.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "VendorType" || t.columnName == "LabType") {
                    if (this.model.vendorTypes && this.model.vendorTypes.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "SaleType") {
                    if (this.model.transactionSaleTypes && this.model.transactionSaleTypes.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "ViewOption") {
                    if (t.defaultValue != null && !this.model.isReplaceValue) {
                        this.model.viewOption = Number(t.defaultValue);
                    }
                }
                else if (t.columnName == "Lot") {
                    if (this.model.lots && this.model.lots.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail                    
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "Location" || t.columnName == "LocationName") {
                    if (this.model.locations && this.model.locations.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail                    
                        copy.visible = true;

                    }
                }
                else if (t.columnName == "JournalTransactionType" || t.columnName == "JournalTransactionTypeName") {
                    if (this.model.journalTransactionTypeIds && this.model.journalTransactionTypeIds.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail                    
                        copy.visible = true;

                    }
                }
                else if (t.columnName == "InventoryTypes" || t.columnName == "InventoryTypesName") {
                    if (this.model.inventoryTypes && this.model.inventoryTypes.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail                    
                        copy.visible = true;

                    }
                }
                
                else if (t.columnName == "StockBalance") {
                    if (t.defaultValue != null) {
                        this.model.stockBalance = t.defaultValue.split(",");
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "OpeningBalance") {
                    if (t.defaultValue != null) {
                        this.model.openingBalance = t.defaultValue;
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "InventoryMovement") {
                    if (t.defaultValue != null) {
                        this.model.inventoryMovements = t.defaultValue.split(",");
                        copy.visible = true;
                    }

                }
                else if (t.columnName == "DeliveryStatus") {
                    if (t.defaultValue != null) {
                        this.model.deliveryStatuses = t.defaultValue.split(",");
                        copy.visible = true;
                    }

                }
                else if (t.columnName == "Status") {
                    if (t.defaultValue != null) {
                        this.model.journalStatus = t.defaultValue.split(",");
                        copy.visible = true;
                    }

                }
                else if (t.columnName == "Vendor" || t.columnName == "LabName") {
                    if (this.model.vendorList && this.model.vendorList.length > 0) {//mean has value from outside assign by default EX: click from balance sheet report acc detail
                        copy.visible = true;
                    }
                }

                else if (t.columnName == "Currency") {
                    if (this.model.currency != null) {
                        copy.visible = true;
                    }
                }

                else if (t.columnName == "JournalType" || t.columnName == "JournalTypeName") {
                    if (this.model.journalType && this.model.journalType.length > 0) {
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "Item") {
                    if (this.model.ItemList && this.model.ItemList.length > 0) {
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "ProductionLine") {
                    if (t.defaultValue != null) {
                        this.model.productionLines = t.defaultValue.split(",");
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "ProductionPlanStatus") {
                    if (t.defaultValue != null) {
                        this.model.productionPlanStatus = t.defaultValue.split(",");
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "ProductionPlanNo") {
                    if (t.defaultValue != null) {
                        this.model.productionPlans = t.defaultValue.split(",");
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "ProductionProcess") {
                    if (t.defaultValue != null) {
                        this.model.productionProcess = t.defaultValue.split(",");
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "ProductionProcessType") {
                    if (t.defaultValue != null) {
                        this.model.productionProcessTypes = t.defaultValue.split(",");
                        copy.visible = true;
                    }
                }
                else if (t.columnName == "AccountType") {
                    if (this.model.accountTypes) {
                        copy.visible = true;
                    }
                }

                else if (t.columnName == "RelatedAccountType") {
                    if (this.model.relatedAccountTypes) {
                        copy.visible = true;
                    }
                }

                else if (t.columnName == "DateRange") {
                    copy.visible = true;
                    this.initDateRange();
                    if (this.selectDefaultDateName) {
                        this.selectDate({ value: this.selectDefaultDateName });
                        this.selectDefaultDateName = this.selectDefaultDateName;
                    } else {
                        this.selectDate({ value: t.defaultValue });
                        this.selectDefaultDateName = t.defaultValue;
                    }
                }

                let obj = {
                    allowGroupby: copy.allowGroupby,
                    columnName: copy.columnName,
                    columnTitle: copy.columnTitle,
                    id: copy.id,
                    sortOrder: copy.sortOrder,
                    visible: copy.visible,
                    filterType: copy.columnType,
                    defaultValueId: copy.defaultValue,
                    filterValue: null,
                    allowShowHideFilter: copy.allowShowHideFilter,
                    showHideFilter: copy.showHideFilter,                  
                    
                }
                // End custom set conditional of visable
                this.model.groupbyFilter.push(obj);

            }
            if (t.allowGroupby) {
                var copy = Object.assign({}, t);
                copy.visible = false;
                this.model.groupByItems.push(copy);
                if (t.defaultValue) {
                    this.model.groupBy = t.defaultValue;
                }
            }
            if (t.isDisplay == true) {
                this.model.columnInfo.push(t);
            }
        });
        this.groupBySelectedChange();
        if (this.displayReportVendorByBillTemplate || this.displayReportCustomerByInvoiceTemplate || this.displayReportCustomerByInvoiceWithPaymentTemplate) {//verify the option of cols by default currency format
            this.selectedCurrencyChange();
        }

        if (this.reportTemplateId) {
            this.initDefaultTemplateDetailOfReport(this.reportTemplateId);
        }
        if (this.isFilterByAuto) {
            this.filterSubmit(this.isUpdateDate);
        }

        this.dataBinded.emit(this);
    }

    // Functionality for add more filter change select box
    public changeMoreFilter(params) {
        if (params.columnName == "Account") {
            this.model.inventoryAccount = undefined;
        }
        else if (params.columnName == "AccountType") {
            this.model.accountTypes = undefined;
        }
        else if (params.columnName == "RelatedAccountType") {
            this.model.relatedAccountTypes = undefined;
        }
        else if (params.columnName == "Search") {
            this.model.filter = undefined;
        }
        else if (params.columnName == "BatchNumber") {
            this.model.batchNumber = undefined;
        }
        else if (params.columnName == "JournalType") {
            this.model.journalType = undefined;
        }
        else if (params.columnName == "BillType" || params.filterName == "InvoiceType" || params.filterName == "Type" ) {
            this.model.billType = undefined;
        }
        else if (params.columnName == "OrderApply") {
            this.model.orderApply = undefined;
        }
        else if (params.columnName == "Vendor") {
            this.model.vendorList = undefined;
        }
        else if (params.columnName == "CustomerType") {
            this.model.customerTypes = undefined;
        }
        else if (params.columnName == "Customer") {
            this.model.customerList = undefined;
        }
        else if (params.columnName == "SaleType") {
            this.model.transactionSaleTypes = undefined;
        }
        else if (params.columnName == "Location" || params.columnName == "LocationName") {
            this.model.locations = undefined;
        }
        else if (params.columnName == "JournalTransactionType" || params.columnName == "JournalTransactionTypeName") {
            this.model.journalTransactionTypeIds = undefined;
        }
        else if (params.columnName == "InventoryTypes" || params.columnName == "InventoryTypesName") {
            this.model.inventoryTypes = undefined;
        }
        
        else if (params.columnName == "Lot") {
            this.model.lots = undefined;
        }
        else if (params.columnName == "User") {
            this.model.users = undefined;
        }
        else if (params.columnName == "ViewOption") {
            this.model.viewOption = undefined;
        }    
        else if(params.columnName == "Currency") {
            this.model.currency = undefined;
        }
        else if (params.columnName == "DateRange") {
            this.selectDefaultDateName = "asOf";
            this.selectDate({ value: this.selectDefaultDateName });
        }
        else if (params.columnName == "Item" || params.columnName == "ItemName") {
            this.model.ItemList = undefined;
        }
        else if (params.columnName == "StockBalance") {
            this.model.stockBalance = undefined;
        }
        else if (params.columnName == "OpeningBalance") {
            this.model.openingBalance = "1";
        }
        else if (params.columnName == "InventoryMovement") {
            this.model.inventoryMovements = undefined;
        }
        else if (params.columnName == "DeliveryStatus") {
            this.model.deliveryStatuses = undefined;
        }
        else if (params.columnName == "ProductionLine") {
            this.model.productionLines = undefined;
        }
        else if (params.columnName == "ProductionPlanStatus") {
            this.model.productionPlanStatus = undefined;
        }
        else if (params.columnName == "ProductionPlanNo") {
            this.model.productionPlans = undefined;
        }
        else if (params.columnName == "ProductionProcess") {
            this.model.productionProcess = undefined;
        }
        else if (params.columnName == "ProductionProcessType") {
            this.model.productionProcessTypes = undefined;
        }
        else if (params.columnName == "Status") {
            this.model.journalStatus = undefined;
        }
        //check if properties
        else if (params.filterType == 13) {
            params.filterValue = undefined;
        }
    }

    public getUsersSelected(params) {
        this.model.users = params;
    }

    public checkAllField() {
        if (this.model.checkAll) {
            this.model.columnInfo.map(t => {
                if (t.disableDefault == false) {
                    t.visible = true;
                }
            });
        } else {
            this.model.columnInfo.map(t => {
                if (t.disableDefault == false) {
                    t.visible = false;
                }
            });
        }
    }

    public checkField() {
        let bool = this.model.columnInfo.findIndex(t => t.visible === false);
        if (bool < 0) {
            this.model.checkAll = true;
        } else {
            this.model.checkAll = false;
        }
    }

    public updatePurchaseAccountSelected(ids) {
        this.model.purchaseAccount = ids;
    }
    
    public updateSaleAccountSelected(ids) {
        this.model.saleAccount = ids;
    }

    public updateAccountSelected(ids) {
        this.model.inventoryAccount = ids;
    }

    public updateRelatedAccountSelected(ids) {
        this.model.relatedAccounts = ids;
    }

    /*******************************************
     * End Functionality for Report Template ***
     *******************************************/
    selectedCustomerChangeCombo($event) {
        this.selectedCustomerChange.emit(this.model.customerList);
    }

    classSelectedChange($event) {
        this.selectedClassChange.emit(this.model.classes);
    }

    selectedVendorChange(params) {
        this.vendorSelectedChange.emit(params);
    }

    customerChange(params) {
        this.customerSelectedChange.emit(params);
    }

    customerSelectedTypeChange(params) {
        this.customerTypes = params;
        this.model.customerTypes = params;
    }

    vendorSelectedTypeChange(params) {
        this.vendorTypes = params;
        this.model.vendorTypes = params;
    }

    transactionSaleTypeSelectedTypeChange(params) {
        this.transactionSaleTypes = params;
        this.model.transactionSaleTypes = params;
    }

    currencySelectedTypeChange(params) {
        this.currency = params;
        this.model.currency = params;
    }
    selectPaidStatusChange(params) {
        this.paidStatus = params;
        this.model.paidStatus = params;
    }

    // Functionality for update singal model properties 
    public updateModel(propertyName: string, value: any) {
        this.model[propertyName] = value;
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

    selectJournalChange(params) {
        this.model.journalStatus = params;
    }

    selectJournalTypeChange(params) {
        this.model.journalType = params;
    }

    selectedBillChange(params) {
        this.model.billList = params;
    }

    selectedUserActivityTransactionChange(params){
        this.model.UserActivityTransactionList = params;
    }

    selectedUserActivityChange(params){
        this.model.UserActivityList = params;
    }

    selectedInvoiceChange(params) {
        this.model.invoiceList = params;
    }

    selectedPOChange(params) {
        this.model.purchaseNoList = params;
    }

    selectedSOChange(params) {
        this.model.saleNoList = params;
    }

    selectedItemReceiptChange(params) {
        this.model.itemReceiptList = params;
    }

    getAccountType(value?: string) {
        let accountTypeFilter = new GetAccountTypeListInput();
        accountTypeFilter.filter = value;
        this.loadingAccountType = true;
        this._accountTypeServiceProxy.find(accountTypeFilter)
            .pipe(finalize(() => this.loadingAccountType = false))
            .subscribe((result) => {
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.accountTypeName,
                        value: item.id,
                        obj: item
                    });
                });
                this.accountTypeLists = arrayList;
            });
    }

    // Start for Item 
    private getItemProperties() {
        this.itemTypeInput = new GetItemTypeListInput();
        this._itemPropertyService.find(this.itemTypeInput).subscribe((result) => {
            this.properties = result.items;
            //map default value if have set from outside
            if (this.propertiesTemp && this.propertiesTemp.length > 0) {
                let pValues = [];
                this.propertiesTemp.map(x => {
                    if (x.propertyValueIds) {
                        pValues = pValues.concat(x.propertyValueIds);
                    }
                });
                this.properties.map(x => {
                    x.propertyValueIds = [];
                    x.value.map(y => {
                        let found = pValues.find(element => element == y.id);
                        if (found) {
                            x.propertyValueIds = x.propertyValueIds.concat(y.id);
                        }
                    });
                });
            }
            console.log(this.properties);
        });
    }

    // Functionality for check default value from outside ex: from cache 
    setDefaultSelectProperty(params: any) {
        if (!this.model.properties) return;
        if (this.model.properties.length > 0) {
            this.model.properties.map(x => {
                params.value.map(y => {
                    if (y.id == x) {
                        params.propertyValueId = x;
                        this.propertiesTemp.push(params);//push to temp of properties to check if user want to change to another property than it will replace value 
                    }
                });
            });
        }
    }

    private getItemType() {
        this.itemTypeInput = new GetItemTypeListInput();
        this._itemTypeService.find(this.itemTypeInput).subscribe((result) => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.name,
                    value: item.id,
                    obj: item
                });
            });
            this.itemTypeLists = arrayList;
        });
    }

    public getChartOfAccount(value?: string) {
        this.chartAccountInput = new GetChartAccountListInput();
        this.loadingChartOfAccout = true;
        this.chartAccountInput.filter = value;
        //this._chartOfAccountService.find(this.chartAccountInput)
        //    .pipe(finalize(() => this.loadingChartOfAccout = false)).subscribe((result) => {
        //    let arrayList = [];
        //    result.items.map(item => {
        //        arrayList.push({
        //            label: item.accountName,
        //            value: item.id,
        //            obj: item
        //        });
        //    });
        //    this.chartAccountLists = arrayList;
        //});
    }
    // Functionality for check get property
    checkProperty(params: any) {
        let res = [];
        let bool = this.containsObject(params, this.propertiesTemp);
        if (!bool) {
            this.propertiesTemp.push(params);
        }
        for (let p of this.propertiesTemp) {
            p.propertyValueId ? res.push(p.propertyValueId) : '';//add new value id
        }
        this.model.properties = res;
    }
    // Functionality for check if contain existing object
    private containsObject(obj, list) {
        var x;
        for (x in list) {
            if (list.hasOwnProperty(x) && list[x] === obj) {
                return true;
            }
        }
        return false;
    }
    // End for Item

    getLocation(params) {
        this.model.locations = params;
    }

    getInventoryTransactionType(params) {
        this.model.journalTransactionTypeIds = params;
    }
    getInventoryType(params) {
        this.model.inventoryTypes = params;
        setTimeout(() => {                
                this.inventorytransactiontypecombo.filterCombo(params);  
                this.model.transactionTypeIds = null;              
        }, 10);
       
    }

    getTransactionType(params) {
        this.model.transactionTypeIds = params;
    }

    /**************************************
     * Start Functionality for Date Range *
     **************************************/
    private initDateRange() {
        this.dateLists = [
            {
                value: 'asOf',
                label: this.l('AsOf')
            },
            {
                value: 'asOfToday',
                label: this.l('AsOfToday')
            }];

        if (!this.hideCustomDateSelectDate) {
            this.dateLists.push({
                value: 'custom',
                label: this.l('DateRangeCustom')
            });
        }

        this.dateLists = this.dateLists.concat([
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
            }
            
        ]);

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
    /**************************************
    * End of Functionality for Date Range *
    **************************************/
}


// declare model properties for filter
export class FilterOption implements IOptionFilter {
    stockBalance: Array<string>;
    openingBalance: any;
    inventoryMovements: Array<string>;
    permissionReadWrite: CreateTemplatePermissionReadWrite;
    reportTemplate: ReportOutput;
    isActive: boolean;
    cardStatus: Array<any>;
    isClickSubmit: boolean;
    filter: string;
    batchNumber: string;
    templatePermission: boolean;
    dateSelect: string;
    users: any;
    customerList: Array<string>;
    itemTypes: Array<number>;
    purchaseNoList: Array<string>;
    saleNoList: Array<string>;
    ItemList: Array<string>;
    UserActivityTransactionList: Array<GetListActivityOutput>;
    UserActivityList: Array<string>;
    errorStates: number;
    accountTypes: Array<any>;
    relatedAccountTypes: Array<any>;
    properties: Array<any>;
    purchaseAccount: Array<string>;
    saleAccount: Array<string>;
    vendorId: string;
    inventoryAccount: Array<string>;
    relatedAccounts: Array<string>;
    fromDate: Date;
    toDate: Date;
    vendorList: Array<string>;
    currency: number;
    paidStatus: Array<number>;
    itemReceiptList: Array<string>;
    billType: number;
    orderApply: number;
    viewOption: number;
    itemIssueList: Array<string>;
    billList: Array<string>;
    journalStatus: Array<any>;
    journalType: Array<any>;
    customerTypes: Array<any>;
    vendorTypes: Array<any>;
    transactionSaleTypes: Array<any>;
    locations: Array<number>;
    journalTransactionTypeIds: Array<string>;
    inventoryTypes : Array<number>;
    transactionTypeIds :Array<string>;
    classes: Array<number>;
    locationId: string;
    lots: Array<any>;
    monthSelected: string;
    invoiceList: Array<string>;
    showGroupHeaderIfNoRecords: boolean;
    groupbyFilter: {
        allowGroupby: boolean;
        columnName: string;
        columnTitle: string;
        id: any;
        sortOrder: number;
        visible: boolean;
        filterType: number;
        filterValue: any;
        defaultValueId: string;
        allowShowHideFilter: boolean;
        showHideFilter: boolean;
    }[];
    reportSaveTemplate: string;
    defaultTemplate: DefaultSaveTemplateOutput;
    defaultTemplate3: DefaultSaveTemplateOutput;
    defaultTemplate2: DefaultSaveTemplateOutput;
    groupByItems: CollumnOutput[];
    checkAll: boolean;
    columnInfo: CollumnOutput[];
    groupBy: string;
    reportSaveTemplate2: string;
    reportSaveTemplate3: string;
    isReplaceValue: boolean;
    scheduleStatus: number[] | undefined;
    calculationStates!: CalculationStates2[] | undefined;
    constructor(data?: IOptionFilter) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }
    deliveryStatuses: any[] | undefined;
    productionPlanStatus: any[] | undefined;
    productionLines: any[] | undefined;
    productionPlans: any[] | undefined;
    productionProcess: any[] | undefined;
    noProductionPlan: boolean;
    productionProcessTypes: any[] | undefined;
    trackType: any | undefined;
    qcTestTemplates: any[] | undefined;
    labTestStatus: any[] | undefined;
    passFail: boolean | undefined;
    testParameters: any[] | undefined;
    //init(data?: any) {
    //    if (data) {
    //        this.isActive = data["isActive"];
    //        this.filter = data["filter"];
    //        this.accountTypes = data["accountType"];
    //    }
    //}

    //static fromJS(data: any): FilterOption {
    //    let result = new FilterOption();
    //    result.init(data);
    //    return result;
    //}

    //toJSON(data?: any) {
    //    data = typeof data === 'object' ? data : {};
    //    data["isActive"] = this.isActive;
    //    data["filter"] = this.filter;
    //    data["accountType"] = this.accountTypes;
    //    return data;
    //}
}

export interface IOptionFilter {
    isClickSubmit: boolean;
    // general properties
    permissionReadWrite: CreateTemplatePermissionReadWrite;
    reportTemplate: ReportOutput;
    isActive: boolean;
    cardStatus :Array<any>;
    filter: string;
    batchNumber: string;
    ItemList: Array<string>;
    UserActivityTransactionList: Array<GetListActivityOutput>;
    UserActivityList: Array<string>;
    errorStates: number;
    purchaseNoList: Array<string>;
    saleNoList: Array<string>;
    isReplaceValue: boolean;
    fromDate: Date;
    toDate: Date;
    templatePermission: boolean;
    billType: number;
    orderApply: number;
    viewOption: number;
    classes: Array<number>;
    locationId: string;
    dateSelect: string;
    vendorList: Array<string>;
    // chart of account properties
    accountTypes: Array<any>;
    relatedAccountTypes: Array<any>;
    monthSelected: string;
    currency: number;
    // item properties
    itemTypes: Array<number>;
    users: any;
    properties: Array<any>;
    purchaseAccount: Array<string>;
    saleAccount: Array<string>;
    inventoryAccount: Array<string>;
    relatedAccounts: Array<string>;
    billList: Array<string>;
    itemReceiptList: Array<string>;
    journalStatus: Array<any>;
    journalType: Array<any>;
    vendorId: string;
    paidStatus: Array<number>;
    locations: Array<any>;
    journalTransactionTypeIds:Array<any>;
    inventoryTypes : Array<any>;
    transactionTypeIds :Array<any>;
    lots: Array<any>;
    customerList: Array<string>;
    invoiceList: Array<string>;
    itemIssueList: Array<string>;
    checkAll: boolean;
    showGroupHeaderIfNoRecords: boolean;
    groupbyFilter: {
        allowGroupby: boolean;
        columnName: string;
        columnTitle: string;
        id: any;
        sortOrder: number;
        visible: boolean;
        filterType: number;
        defaultValueId: string;
        filterValue: any;
        allowShowHideFilter: boolean;
        showHideFilter: boolean;
        
    }[];
    columnInfo: CollumnOutput[];
    customerTypes: Array<any>;
    vendorTypes: Array<any>;
    transactionSaleTypes: Array<any>;
    groupBy: string;
    groupByItems: CollumnOutput[];
    reportSaveTemplate: string;
    reportSaveTemplate2: string;
    reportSaveTemplate3: string;
    defaultTemplate: DefaultSaveTemplateOutput;
    defaultTemplate2: DefaultSaveTemplateOutput;
    defaultTemplate3: DefaultSaveTemplateOutput;
    stockBalance: Array<string>;
    openingBalance: any;
    inventoryMovements: Array<string>;
    scheduleStatus: number[] | undefined;
    calculationStates: CalculationStates2[] | undefined;
    deliveryStatuses: any[] | undefined;
    productionPlanStatus: any[] | undefined;
    productionLines: any[] | undefined;
    productionPlans: any[] | undefined;
    productionProcess: any[] | undefined;
    noProductionPlan: boolean;
    productionProcessTypes: any[] | undefined;
    trackType: any | undefined;
    qcTestTemplates: any[] | undefined;
    labTestStatus: any[] | undefined;
    passFail: boolean | undefined;
    testParameters: any[] | undefined;
}
