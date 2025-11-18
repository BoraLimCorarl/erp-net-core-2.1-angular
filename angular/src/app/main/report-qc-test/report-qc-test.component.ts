import { AfterContentChecked, ChangeDetectorRef, Component, HostListener, Injector, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppConsts } from '@shared/AppConsts';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CreateOrUpdateMemberGroupItemTamplate, CreateTemplate, CreateTemplateReportType, CurrencyFilter, GetBillReportInput, GetColumnTemplateOutput, GetFilterTemplateOutput, GetListReportBillInput, PagedResultWithTotalColuumnsDtoOfGetListReportBillOutput, ReportOutput, ReportTemplateServiceProxy, ReportVendorServiceProxy, UpdateTemplate, UpdateTemplateReportType, GetListReportQCTestInput, PagedResultDtoOfGetListQCTestReportOutput, GetQCTestReportInput } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';
import { ChartAccountCombo } from './../shared/chart-account-combo.component';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
@Component({
    selector: 'app-report-qc-test',
    templateUrl: './report-qc-test.component.html',
    styleUrls: ['./report-qc-test.component.css'],
    animations: [appModuleAnimation()]
})
export class ReportQCTestComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    editTitleHeader: boolean;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "qc-test-report";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canExportPDF: boolean = this.permission.isGranted(PermissionName.tenant.report.purchasing.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.purchasing.exportExcel);
    loading: boolean;
    filterGetList: GetListReportQCTestInput;
    filter: GetQCTestReportInput;
    model: PagedResultDtoOfGetListQCTestReportOutput;
    rowIndex: number;
    subIndex: number;
    total: number = 0;
    screenWidth: number;
    isCreateUpdate: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string;
    isHasSumFooter: boolean;
    roundDigit = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigit : 2;
    roundDigitUnitCost = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigitUnitCost : 2;
    isCreate: boolean;
    templateName: any;
    defaultVirtualScroll = 36;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    viewType: any;
    templateId: any;
    display: boolean;
    sidebar: number;
    totalCount: number;
    isAsOf: boolean;
    currencyFilter: CurrencyFilter;
    isHasMultipleHeader: boolean = false;
    constructor(injector: Injector,
        private _reportService: ReportVendorServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private cdref: ChangeDetectorRef,
        private _route: ActivatedRoute,
        private _router: Router,
    ) {
        super(injector);
        this.titleService.setTitle(this.l("PurchaseingReport") + this.corarlApp);
    }
    ngAfterContentChecked(): void {
        this.cdref.detectChanges();
    }


    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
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
        this.filter = new GetQCTestReportInput();
        this.templateId = this._route.snapshot.queryParams.id;
        this.model = new PagedResultDtoOfGetListQCTestReportOutput();
        this.model.items = [];
        this.model.totalCount = 0;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }

        this.roundDigit = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigit : 2;
        this.roundDigitUnitCost = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigitUnitCost : 2;
    }

    getList(): void {
        this.loading = true;        
        this.filter.skipCount = 0;
        this.filter.usePagination = true;
        this.filter.isLoadMore = false;

        this.filterGetList = GetListReportQCTestInput.fromJS(this.filter);
        this._reportService.getQCTestReport(this.filterGetList)
        .pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            //this.roundDigit = x.items.length > 0 ? x.items[0].roundingDigit : null;

            this.isHasMultipleHeader = false;
            //if (x.items.length > 0) {
            //    if (x.items[0].currencyColumnTotals.length > 1) {
            //        this.isHasMultipleHeader = true;
            //    }
            //}

            this.groupBy();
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
        this.filter.isLoadMore = true;
        this.filter.usePagination = true;

        this.filterGetList = GetListReportQCTestInput.fromJS(this.filter);
        this._reportService.getQCTestReport(this.filterGetList)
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
        this.filter.filter = params.filter;
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.templatePermission = params.templatePermission;
        this.filter.items = params.ItemList;
        this.filter.users = params.users;
        this.filter.locations = params.locations;
        this.filter.groupBy = params.groupBy;
        this.reportFilter = params;
        this.cols = [];
        this.filter.propertyDics = params.properties;
        this.filter.labs = params.vendorList;
        this.filter.labTypes = params.vendorTypes;
        this.filter.labTestStatus = params.labTestStatus;
        this.filter.passFail = params.passFail;
        this.filter.locations = params.locations;
        this.filter.items = params.ItemList;
        this.filter.testParameterIds = params.testParameters;
        this.filter.qcTestTemplateIds = params.qcTestTemplates;
        this.totalFullWidth = 0;
        this.tableWidth = 0;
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
        this.total = 0;
       
        let totalItem = 0;
        if (this.reportFilter.groupBy == "Location") {
            this.hasGroupBy = "locationId";
        }
        if (this.reportFilter.groupBy == "Account") {
            this.hasGroupBy = "accountId";
        }
        if (this.reportFilter.groupBy == "Date") {
            this.hasGroupBy = "date";
        }
        if (this.reportFilter.groupBy == "JournalNo") {
            this.hasGroupBy = "journalNo";
        }
        if (this.reportFilter.groupBy == "Item") {
            this.hasGroupBy = "itemId";
        }
        if (this.reportFilter.groupBy == "Vendor") {
            this.hasGroupBy = "vendorId";
        }
        this.groupItem = _.chain(this.model.items)
            .groupBy(this.hasGroupBy)
            .map((v, i) => {
                totalItem += v.length + (this.hasGroupBy ? 2 : 0);
                switch (this.reportFilter.groupBy) {

                    case "Location":
                        i = v[0].location;
                        break;
                    case "Item":
                        if (v[0].itemName != null) {
                            i = v[0].itemName;
                        } else
                        {
                            i = "";
                        }                       
                        break;
                    case "LabName":
                        i = v[0].labName;
                        break;
                    case "Date":
                        i = v[0].resultDate.toString();
                }
                let total = 0;
                let totals = {};
                let netWeight = 0;
                let qty = 0;

                //v.map(t => {
                //    total += t.total;
                //    netWeight += t.netWeight;
                //    qty += t.qty;
                //    t.currencyColumnTotals.map(x => {

                //        if (totals[x.currencyCode]) {
                //            totals[x.currencyCode] += x.total;
                //        } else {
                //            totals[x.currencyCode] = 0;
                //            totals[x.currencyCode] += x.total;
                //        }
                //    });
                //});
              
                this.total += total;
                return {//total field to the same of key of col easy access in frontend
                    name: i,
                    values: _.map(v),                   
                    total: this.isHasMultipleHeader ? totals : total,
                    netWeight: netWeight,
                    qty: qty,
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

    public saveTemplate() {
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

            else if (t.columnName == "Account" || t.columnName == "InventoryAccount") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }

            else if (t.columnName == "VendorType") {
                value = this.reportFilter.vendorTypes ? this.reportFilter.vendorTypes.toString() : "";
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "BillType") {
                value = this.reportFilter.billType ? this.reportFilter.billType.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.columnName == "LabName") {
                value = this.reportFilter.vendorList ? this.reportFilter.vendorList.toString() : "";
            }
            else if (t.columnName == "LabType") {
                value = this.reportFilter.vendorTypes ? this.reportFilter.vendorTypes.toString() : "";
            }
            else if (t.columnName == "QCTestTemplate") {
                value = this.reportFilter.qcTestTemplates ? this.reportFilter.qcTestTemplates.toString() : "";
            }
            else if (t.columnName == "LabTestStatus") {
                value = this.reportFilter.labTestStatus ? this.reportFilter.labTestStatus.toString() : "";
            }
            else if (t.columnName == "TestParameter") {
                value = this.reportFilter.testParameters ? this.reportFilter.testParameters.toString() : "";
            }
            else if (t.columnName == "PassFail") {
                value = this.reportFilter.passFail ? this.reportFilter.passFail.toString() : "";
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
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
                defaultValueId: t.defaultValueId,
                filterType: t.filterType,
            });
        });
        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._41;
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


    public saveNewTemplate() {
        this.createOrUpdateCache.templateName = this.templateName;
        this.createOrUpdateCache.templateType = this.viewType;
        this.createOrUpdateCache.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.createOrUpdateCache.reportCategory = 9;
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

            else if (t.columnName == "Account" || t.columnName == "InventoryAccount") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }

            else if (t.columnName == "VendorType") {
                value = this.reportFilter.vendorTypes ? this.reportFilter.vendorTypes.toString() : "";
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "BillType") {
                value = this.reportFilter.billType ? this.reportFilter.billType.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.columnName == "LabName") {
                value = this.reportFilter.vendorList ? this.reportFilter.vendorList.toString() : "";
            }
            else if (t.columnName == "LabType") {
                value = this.reportFilter.vendorTypes ? this.reportFilter.vendorTypes.toString() : "";
            }
            else if (t.columnName == "QCTestTemplate") {
                value = this.reportFilter.qcTestTemplates ? this.reportFilter.qcTestTemplates.toString() : "";
            }
            else if (t.columnName == "LabTestStatus") {
                value = this.reportFilter.labTestStatus ? this.reportFilter.labTestStatus.toString() : "";
            }
            else if (t.columnName == "TestParameter") {
                value = this.reportFilter.testParameters ? this.reportFilter.testParameters.toString() : "";
            }
            else if (t.columnName == "PassFail") {
                value = this.reportFilter.passFail ? this.reportFilter.passFail.toString() : "";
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
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
                defaultValueId: t.defaultValueId,
                filterType: t.filterType,
            });
        });
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._41;//set default 3 which mean for purchasing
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
                x.columnLength = this.cols[colIndex].columnLength;
                x.columnTitle = this.cols[colIndex].columnTitle;
                x.sortOrder = this.cols[colIndex].sortOrder;
            }
        });
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = moment(this.toLocalDate(this.filter.fromDate));
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelQCTestReport(this.filter)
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
        this._reportService.exportPDFQCTestReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }
}
