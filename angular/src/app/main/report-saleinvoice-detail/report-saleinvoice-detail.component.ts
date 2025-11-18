import {
    Component, OnInit, Injector, ViewChild,
    AfterContentChecked, ChangeDetectorRef, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportTemplateServiceProxy,
    ReportOutput,
    GetSaleInvoiceReportInput,  
    GetFilterTemplateOutput,
    GetColumnTemplateOutput, 
    UpdateTemplate,
    CreateTemplate,
    UpdateTemplateReportType,
    CreateTemplateReportType,

    ReportCustomerServiceProxy,
    PagedResultWithTotalColuumnsDtoOfGetListSaleInvoiceReportOutput,
    CreateOrUpdateMemberGroupItemTamplate,

    CurrencyFilter,
    GetSaleInvoiceDetailReportInput,
    PagedResultWithTotalColuumnsDtoOfGetListSaleInvoiceDetailReportOutput,
    GetListReportSaleInvoiceInput,
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { ChartAccountComboComponent, ChartAccountCombo } from './../shared/chart-account-combo.component';
import { Title } from '@angular/platform-browser';
import * as _ from 'lodash';
import { finalize, filter } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { SaveTemplateComponent } from '@app/main/reports/save-template/save-template.component';
import { Router, ActivatedRoute } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
@Component({
  selector: 'app-report-saleinvoice-detail',
  templateUrl: './report-saleinvoice-detail.component.html',
  styleUrls: ['./report-saleinvoice-detail.component.css'],
  animations: [appModuleAnimation()]
})
export class ReportSaleinvoiceDetailComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    editTitleHeader: boolean;
    createOrUpdateCache: CreateTemplate;
    cacheName = "SaleInvoice-report";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    roundDigit = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigit : 2;
    roundDigitUnitCost = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigitUnitCost : 2;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    disableAccount: boolean = true;
    canExportPDF: boolean = this.permission.isGranted(PermissionName.tenant.report.saleInvoiceDetail.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.saleInvoiceDetail.exportExcel);
    loading: boolean;
    filter: GetSaleInvoiceDetailReportInput;
    filterGetList: GetListReportSaleInvoiceInput;
    model: PagedResultWithTotalColuumnsDtoOfGetListSaleInvoiceDetailReportOutput;
    rowIndex: number;
    subIndex: number;
    taxRate: number = 0;
    unitPrice: number = 0;
    total: number = 0;
    screenWidth: number;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string;
    isHasSumFooter: boolean;
    isCreateUpdate: boolean = false;
    defaultVirtualScroll = 36;
    templateName: string;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    viewType: any;
    isCreate: boolean;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    templateId: number;
    innerHeight: number;
    display: boolean;
    sidebar: number;
    totalCount: number;
    isAsOf: boolean;
    currencyFilter: CurrencyFilter;
    isHasMultipleHeader: boolean = false;
    constructor(injector: Injector,
        private _route: ActivatedRoute,
        private _router: Router,
        private _reportService: ReportCustomerServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("SaleInvoiceDetailReport") + this.corarlApp);
    }

    ngAfterContentChecked(): void {
        this.cdref.detectChanges();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.setMinHeightTable();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
    }
    
    //public loadDataOnScroll(event: LazyLoadEvent) {
    //    if (this.model.totalCount != this.model.items.length && event.first != 0) {
    //        this.loadMore();
    //    }
    //}

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.createOrUpdateCache = new CreateTemplate();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.filter = new GetSaleInvoiceDetailReportInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.templateId = this._route.snapshot.queryParams.id;
        this.model = new PagedResultWithTotalColuumnsDtoOfGetListSaleInvoiceDetailReportOutput();
        this.model.items = [];
        this.model.totalCount = 0;
        this.model.totalResult = {};
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }

        this.roundDigit = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigit : 2;
        this.roundDigitUnitCost = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigitUnitCost : 2;
    }

    getList(): void {
        this.loading = true;
        this.filter.skipCount = 0;
        this.filter.isLoadMore = false;
        this.filter.usePagination = true;

        this.filterGetList = GetListReportSaleInvoiceInput.fromJS(this.filter);
        this._reportService.getSaleInvoiceDetailReport(this.filterGetList)            
        .pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.display = false;

            this.isHasMultipleHeader = x.items.length > 0 && x.items[0].currencyColumnTotals.length > 1;
          
            this.groupBy();

            this.bindVirtulaScrollEvent(x.totalCount);
        });
    }

    onVirtulaScroll(e: any) {
        this.loadMore();
    }

    loadMore() {
        this.filter.skipCount = this.model.items.length;
        this.loading = true;
        this.filter.isLoadMore = true;
        this.filter.usePagination = true;

        this.filterGetList = GetListReportSaleInvoiceInput.fromJS(this.filter);
        this._reportService.getSaleInvoiceDetailReport(this.filterGetList)
        .pipe(finalize(() => this.loading = false)).subscribe(x => {
            x.items.map(i => {
                this.model.items.push(i);
            });
            this.groupBy();
        })
    }

    filterSubmit(params: FilterOption) {
        this.filter.columnNamesToSum = [];
        this.isAsOf = moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD");
        this.filter.accounts = params.inventoryAccount;
        this.filter.filter = params.filter;
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.items = params.ItemList;
        this.filter.locations = params.locations;
        this.filter.customers = params.customerList;
        this.filter.customerTypes = params.customerTypes;
        this.filter.users = params.users;
        this.filter.groupBy = params.groupBy;
        this.templatePermission = params.templatePermission;
        this.reportFilter = params;
        this.filter.accountTypes = params.accountTypes;
        this.cols = [];
        this.filter.billTypes = params.billType;
        this.totalFullWidth = 0;
        this.tableWidth = 0;
        this.currencyFilter = params.currency;
        this.filter.currencyFilter = params.currency;
        this.filter.saleTypes = params.transactionSaleTypes;
        this.filter.propertyDics = params.properties;
        this.filter.journalTypes = params.journalType;

        this.isHasSumFooter = false;
        if (params.reportTemplate) {//add header table
            params.columnInfo.map((t, index) => {
                if (t.visible) {
                    let copy = Object.assign({}, t);
                   
                    this.cols.push(copy);
                    this.totalFullWidth += copy.columnLength;
                    this.tableWidth += copy.columnLength;
                }
                if (t.allowFunction && t.visible) {
                    this.isHasSumFooter = true;
                    this.filter.columnNamesToSum.push(t.columnName);
                }
            });
        }// sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
        if (params.isClickSubmit) {
            this.getList();
        } else {
            this.setMinHeightTable();
        }
    }

    private calculateWidthTable() {
        this.totalFullWidth = 0;
        this.cols.map(x => this.totalFullWidth += x.columnLength);
    }

    private groupBy(): void {
        this.hasGroupBy = "";
      
        if (this.reportFilter.groupBy == "Location") {
            this.hasGroupBy = "locationId";
        }
        if (this.reportFilter.groupBy == "Account") {
            this.hasGroupBy = "accountId";
        }
        if (this.reportFilter.groupBy == "Date") {
            this.hasGroupBy = "date";
        }
        if (this.reportFilter.groupBy == "Item") {
            this.hasGroupBy = "itemId";
        }
        if (this.reportFilter.groupBy == "Customer") {
            this.hasGroupBy = "customerId";
        }
        if (this.reportFilter.groupBy == "JournalNo") {
            this.hasGroupBy = "journalNo";
        }
        if (this.reportFilter.groupBy == "Reference") {
            this.hasGroupBy = "reference";
        }
        let totalItem = 0;
        this.groupItem = _.chain(this.model.items)
            .groupBy(this.hasGroupBy)
            .map((v, i) => {
                console.log(this.formatDate.toUpperCase());
                switch (this.reportFilter.groupBy) {

                    case "Account":
                        i = v[0].accountCode + " - " + v[0].accountName;
                        break;
                    case "Location":
                        i = v[0].locationName;
                        break;
                    case "Item":
                        if (v[0].itemCode != null) {
                            i = v[0].itemCode + " - " + v[0].itemName;
                        } else {
                            i = "";
                        }
                        break;
                    case "Customer":
                        i = v[0].customerName;
                        break;
                    case "JournalNo":
                        i = v[0].journalNo;
                        break;
                    case "Reference":
                        i = v[0].reference;
                        break;
                    case "Date":
                        i = v[0].date.toString();
                }

                let total = 0, totals = {};
                let paid = 0, paids = {};
                let balance = 0, balances = {};
                let netWeight = 0;
                let qty = 0;
                let index = 0;
                let receivePayment = 0, receivePayments = {};
                let totalReceive = 0, totalReceives = {};

                let paidCash = 0, paidCashes = {};
                let paidBank = 0, paidBanks = {};
                let paidCredit = 0, paidCredits = {};
                let paidOther = 0, paidOthers = {};
                let receiveCash = 0, receiveCashes = {};
                let receiveBank = 0, receiveBanks = {};
                let receiveCredit = 0, receiveCredits = {};
                let receiveOther = 0, receiveOthers = {};
                let totalReceiveCash = 0, totalReceiveCashes = {};
                let totalReceiveBank = 0, totalReceiveBanks = {};
                let totalReceiveCredit = 0, totalReceiveCredits = {};
                let totalReceiveOther = 0, totalReceiveOthers = {};
                

                totalItem += v.length + (this.hasGroupBy ? 2 : 0);

                v.map(t => {
                    if (index > 0) {
                        t.paid = 0;
                        t.balance = 0;

                        t.paidCash = 0;
                        t.paidBank = 0;
                        t.paidCredit = 0;
                        t.paidOther = 0;

                        if (!t.isPayment) {
                            t.receivePayment = 0;
                            t.totalReceive = 0;

                            t.receiveCash = 0;
                            t.receiveBank = 0;
                            t.receiveCredit = 0;
                            t.receiveOther = 0;
                            t.totalReceiveCash = 0;
                            t.totalReceiveBank = 0;
                            t.totalReceiveCredit = 0;
                            t.totalReceiveOther = 0;
                        }

                        t.currencyColumnTotals.map(x => {
                            x.paid = 0;
                            x.balance = 0;

                            x.paidCash = 0;
                            x.paidBank = 0;
                            x.paidCredit = 0;
                            x.paidOther = 0;

                            if (!t.isPayment) {
                                x.receivePayment = 0;
                                x.totalReceive = 0;

                                x.receiveCash = 0;
                                x.receiveBank = 0;
                                x.receiveCredit = 0;
                                x.receiveOther = 0;
                                x.totalReceiveCash = 0;
                                x.totalReceiveBank = 0;
                                x.totalReceiveCredit = 0;
                                x.totalReceiveOther = 0;
                            }

                        });
                    }

                    index++;
                    total += t.total;
                    paid += t.paid;
                    balance += t.balance;
                    netWeight += t.netWeight;
                    qty += t.qty;
                    receivePayment += t.receivePayment;
                    totalReceive += t.totalReceive;

                    paidCash += t.paidCash;
                    paidBank += t.paidBank;
                    paidCredit += t.paidCredit;
                    paidOther += t.paidOther;

                    receiveCash += t.receiveCash;
                    receiveBank += t.receiveBank;
                    receiveCredit += t.receiveCredit;
                    receiveOther += t.receiveOther;

                    totalReceiveCash += t.totalReceiveCash;
                    totalReceiveBank += t.totalReceiveBank;
                    totalReceiveCredit += t.totalReceiveCredit;
                    totalReceiveOther += t.totalReceiveOther;

                    t.currencyColumnTotals.map(x => {

                        totals[x.currencyCode] = totals[x.currencyCode] ? totals[x.currencyCode] + x.total : x.total;
                        paids[x.currencyCode] = paids[x.currencyCode] ? paids[x.currencyCode] + x.paid : x.paid;
                        balances[x.currencyCode] = balances[x.currencyCode] ? balances[x.currencyCode] + x.balance : x.balance;
                        receivePayments[x.currencyCode] = receivePayments[x.currencyCode] ? receivePayments[x.currencyCode] + x.receivePayment : x.receivePayment;                    
                        totalReceives[x.currencyCode] = totalReceives[x.currencyCode] ? totalReceives[x.currencyCode] + x.totalReceive : x.totalReceive;

                        paidCashes[x.currencyCode] = paidCashes[x.currencyCode] ? paidCashes[x.currencyCode] + x.paidCash : x.paidCash;
                        paidBanks[x.currencyCode] = paidBanks[x.currencyCode] ? paidBanks[x.currencyCode] + x.paidBank : x.paidBank;
                        paidCredits[x.currencyCode] = paidCredits[x.currencyCode] ? paidCredits[x.currencyCode] + x.paidCredit : x.paidCredit;
                        paidOthers[x.currencyCode] = paidOthers[x.currencyCode] ? paidOthers[x.currencyCode] + x.paidOther : x.paidOther;

                        receiveCashes[x.currencyCode] = receiveCashes[x.currencyCode] ? receiveCashes[x.currencyCode] + x.receiveCash : x.receiveCash;
                        receiveBanks[x.currencyCode] = receiveBanks[x.currencyCode] ? receiveBanks[x.currencyCode] + x.receiveBank : x.receiveBank;
                        receiveCredits[x.currencyCode] = receiveCredits[x.currencyCode] ? receiveCredits[x.currencyCode] + x.receiveCredit : x.receiveCredit;
                        receiveOthers[x.currencyCode] = receiveOthers[x.currencyCode] ? receiveOthers[x.currencyCode] + x.receiveOther : x.receiveOther;

                        totalReceiveCashes[x.currencyCode] = totalReceiveCashes[x.currencyCode] ? totalReceiveCashes[x.currencyCode] + x.totalReceiveCash : x.totalReceiveCash;
                        totalReceiveBanks[x.currencyCode] = totalReceiveBanks[x.currencyCode] ? totalReceiveBanks[x.currencyCode] + x.totalReceiveBank : x.totalReceiveBank;
                        totalReceiveCredits[x.currencyCode] = totalReceiveCredits[x.currencyCode] ? totalReceiveCredits[x.currencyCode] + x.totalReceiveCredit : x.totalReceiveCredit;
                        totalReceiveOthers[x.currencyCode] = totalReceiveOthers[x.currencyCode] ? totalReceiveOthers[x.currencyCode] + x.totalReceiveOther : x.totalReceiveOther;
                        
                    });
                });
               
                //total field to the same of key of col easy access in frontend
                return {
                    name: i,
                    values: _.map(v),
                    total: this.isHasMultipleHeader ? totals : total,
                    paid: this.isHasMultipleHeader ? paids : paid,
                    balance: this.isHasMultipleHeader ? balances : balance,
                    netWeight: netWeight,
                    qty: qty,
                    receivePayment: this.isHasMultipleHeader ? receivePayments : receivePayment,
                    totalReceive: this.isHasMultipleHeader ? totalReceives : totalReceive,

                    paidCash: this.isHasMultipleHeader ? paidCashes : paidCash,
                    paidBank: this.isHasMultipleHeader ? paidBanks : paidBank,
                    paidCredit: this.isHasMultipleHeader ? paidCredits : paidCredit,
                    paidOther: this.isHasMultipleHeader ? paidOthers : paidOther,

                    receiveCash: this.isHasMultipleHeader ? receiveCashes : receiveCash,
                    receiveBank: this.isHasMultipleHeader ? receiveBanks : receiveBank,
                    receiveCredit: this.isHasMultipleHeader ? receiveCredits : receiveCredit,
                    receiveOther: this.isHasMultipleHeader ? receiveOthers : receiveOther,

                    totalReceiveCash: this.isHasMultipleHeader ? totalReceiveCashes : totalReceiveCash,
                    totalReceiveBank: this.isHasMultipleHeader ? totalReceiveBanks : totalReceiveBank,
                    totalReceiveCredit: this.isHasMultipleHeader ? totalReceiveCredits : totalReceiveCredit,
                    totalReceiveOther: this.isHasMultipleHeader ? totalReceiveOthers : totalReceiveOther,
                    
                }
            }).value();
        if (this.model.totalCount > this.model.items.length) {
            this.totalCount = totalItem + 1;// take to have event fire when scroll to the end
        } else {
            this.totalCount = this.model.items.length;
        }
        this.setMinHeightTable();
    }

    // Functionality for sort order header
    public colReorder($event?: any) {
        let count = 0;
        // reorder sortOrder of header table
        $event.columns.map(t => {
            this.cols[count].sortOrder = count;
            count++;
        });
    }
    // Functionality for col resize
    public colResize($event?: any) {
        this.cols[$event.element.cellIndex].columnLength += $event.delta;
        if (this.cols[$event.element.cellIndex].columnLength < 50) {//validate cannot allow smaller than 100 width too small otherwise crush style
            this.cols[$event.element.cellIndex].columnLength = 50;
        }
        this.calculateWidthTable();
        this.setMinHeightTable();
    }

  
    public savePopup() {
        this.isCreate = false;
        this.saveTemplateModal.show(
            this.reportFilter.reportTemplate.templateName,
            this.reportFilter.reportTemplate.templateType,
            this.reportFilter.reportTemplate.permissionReadWrite,
            this.reportFilter.reportTemplate.memberGroupItemTamplate);
    }

    public saveNewPopup() {
        this.isCreate = true;
        this.saveTemplateModal.show(this.reportFilter.reportTemplate.templateName,
            this.reportFilter.reportTemplate.templateType,
            this.reportFilter.reportTemplate.permissionReadWrite,
            this.reportFilter.reportTemplate.memberGroupItemTamplate);
    }

    public saveTemplatePopup(params) {
        this.templateName = params.templateName;
        this.viewType = params.view;
        this.permissionReadWrite = params.permissionReadWrite;
        this.itemListUserOrUserGroup = params.itemsList;
        if (this.isCreate) {
            this.saveNewTemplate();
        } else {//update
            this.saveTemplate();
        }
    }


    private saveTemplate() {
        let inputUpdate = new UpdateTemplate();
        inputUpdate.id = this.templateId;
        inputUpdate.templateName = this.templateName;
        inputUpdate.templateType = this.viewType;
        inputUpdate.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        inputUpdate.permissionReadWrite = this.permissionReadWrite;
        inputUpdate.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        inputUpdate.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "InvoiceType") {
                value = this.reportFilter.billType ? this.reportFilter.billType : "";
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "Customer") {
                value = this.reportFilter.customerList ? this.reportFilter.customerList.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "SaleType") {
                value = this.reportFilter.transactionSaleTypes ? this.reportFilter.transactionSaleTypes.toString() : "";
            }
            else if (t.columnName == "CustomerType" || t.columnName == "CustomerTypeName") {
                value = this.reportFilter.customerTypes ? this.reportFilter.customerTypes.toString() : "";
            }
            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.filterType == 13) {//which mean for item properties
                value = t.filterValue ? t.filterValue.toString() : "";
            }

            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                defaultValueId: t.defaultValueId,
                filterType: t.filterType,
                sortOrder: t.sortOrder,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
            });
        });
        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._17;//set default 6 which mean for inventory
        this.loading = true;
        inputUpdate.columns = this.reportFilter.columnInfo.map(t => {
            // replace value of sort order or title
            let columnTitle = t.columnTitle;
            let sortOrder = t.sortOrder;
            let columnLength = t.columnLength;
            let index = this.cols.findIndex(i => t.columnName == i.columnName);
            if (index >= 0) {
                columnTitle = this.cols[index].columnTitle;
                sortOrder = this.cols[index].sortOrder;
                columnLength = this.cols[index].columnLength;
            }
            return GetColumnTemplateOutput.fromJS({
                columnName: t.columnName,
                columnTitle: columnTitle,
                sortOrder: sortOrder,
                visible: t.visible,
                allowGroupby: t.allowGroupby,
                columnLength: columnLength,
                columnType: t.columnType,
                allowFunction: t.allowFunction,
                columnId: t.id,
                isDisplay: t.isDisplay,
                allowFilter: t.allowFilter,
                disableDefault: t.disableDefault,
            });
        });
        this._reportTemplate.update(inputUpdate)
            .pipe(finalize(() => this.loading = false)).subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.filterSaction.setReportDefaultValue(result);
            });
    }

    private saveNewTemplate() {
        this.createOrUpdateCache.templateName = this.templateName;
        this.createOrUpdateCache.templateType = this.viewType;
        this.createOrUpdateCache.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.createOrUpdateCache.reportCategory = 2;
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }

            else if (t.columnName == "InvoiceType") {
                value = this.reportFilter.billType ? this.reportFilter.billType : "";
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "Customer") {
                value = this.reportFilter.customerList ? this.reportFilter.customerList.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "SaleType") {
                value = this.reportFilter.transactionSaleTypes ? this.reportFilter.transactionSaleTypes.toString() : "";
            }
            else if (t.columnName == "CustomerType") {
                value = this.reportFilter.customerTypes ? this.reportFilter.customerTypes.toString() : "";
            }
            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.filterType == 13) {//which mean for item properties
                value = t.filterValue ? t.filterValue.toString() : "";
            }

            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                sortOrder: t.sortOrder,
                defaultValueId: t.defaultValueId,
                filterType: t.filterType,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
                
            });
        });
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._17;//set default 6 which mean for balance sheet
        this.loading = true;
        this.createOrUpdateCache.columns = this.reportFilter.columnInfo.map(t => {
            // replace value of sort order or title
            let columnTitle = t.columnTitle;
            let sortOrder = t.sortOrder;
            let columnLength = t.columnLength;
            let index = this.cols.findIndex(i => t.columnName == i.columnName);
            if (index >= 0) {
                columnTitle = this.cols[index].columnTitle;
                sortOrder = this.cols[index].sortOrder;
                columnLength = this.cols[index].columnLength;
            }
            return GetColumnTemplateOutput.fromJS({
                columnName: t.columnName,
                columnTitle: columnTitle,
                sortOrder: sortOrder,
                visible: t.visible,
                allowGroupby: t.allowGroupby,
                columnLength: columnLength,
                columnType: t.columnType,
                allowFunction: t.allowFunction,
                columnId: t.id,
                isDisplay: t.isDisplay,
                allowFilter: t.allowFilter,
                disableDefault: t.disableDefault,
            });
        });
        this._reportTemplate.create(this.createOrUpdateCache)
            .pipe(finalize(() => this.loading = false)).subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.templateId = result.id;
                this.filterSaction.setReportDefaultValue(result);
            });
    }

    public deleteTemplate() {
        console.log(this.reportFilter.reportTemplate);
        this.message.confirm(
            this.l('DeleteWarningMessage', this.reportFilter.reportTemplate.templateName),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.loading = true;
                    this._reportTemplate.delete(this.templateId)
                        .pipe(finalize(() => this.loading = false)).subscribe((result) => {
                            this.notify.info(this.l('SavedSuccessfully'));
                            this._router.navigateByUrl('/app/main/reports');
                        });
                }
            }
        );
    }

    public exportExcel() {
        this.loading = true;     
        this.filter.reportOutput = new ReportOutput();
        this.filter.groupBy = this.reportFilter.groupBy;
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.columnTitle = this.cols[colIndex].columnTitle;
                x.columnLength = this.cols[colIndex].columnLength;
                x.sortOrder = this.cols[colIndex].sortOrder;
            }
        });
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = moment(this.toLocalDate(this.filter.fromDate));
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelSaleInvoiceDetailReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPDF() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        this.filter.groupBy = this.reportFilter.groupBy;
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.columnLength = this.cols[colIndex].columnLength;
                x.columnTitle = this.cols[colIndex].columnTitle;
                x.sortOrder = this.cols[colIndex].sortOrder;
            }
        });
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = moment(this.toLocalDate(this.filter.fromDate));
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPDFSaleInvoiceDetailReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

}
