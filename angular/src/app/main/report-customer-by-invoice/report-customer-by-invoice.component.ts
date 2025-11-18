import {
    Component, OnInit, Injector, ViewChild, 
    AfterContentChecked, ChangeDetectorRef, AfterViewInit, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportTemplateServiceProxy, ReportOutput, GetFilterTemplateOutput, GetColumnTemplateOutput,
    CreateTemplate, CreateTemplateReportType, UpdateTemplate, UpdateTemplateReportType,
    ReportCustomerServiceProxy, 
    GetCustomerAgingReportInput, JournalType5, PagedResultWithTotalColuumnsDtoOfGetCustomerByInvoiceReportOutput, CreateOrUpdateMemberGroupItemTamplate, CurrencyFilter2
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { ChartAccountComboComponent, ChartAccountCombo } from './../shared/chart-account-combo.component';
import { Title } from '@angular/platform-browser';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { Router, ActivatedRoute } from '@angular/router';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';
import { LazyLoadEvent } from 'primeng/api';

@Component({
    selector: 'app-report-customer-by-invoice',
    templateUrl: './report-customer-by-invoice.component.html',
    styleUrls: ['./report-customer-by-invoice.component.css'],
    animations: [appModuleAnimation()]
})
export class ReportCustomerByInvoiceComponent extends AppComponentBase implements OnInit, AfterContentChecked, AfterViewInit {
    editTitleHeader: boolean;
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "customer-by-invoice-report";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.customerByInvoice.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.customerByInvoice.exportExcel);
    loading: boolean;
    filter: GetCustomerAgingReportInput;
    model: PagedResultWithTotalColuumnsDtoOfGetCustomerByInvoiceReportOutput;
    rowIndex: number;
    subIndex: number;
    isCreateUpdate: boolean = false;
    totalAmount: number = 0;
    totalPaid: number = 0;
    totalBalance: number = 0;
    defaultVirtualScroll = 36;
    totalLastPaymentAmount: number = 0;
    screenWidth: number;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string;
    isHasSumFooter: boolean;
    roundDigit: number;
    journalType: JournalType5[] = [];
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    templateId: number;
    isCreate: boolean;
    templateName: string;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    viewType: any;
    isUpdateDate: boolean;
    customerIdUrl: any;
    accountTypeUrl: any;
    journalTypeUrl: any;
    totalCount: number = 0;
    display: boolean;
    sidebar: number;
    currencyFilter: CurrencyFilter2;
    selectDefaultDateName: string;
    isHasMultipleHeader: boolean;
    isAsOf: boolean;
    constructor(injector: Injector,
        private _reportService: ReportCustomerServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CustomerByInvoiceReport") + this.corarlApp);
        this.customerIdUrl = this._route.snapshot.queryParams.customerId;
        this.accountTypeUrl = this._route.snapshot.queryParams.accountType;
        this.selectDefaultDateName = this._route.snapshot.queryParams.date;
        this.journalTypeUrl = this._route.snapshot.queryParams.journalType;
        if (this.customerIdUrl || this.accountTypeUrl || this.journalTypeUrl || this.selectDefaultDateName) {
            this.isUpdateDate = true;
        }
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngAfterViewInit(): void {
        this.filterSaction.model.journalType = this.journalTypeUrl != null ? this.journalTypeUrl : undefined;
        this.filterSaction.model.accountTypes = this.accountTypeUrl != null ? this.accountTypeUrl : undefined;
        this.filterSaction.model.customerList = this.customerIdUrl != null ? [this.customerIdUrl] : undefined;
        this.filterSaction.model.fromDate = this._route.snapshot.queryParams.fromDate;
        this.filterSaction.model.toDate = this._route.snapshot.queryParams.toDate;
        this.filterSaction.model.currency = this._route.snapshot.queryParams.currency ? Number(this._route.snapshot.queryParams.currency) : undefined;
        this.filterSaction.model.isReplaceValue = this._route.snapshot.queryParams.fromDate != undefined;
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        
        this.innerHeight = window.innerHeight - this.defaultMaxHeight - (this.currencyFilter == 2 ? 30 : 0);
        this.setMinHeightTable();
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
        this.filter = new GetCustomerAgingReportInput();

        this.filter.usePagination = true;
        this.model = new PagedResultWithTotalColuumnsDtoOfGetCustomerByInvoiceReportOutput();
        this.model.items = [];
        this.model.totalResult = {};
        this.model.totalResults = {};
        this.model.totalCount = 0;
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        } 
    }

    getList(): void {
        this.loading = true;
        this.filter.skipCount = 0;
        this._reportService.getCustomerByInvoiceReport(
            false,
            this.filter.columnNamesToSum,
            this.filter.users,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.accountTypes,
            this.filter.customers,
            this.filter.accounts,
            this.journalType,
            this.filter.usePagination,
            this.currencyFilter,
            this.filter.locations,
            this.filter.customerTypes,
            this.filter.groupBy,
            Number(this.filter.openingBalance),
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            
            this.groupBy();
            this.isHasMultipleHeader = false;
            if (x.items.length > 0) {
                if (x.items[0].totalColsByCurency.length > 1) {
                    this.isHasMultipleHeader = true;
                }
            }
            this.display = false;

            this.bindVirtulaScrollEvent(x.totalCount);
        });
    }

    onVirtulaScroll(e: any) {
        this.loadMore();
    }

    loadMore() {
        this.filter.skipCount = this.model.items.length;
        this.loading = true;
        this._reportService.getCustomerByInvoiceReport(
            true,
            this.filter.columnNamesToSum,
            this.filter.users,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.accountTypes,
            this.filter.customers,
            this.filter.accounts,
            this.journalType,
            this.filter.usePagination,
            this.currencyFilter,
            this.filter.locations,
            this.filter.customerTypes,
            this.filter.groupBy,
            Number(this.filter.openingBalance),
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            x.items.map(i => {
                this.model.items.push(i);
            });
            this.groupBy();
        })
    }
    
    filterSubmit(params: FilterOption) {
        this.filter.columnNamesToSum = [];
        this.filter.accounts = params.inventoryAccount;
        this.filter.customers = params.customerList;
        this.filter.filter = params.filter;
        this.filter.accountTypes = params.accountTypes;
        this.filter.users = params.users;
        this.filter.currencyFilter = params.currency;
        this.filter.customerTypes = params.customerTypes;
        this.journalType = params.journalType;
        this.filter.groupBy = params.groupBy;
        this.isAsOf = moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD");
        this.filter.locations = params.locations;
        this.filter.toDate = moment(params.toDate);
        this.filter.fromDate = moment(params.fromDate);
        this.reportFilter = params;
        this.hasGroupBy = params.groupBy;
        this.templatePermission = params.templatePermission;
        this.filter.openingBalance = params.openingBalance;

        this.cols = [];
        this.totalFullWidth = 0;
        this.tableWidth = 0;
        this.isHasSumFooter = false;
        this.currencyFilter = params.currency;
        if (params.reportTemplate) {//add header table
            params.columnInfo.map((t, index) => {
                if (t.visible) {
                    let copy = Object.assign({}, t);
                    
                    this.cols.push(copy);
                    this.totalFullWidth += copy.columnLength;
                    this.tableWidth += copy.columnLength;
                }
                if ((t.allowFunction && t.visible) ||
                    (t.columnName == 'TotalPaids' || t.columnName == 'TotalAmounts' || t.columnName == 'Balances' || t.columnName == 'LastPaymentAmounts')
                ) {
                    this.isHasSumFooter = true;
                    this.filter.columnNamesToSum.push(t.columnName);
                }
            });
        }// sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
        if (params.isClickSubmit) {
            this.getList();
        } else {
            this.groupBy();
        }
    }

    private calculateWidthTable() {
        this.totalFullWidth = 0;
        this.cols.map(x => this.totalFullWidth += x.columnLength);
    }

    private groupBy(): void {
        this.hasGroupBy = "";
        if (this.reportFilter.groupBy == "Customer") {
            this.hasGroupBy = "customerId";//id is unique
        }
        let totalItem = 0;
        let groupItem = _.chain(this.model.items)
            .groupBy(this.hasGroupBy)
            .map((v, i) => {
                if (this.reportFilter.groupBy == "Customer") {
                    i = v[0].customerName;
                }

                let balance = 0, totalAmount = 0, totalPaid = 0, lastPaymentAmount = 0;
                let balances = {}, totalAmounts = {}, totalPaids = {}, lastPaymentAmounts = {};
                // starting maping value of list group
                v.map(t => {
                    balance += t.balance;
                    totalPaid += t.totalPaid;
                    totalAmount += t.totalAmount;
                    lastPaymentAmount += t.lastPaymentAmounts;
                    // sum sub total of dynamic cols currency
                    t.totalColsByCurency.map(x => {

                        if (balances[x.currencyCode]) {
                            balances[x.currencyCode] += x.balances;
                        } else {
                            balances[x.currencyCode] = 0;
                            balances[x.currencyCode] += x.balances;
                        }

                        if (totalAmounts[x.currencyCode]) {
                            totalAmounts[x.currencyCode] += x.totalAmounts;
                        } else {
                            totalAmounts[x.currencyCode] = 0;
                            totalAmounts[x.currencyCode] += x.totalAmounts;
                        }

                        if (totalPaids[x.currencyCode]) {
                            totalPaids[x.currencyCode] += x.totalPaids;
                        } else {
                            totalPaids[x.currencyCode] = 0;
                            totalPaids[x.currencyCode] += x.totalPaids;
                        }

                        if (lastPaymentAmounts[x.currencyCode]) {
                            lastPaymentAmounts[x.currencyCode] += x.lastPaymentAmounts;
                        } else {
                            lastPaymentAmounts[x.currencyCode] = 0;
                            lastPaymentAmounts[x.currencyCode] += x.lastPaymentAmounts;
                        }
                    });
                });
                totalItem += v.length + (this.hasGroupBy ? 2 : 0);
                return {//total field to the same of key of col easy access in frontend
                    name: i,
                    values: _.map(v),
                    balance: balance,
                    totalPaid: totalPaid,
                    totalAmount: totalAmount,
                    lastPaymentAmount: lastPaymentAmount,
                    //sub totals of sub cols
                    Balances: balances,
                    TotalPaids: totalPaids,
                    TotalAmounts: totalAmounts,
                    LastPaymentAmounts: lastPaymentAmounts,
                }
            }).value();
        if (this.model.totalCount > this.model.items.length) {
            this.totalCount = totalItem + 1;// take to have event fire when scroll to the end
        } else {
            this.totalCount = this.model.items.length;
        }
        this.groupItem = groupItem;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight - (this.currencyFilter == 2 ? 30 : 0);
        this.setMinHeightTable();
    }

    //private groupBy(): void {
        //this.hasGroupBy = "";
        //this.totalAmount = 0;
        //this.totalPaid = 0;
        //this.totalBalance = 0;
        //this.totalLastPaymentAmount = 0;
        //this.groupItem = [];
        //let group = [];
        //if (this.currencyFilter == 2) {
        //    if (this.hasGroupBy != "" && this.hasGroupBy != null) {
        //        group = ["customerCode", 'currency["code"]'];
        //        let groupItem = this.nestGroup(this.model.items, group);
        //        _.map(groupItem, (value, key) => {
        //            _.map(value, (sValue, sKey) => {
        //                var header = { headerName: sValue[0].customerName };
        //                this.groupItem.push(header);
        //                var subHeader = { headerName: sKey };
        //                this.groupItem.push(subHeader);
        //                var subTotal = { balance: 0, totalPaid: 0, totalAmount: 0, lastPaymentAmount: 0, hasSubTotal: true };
        //                // sub item
        //                _.map(sValue, (item, itemKey) => {
        //                    this.groupItem.push(item);
        //                    subTotal.balance += item.balance;
        //                    subTotal.totalPaid += item.totalPaid;
        //                    subTotal.totalAmount += item.totalAmount;
        //                    subTotal.lastPaymentAmount += item.lastPaymentAmount;
        //                });
        //                this.groupItem.push(subTotal);
        //            });
        //        });
        //    } else {
        //        group = ['currency["code"]'];
        //        let groupItem = this.nestGroup(this.model.items, group);
        //        _.map(groupItem, (value, key) => {
        //            var header = { headerName: key };
        //            this.groupItem.push(header);
        //            var subTotal = { balance: 0, totalPaid: 0, totalAmount: 0, lastPaymentAmount: 0, hasSubTotal: true };
        //            _.map(value, (sValue, sKey) => {
        //                this.groupItem.push(sValue);
        //                subTotal.balance += sValue.balance;
        //                subTotal.totalPaid += sValue.totalPaid;
        //                subTotal.totalAmount += sValue.totalAmount;
        //                subTotal.lastPaymentAmount += sValue.lastPaymentAmount;
        //            });
        //            this.groupItem.push(subTotal);
        //        });

        //    }
        //} else {
        //    if (this.hasGroupBy != "" && this.hasGroupBy != null) {
        //        group = ['customerCode'];
        //        let groupItem = this.nestGroup(this.model.items, group);
        //        _.map(groupItem, (value, key) => {
        //            var header = { headerName: value[0].customerName };
        //            this.groupItem.push(header);
        //            var subTotal = { balance: 0, totalPaid: 0, totalAmount: 0, lastPaymentAmount: 0, hasSubTotal: true };
        //            _.map(value, (sValue, sKey) => {
        //                this.groupItem.push(sValue);
        //                subTotal.balance += sValue.balance;
        //                subTotal.totalPaid += sValue.totalPaid;
        //                subTotal.totalAmount += sValue.totalAmount;
        //                subTotal.lastPaymentAmount += sValue.lastPaymentAmount;
        //            });
        //            this.groupItem.push(subTotal);
        //        });
        //    } else {
        //        this.groupItem = this.model.items;
        //    }
        //}
        //console.log(this.groupItem);
        //if (this.reportFilter.groupBy == "Customer") {
        //    this.hasGroupBy = "customerId";
        //}
        //this.groupItem = _.chain(this.model.items)
        //    .groupBy(this.hasGroupBy)
        //    .map((v, i) => {
        //        if (this.reportFilter.groupBy == "Customer") {
        //            i = v[0].customerName;
        //        }
        //        let balance = 0;
        //        let totalPaid = 0;
        //        let totalAmount = 0;
        //        let lastPaymentAmount = 0;
        //        v.map(t => {
        //            balance += t.balance;
        //            totalPaid += t.totalPaid;
        //            totalAmount += t.totalAmount;
        //            lastPaymentAmount += t.lastPaymentAmount;
        //        });
        //        this.totalBalance += balance;
        //        this.totalAmount += totalAmount;
        //        this.totalPaid += totalPaid;
        //        this.totalLastPaymentAmount += lastPaymentAmount;
        //        return {//total field to the same of key of col easy access in frontend
        //            name: i,
        //            values: _.map(v),
        //            balance: balance,
        //            totalPaid: totalPaid,
        //            totalAmount: totalAmount,
        //            lastPaymentAmount: lastPaymentAmount
        //        }
        //    }).value();

    //    this.setMinHeightTable();
    //}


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
    
    public exportExcel() {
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
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this.filter.currencyFilter = this.reportFilter.currency;
        this._reportService.exportExcelCustomerByInvoiceReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPdf() {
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
        this.filter.currencyFilter = this.reportFilter.currency;
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPDFCustomerByInvoiceReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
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
        this.saveTemplateModal.show(
            this.reportFilter.reportTemplate.templateName,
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

            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.columnName == "Customer" || t.columnName == "CustomerName") {
                value = this.reportFilter.customerList ? this.reportFilter.customerList.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }

            else if (t.columnName == "Current") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.columnName == "CustomerType") {
                value = this.reportFilter.customerTypes ? this.reportFilter.customerTypes.toString() : "";
            }

            else if (t.columnName == "Account" || t.columnName == "InventoryAccount") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
            }
            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                sortOrder: t.sortOrder,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
            });
        });
        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._10;//set default 11 which mean for customer by invoice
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
                disableDefault: t.disableDefault,
                isDisplay: t.isDisplay,
                allowFilter: t.allowFilter,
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
        this.createOrUpdateCache.reportCategory = 2; // customer catogory
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }

            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.columnName == "Customer" || t.columnName == "CustomerName") {
                value = this.reportFilter.customerList ? this.reportFilter.customerList.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }

            else if (t.columnName == "Current") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.columnName == "CustomerType") {
                value = this.reportFilter.customerTypes ? this.reportFilter.customerTypes.toString() : "";
            }

            else if (t.columnName == "Account" || t.columnName == "InventoryAccount") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                sortOrder: t.sortOrder,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
            });
        });
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._10;//set default number 9 which mean for customer aging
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
                disableDefault: t.disableDefault,
                columnId: t.id,
                isDisplay: t.isDisplay,
                allowFilter: t.allowFilter,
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
    
}


