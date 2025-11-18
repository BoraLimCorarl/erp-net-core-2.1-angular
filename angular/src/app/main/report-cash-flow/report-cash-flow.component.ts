import {
    Component, OnInit, Injector, ViewChild,
    AfterContentChecked, ChangeDetectorRef, AfterViewInit, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportTemplateServiceProxy, ReportOutput, GetFilterTemplateOutput, GetColumnTemplateOutput, CreateTemplate,
    CreateTemplateReportType, UpdateTemplate, UpdateTemplateReportType, ReportAccountingServiceProxy,
    JournalType2, PagedResultWithTotalColuumnsDtoOfAccountTransactionOutput, CreateOrUpdateMemberGroupItemTamplate, IndirectCashFlowReportResultOutput, ExportCashFlowReportInput, CollumnOutput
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
import { fail } from 'assert';
import { CashFlowDetailModalComponent } from './cash-flow-detail-popup/cash-flow-detail-popup.component';

@Component({
    selector: 'app-report-cash-flow',
    templateUrl: './report-cash-flow.component.html',
    animations: [appModuleAnimation()],
    styles: [`
        .loading-text {
            display: block;
            background-color: #f1f1f1;
            min-height: 19px;
            animation: pulse 1s infinite ease-in-out;
            text-indent: -99999px;
            overflow: hidden;
        }
    `]
})
export class ReportCashFlowComponent extends AppComponentBase implements OnInit, AfterContentChecked, AfterViewInit {
    editTitleHeader: boolean;
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('cashFlowDetailModal') cashFlowDetailModal: CashFlowDetailModalComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "report-cash-flow";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.cashFlow.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.cashFlow.exportExcel);
    linkLedger: boolean = this.permission.isGranted(PermissionName.tenant.report.ledger.get);
    linkProfitLoss: boolean = this.permission.isGranted(PermissionName.tenant.report.profitLoss.get);
    loading: boolean;
    filter: ExportCashFlowReportInput;
    model: Array<CashFlowDtoCustom>;
    rowIndex: number;
    subIndex: number;
    totalCredit: number = 0;
    totalDebit: number = 0;
    totalBalance: number = 0;
    screenWidth: number;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string;
    isHasSumFooter: boolean;
    roundDigit: number;
    journalType: JournalType2[];
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    templateId: number;
    isCreate: boolean;
    templateName: string;
    defaultVirtualScroll = 59;
    viewType: any;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    accountIdParam: string;
    selectDefaultDateName: string;
    isFilterByAuto: boolean;
    isCreateUpdate: boolean = false;
    isUpdateDate: boolean;
    display: boolean;
    sidebar: number;
    totalCount: number = 0;
    isAsOf: boolean;
    templateHeaderLocation: any;

    relatedAccountTypes: number[];
    saveTemplateId: string;
    saveTemplateProfitLossId: number;

    constructor(injector: Injector,
        private _reportService: ReportAccountingServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CashFlowReport") + this.corarlApp);
        this.selectDefaultDateName = this._route.snapshot.queryParams.date;
        this.accountIdParam = this._route.snapshot.queryParams.accountId;
        if (this.accountIdParam || this.selectDefaultDateName) {
            this.isUpdateDate = true;
        }
    }
    
    ngAfterViewInit(): void {
        this.filterSaction.model.inventoryAccount = this.accountIdParam != null ? [this.accountIdParam] : [];
        this.filterSaction.model.locations = this._route.snapshot.queryParams.locations instanceof Array
                ? this._route.snapshot.queryParams.locations : this._route.snapshot.queryParams.locations ?
                [this._route.snapshot.queryParams.locations] : [];


        this.filterSaction.selectDefaultDateName = this.selectDefaultDateName;
        if (this.selectDefaultDateName) {
            this.filterSaction.model.fromDate = new Date(Number(this._route.snapshot.queryParams.fromDate));
            this.filterSaction.model.toDate = new Date(Number(this._route.snapshot.queryParams.toDate));
            this.filterSaction.model.isReplaceValue = true;
        }
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    reportTemplateChange(id) {
        this.saveTemplateId = id;
    }

    reportTemplate2Change(id) {
        this.saveTemplateProfitLossId = id;
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight + 35;
        this.createOrUpdateCache = new CreateTemplate();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.filter = new ExportCashFlowReportInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.model = [];
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        } 
    }

    private calculateWidthTable() {
        this.totalFullWidth = 0;
        this.cols.map(x => this.totalFullWidth += x.columnLength);
    }

    public isLocationHeader(colName: string): boolean {
        return this.templateHeaderLocation && this.templateHeaderLocation[colName] != undefined;
    }

    getList(): void {
        this.loading = true;
        this.filter.skipCount = 0;
        this._reportService.getListCashFlowReport(
            this.filter.columnNamesToSum,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.chartOfAccounts,
            this.filter.accountType,      
            this.filter.locations,
            Number(this.filter.viewOption),
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = [];
            this.templateHeaderLocation = {};

            this.relatedAccountTypes = x.cashBankAccountTypes;

            if (this.filter.viewOption != 1) {

                if (x.columnHeaders)  {
                    let indexCount = 2;

                    Object.keys(x.columnHeaders).map((key, index) => {

                        this.templateHeaderLocation[key] = key;

                        let find = this.cols.findIndex(i => {
                            return _.camelCase(key) == _.camelCase(i.columnName);
                        });

                        if (find == -1) {
                            let header = new CollumnOutput({
                                columnName: key.toString(),
                                columnTitle: x.columnHeaders[key],
                                columnLength: 150,
                                isDisplay: false,
                                visible: true,
                                sortOrder: indexCount++,
                                disableDefault: false,
                                allowFilter: false,
                                allowFunction: null,
                                allowGroupby: false,
                                defaultValue: "",
                                groupHeader: null,
                                id: null,
                                moreFunction: null,
                                columnType: 4,
                                allowShowHideFilter: false,
                                showHideFilter: false,
                                isRequired :false,
                            });
                            this.cols.splice(1, 0, header);//insert into cols header by second index   
                        } else {
                            this.cols[find].sortOrder = indexCount++;
                            this.cols[find].columnTitle = x.columnHeaders[key];
                        }
                    });
                    
                }

                // remove cols if from original save template with current return data doesn't map location each column name
                this.cols = _.remove(this.cols, n => {
                    if (n.columnName != "Total" && n.columnName != "Account") {
                        let index = Object.keys(this.templateHeaderLocation).findIndex(a => a == n.columnName);
                        if (index >= 0) {
                            return n;
                        }
                    } else {
                        return n;
                    }
                });

                let totalColIndex = this.cols.findIndex(s => s.columnName == "Total");
                if (totalColIndex != -1) {
                    this.cols[totalColIndex].sortOrder = this.cols.length;
                }
                // Reorder cols
                this.cols = _.sortBy(this.cols, t => t.sortOrder);
                this.calculateWidthTable();
            }

            this.model.push({
                accountId: "",
                accountName: this.l("CashFlowsFromOperatingActivities"),
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: 0,
                totalLocationColumns: {},
                showTotal: false,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

            this.model.push({
                accountId: "",
                accountName: x.profitLoss.account,
                isHeader: false,
                indent: 'indent',
                profitLoss: true,
                total: x.profitLoss.total,
                totalLocationColumns: x.profitLoss.locationColumnDic,
                showTotal: true,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

            if (x.depreciationAmotizations.length) {
                this.model.push({
                    accountId: "",
                    accountName: this.l("AdjustmentForDepreciationAndAmortization"),
                    isHeader: false,
                    indent: 'indent',
                    profitLoss: false,
                    total: 0,
                    totalLocationColumns: {},
                    showTotal: false,
                    cashDetails: undefined,
                    totalCashDetail: 0,
                });

                x.depreciationAmotizations.map(a => {
                    this.model.push({
                        accountId: a.accountId,
                        accountName: a.accountCode + " - " +a.accountName,
                        isHeader: false,
                        indent: 'indent-2',
                        profitLoss: false,
                        total: a.total,
                        totalLocationColumns: a.locationColumnDic,
                        showTotal: true,
                        cashDetails: undefined,
                        totalCashDetail: 0,
                    });
                });

                this.model.push({
                    accountId: "",
                    accountName: x.profitLossBeforeChangesInWorkingCapital.account,
                    isHeader: false,
                    indent: 'indent',
                    profitLoss: false,
                    total: x.profitLossBeforeChangesInWorkingCapital.total,
                    totalLocationColumns: x.profitLossBeforeChangesInWorkingCapital.locationColumnDic,
                    showTotal: true,
                    cashDetails: undefined,
                    totalCashDetail: 0,
                });
            }

            this.model.push({
                accountId: "",
                accountName: this.l("IncreaseDecreaseInCurrentAssetsAndLiabilities"),
                isHeader: false,
                indent: 'indent',
                profitLoss: false,
                total: 0,
                totalLocationColumns: {},
                showTotal: false,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

            x.currentAssetAndCurrentLiabilies.map(a => {
                this.model.push({
                    accountId: a.accountId,
                    accountName: a.accountCode + " - " + a.accountName,
                    isHeader: false,
                    indent: 'indent-2',
                    profitLoss: false,
                    total: a.total,
                    totalLocationColumns: a.locationColumnDic,
                    showTotal: true,
                    cashDetails: undefined,
                    totalCashDetail: 0,
                });
            });

            this.model.push({
                accountId: "",
                accountName: x.netCashFlowFromOperation.account,
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: x.netCashFlowFromOperation.total,
                totalLocationColumns: x.netCashFlowFromOperation.locationColumnDic,
                showTotal: true,
                cashDetails: undefined,
                totalCashDetail: 0,
            });


            this.model.push({
                accountId: "",
                accountName: this.l("CashFlowsFromInvestingActivities"),
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: 0,
                totalLocationColumns: {},
                showTotal: false,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

            x.cashFlowFromInvestments.map(a => {
                this.model.push({
                    accountId: a.accountId,
                    accountName: a.accountCode + " - " + a.accountName,
                    isHeader: false,
                    indent: 'indent',
                    profitLoss: false,
                    total: a.total,
                    totalLocationColumns: a.locationColumnDic,
                    showTotal: true,
                    cashDetails: undefined,
                    totalCashDetail: 0,
                });
            });

            this.model.push({
                accountId: "",
                accountName: x.netCashFlowFromInvestment.account,
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: x.netCashFlowFromInvestment.total,
                totalLocationColumns: x.netCashFlowFromInvestment.locationColumnDic,
                showTotal: true,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

            this.model.push({
                accountId: "",
                accountName: this.l("CashFlowsFromFinancingActivities"),
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: 0,
                totalLocationColumns: {},
                showTotal: false,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

            x.cashFlowFromFinancings.map(a => {
                this.model.push({
                    accountId: a.accountId,
                    accountName: a.accountCode + " - " + a.accountName,
                    isHeader: false,
                    indent: 'indent',
                    profitLoss: false,
                    total: a.total,
                    totalLocationColumns: a.locationColumnDic,
                    showTotal: true,
                    cashDetails: undefined,
                    totalCashDetail: 0,
                });
            });

            this.model.push({
                accountId: "",
                accountName: x.netCashFlowFromFinancing.account,
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: x.netCashFlowFromFinancing.total,
                totalLocationColumns: x.netCashFlowFromFinancing.locationColumnDic,
                showTotal: true,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

           
            this.model.push({
                accountId: "",
                accountName: x.netCashAndCashEquivalentForPeriod.account,
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: x.netCashAndCashEquivalentForPeriod.total,
                totalLocationColumns: x.netCashAndCashEquivalentForPeriod.locationColumnDic,
                showTotal: true,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

            this.model.push({
                accountId: "",
                accountName: x.cashAndCashEquivalentAtTheBeginningOfPeriod.account,
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: x.cashAndCashEquivalentAtTheBeginningOfPeriod.total,
                totalLocationColumns: x.cashAndCashEquivalentAtTheBeginningOfPeriod.locationColumnDic,
                showTotal: true,
                cashDetails: undefined,
                totalCashDetail: 0,
            });

            this.model.push({
                accountId: "",
                accountName: x.cashAndCashEquivalentAtTheEndOfPeriod.account,
                isHeader: true,
                indent: '',
                profitLoss: false,
                total: x.cashAndCashEquivalentAtTheEndOfPeriod.total,
                totalLocationColumns: x.cashAndCashEquivalentAtTheEndOfPeriod.locationColumnDic,
                showTotal: true,
                cashDetails: undefined,
                totalCashDetail: 0,
            });


            this.display = false;
            this.onResize(undefined);
        });
    }

   
    public loadDataOnScroll(event: LazyLoadEvent) {

        //if (this.model.totalCount != this.model.items.length && event.first != 0) {
        //    this.loadMore();
        //}
    }


    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight + 35;
        this.setMinHeightTable();
    }


    filterSubmit(params: FilterOption) {
        this.filter.chartOfAccounts = params.inventoryAccount;
        this.filter.accountType = params.accountTypes;
        this.filter.filter = params.filter;
        this.filter.toDate = moment(params.toDate);
        this.filter.fromDate = moment(params.fromDate);
        this.templatePermission = params.templatePermission;
        this.reportFilter = params;
        this.filter.locations = params.locations;
        this.filter.viewOption = params.viewOption;
        this.selectDefaultDateName = params.monthSelected;
        this.saveTemplateId = params.reportSaveTemplate;
        this.saveTemplateProfitLossId = params.reportSaveTemplate2 ? Number(params.reportSaveTemplate2) : null;

        this.cols = [];
        this.totalFullWidth = 0;
        this.filter.columnNamesToSum = [];
        this.tableWidth = 0;
        this.isHasSumFooter = false;
        this.isAsOf = moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD");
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
        this.setMinHeightTable();
        this.calculateWidthTable();
    }

    public exportExcel() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();

        this.filter.reportOutput.columnInfo = this.cols.map(x => new CollumnOutput({
            columnName: x.columnName,
            columnTitle: x.columnTitle,
            columnLength: x.columnLength,
            isDisplay: x.isDisplay,
            visible: x.visible,
            sortOrder: x.sortOrder,
            disableDefault: x.disableDefault,
            allowFilter: x.allowFilter,
            allowFunction: x.allowFunction,
            allowGroupby: x.allowGroupby,
            defaultValue: x.defaultValue,
            groupHeader: x.groupHeader,
            id: x.id,
            moreFunction: x.moreFunction,
            columnType: x.columnType,
            allowShowHideFilter: x.allowShowHideFilter,
            showHideFilter: x.showHideFilter,
            isRequired : false,
        }));
       
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelCashFlowReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPdf() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();    
        this.filter.reportOutput.columnInfo = this.cols.map(x => new CollumnOutput({
            columnName: x.columnName,
            columnTitle: x.columnTitle,
            columnLength: x.columnLength,
            isDisplay: x.isDisplay,
            visible: x.visible,
            sortOrder: x.sortOrder,
            disableDefault: x.disableDefault,
            allowFilter: x.allowFilter,
            allowFunction: x.allowFunction,
            allowGroupby: x.allowGroupby,
            defaultValue: x.defaultValue,
            groupHeader: x.groupHeader,
            id: x.id,
            moreFunction: x.moreFunction,
            columnType: x.columnType,
            allowShowHideFilter: x.allowShowHideFilter,
            showHideFilter: x.showHideFilter,
            isRequired : false,
        }));
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPDFCashFlowReport(this.filter)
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
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
            }
            else if (t.columnName == "ViewOption") {
                value = this.reportFilter.viewOption;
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
        inputUpdate.reportType = UpdateTemplateReportType._18;//set default 8 which mean for ledger
        inputUpdate.defaultTemplateReport = this.reportFilter.reportSaveTemplate;
        inputUpdate.defaultTemplateReport2 = this.reportFilter.reportSaveTemplate2;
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
        this.createOrUpdateCache.reportCategory = 4; // accounting report
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }          
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
            }
            else if (t.columnName == "ViewOption") {
                value = this.reportFilter.viewOption;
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
        this.createOrUpdateCache.defaultTemplateReport = this.reportFilter.reportSaveTemplate;
        this.createOrUpdateCache.defaultTemplateReport2 = this.reportFilter.reportSaveTemplate2;

        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._18;//set default number 8 which mean for ledger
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

    public showDetail(items: any, total: number) {
        this.cashFlowDetailModal.show(items, total);
    }

    getFromDate(dateNumber: string): moment.Moment{
        return moment(new Date(Number(dateNumber.substr(0, 4)), Number(dateNumber.substr(5, 2)) - 1, 1, 0, 0, 0, 0));
    }

    getToDate(dateNumber: string): moment.Moment {
        return moment(new Date(Number(dateNumber.substr(0, 4)), Number(dateNumber.substr(5, 2)) , 0, 23, 59, 59, 999));
    }

}


export class CashFlowDtoCustom {
    accountId: string;
    accountName: string;
    total: number;
    isHeader: boolean;
    showTotal: boolean;
    totalLocationColumns: any;
    cashDetails: any;
    totalCashDetail: number;
    indent: string;
    profitLoss: boolean;
}
