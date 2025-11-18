import {
    Component, OnInit, Injector, ViewChild, 
    AfterContentChecked, ChangeDetectorRef, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportTemplateServiceProxy, ReportOutput, GetFilterTemplateOutput, GetColumnTemplateOutput,
    CreateTemplate, CreateTemplateReportType, UpdateTemplate, UpdateTemplateReportType,
    JournalType7, ReportVendorServiceProxy, GetVendorAgingReportInput,
    PagedResultWithTotalColuumnsDtoOfGetListVendorAgingReportOutput, CreateOrUpdateMemberGroupItemTamplate,
    CurrencyFilter4,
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
    selector: 'app-report-vendor-aging',
    templateUrl: './report-vendor-aging.component.html',
    styleUrls: ['./report-vendor-aging.component.css'],
    animations: [appModuleAnimation()]
})
export class ReportVendorAgingComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    editTitleHeader: boolean;
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "customer-aging-report";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.vendorAging.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.vendorAging.exportExcel);
    loading: boolean;
    filter: GetVendorAgingReportInput;
    model: PagedResultWithTotalColuumnsDtoOfGetListVendorAgingReportOutput;
    rowIndex: number;
    subIndex: number;
    totalCurrent: number = 0;
    totalCol30: number = 0;
    totalCol60: number = 0;
    totalCOl90: number = 0;
    totalCOl90_Up: number = 0;
    total: number = 0;
    totalLastPaymentAmount: number = 0;
    defaultVirtualScroll = 36;
    screenWidth: number;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string;
    isHasSumFooter: boolean;
    roundDigit: number;
    journalType: JournalType7[] = [];
    currencyFilter: CurrencyFilter4;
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
    saveTemplateId: any;
    isCreateUpdate: boolean = false;
    selectDefaultDateName: string;
    isHasMultipleHeader: boolean;
    display: boolean;
    sidebar: number;
    objectKeys = Object.keys;
    totalCount: number;
    constructor(injector: Injector,
        private _reportService: ReportVendorServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("VendorAgingReport") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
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
        this.filter = new GetVendorAgingReportInput();
        this.model = new PagedResultWithTotalColuumnsDtoOfGetListVendorAgingReportOutput();
        this.model.items = [];
        this.model.totalCount = 0;
        this.model.totalResult = {};
        this.model.totalResults = undefined;
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }
    }

    getList(): void {
        this.loading = true;
        this.filter.skipCount = 0;
        this._reportService.getVendorAgingReport(
            false,
            this.filter.columnNamesToSum,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.accountTypes,
            this.filter.vendors,
            this.filter.accounts,
            this.filter.users,
            this.journalType,
            true,
            this.currencyFilter,
            this.filter.locations,
            this.filter.vendorTypes,
            this.filter.groupBy,
            Number(this.filter.openingBalance),
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.isHasMultipleHeader = false;
            if (x.items.length > 0) {
                if (x.items[0].columnTotalByCurrencies.length > 1) {
                    this.isHasMultipleHeader = true;
                }
            }
            this.groupBy();
            this.display = false;

            this.bindVirtulaScrollEvent(x.totalCount);
        });
    }

    onVirtulaScroll(e: any) {
        this.loadMore();
    }

    reportTemplateChange(id) {
        this.saveTemplateId = id;
    }

    loadMore() {
        this.filter.skipCount = this.model.items.length;
        this.loading = true;
        this._reportService.getVendorAgingReport(
            true,
            this.filter.columnNamesToSum,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.accountTypes,
            this.filter.vendors,
            this.filter.accounts,
            this.filter.users,
            this.journalType,
            true,
            this.currencyFilter,
            this.filter.locations,
            this.filter.vendorTypes,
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
        this.filter.vendors = params.vendorList;
        this.filter.filter = params.filter;
        this.currencyFilter = params.currency;
        this.filter.accountTypes = params.accountTypes;
        this.templatePermission = params.templatePermission;
        this.journalType = params.journalType;
        this.filter.locations = params.locations;
        this.filter.vendorTypes = params.vendorTypes;
        this.filter.groupBy = params.groupBy;
        this.filter.toDate = moment(params.toDate);
        this.reportFilter = params;
        //let copyCols = Object.assign([], this.cols);
        this.cols = [];
        this.totalFullWidth = 0;
        this.tableWidth = 0;
        this.isHasSumFooter = false;
        this.selectDefaultDateName = params.monthSelected;
        this.saveTemplateId = params.reportSaveTemplate ? Number(params.reportSaveTemplate) : null;
        this.filter.openingBalance = params.openingBalance;
        
        if (params.reportTemplate) {//add header table
            params.columnInfo.map((t, index) => {
                if (t.visible) {
                    let copy = Object.assign({}, t);
                    //let colIndex = copyCols.findIndex(s => s.columnName == t.columnName);
                    //if (colIndex != -1) {
                    //    copy.columnLength = copyCols[colIndex].columnLength;
                    //    copy.columnTitle = copyCols[colIndex].columnTitle;
                    //}
                    this.cols.push(copy);
                    this.totalFullWidth += copy.columnLength;
                    this.tableWidth += copy.columnLength;
                }
                if (t.allowFunction && t.visible) {
                    this.filter.columnNamesToSum.push(t.columnName);
                    this.isHasSumFooter = true;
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
        
        this.groupItem = this.model.items;
        if (this.model.totalCount > this.model.items.length) {
            this.totalCount = this.model.items.length + 1;
        } else {
            this.totalCount = this.model.items.length;
        }
        this.innerHeight = window.innerHeight - this.defaultMaxHeight - (this.currencyFilter == 2 ? 30 : 0);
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
        this._reportService.exportExcelVendorAgingReport(this.filter)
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
                x.columnTitle = this.cols[colIndex].columnTitle;
                x.sortOrder = this.cols[colIndex].sortOrder;
                x.columnLength = this.cols[colIndex].columnLength;
            }
        });
        this.filter.currencyFilter = this.reportFilter.currency;
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPDFVendorAgingReport(this.filter)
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
        inputUpdate.defaultTemplateReport = this.reportFilter.reportSaveTemplate;
        inputUpdate.permissionReadWrite = this.permissionReadWrite;
        inputUpdate.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        inputUpdate.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }

            else if (t.columnName == "Vendor") {
                value = this.reportFilter.vendorList ? this.reportFilter.vendorList.toString() : "";
            }

            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }

            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if(t.columnName =="OpeningBalance"){
                value = this.reportFilter.openingBalance ? this.reportFilter.openingBalance.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }

            else if (t.columnName == "Current") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }

            else if (t.columnName == "Account" || t.columnName == "InventoryAccount") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }

            else if (t.columnName == "VendorType") {
                value = this.reportFilter.vendorTypes ? this.reportFilter.vendorTypes.toString() : "";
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
        inputUpdate.reportType = UpdateTemplateReportType._11;//set default 11 which mean for vendor aging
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
        this.createOrUpdateCache.reportCategory = 1; //vendor catogory
        this.createOrUpdateCache.defaultTemplateReport = this.reportFilter.reportSaveTemplate;
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }

            else if (t.columnName == "Vendor") {
                value = this.reportFilter.vendorList ? this.reportFilter.vendorList.toString() : "";
            }

            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }

            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }

            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }

            else if (t.columnName == "Current") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if(t.columnName =="OpeningBalance"){
                value = this.reportFilter.openingBalance ? this.reportFilter.openingBalance.toString() : "";
            }
            else if (t.columnName == "Account" || t.columnName == "InventoryAccount") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }

            else if (t.columnName == "VendorType") {
                value = this.reportFilter.vendorTypes ? this.reportFilter.vendorTypes.toString() : "";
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
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._11;//set default number 11 which mean for vendor aging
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


