import { Component, OnInit, Injector, ViewChild, ChangeDetectorRef, AfterContentChecked, HostListener} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import {
    ReportServiceProxy, TrialBalanceReportResultOutput, CreateTemplate,
    GetFilterTemplateOutput, GetColumnTemplateOutput, ReportOutput,
    ReportTemplateServiceProxy, CreateTemplateReportType, UpdateTemplate,
    UpdateTemplateReportType, ReportAccountingServiceProxy, CreateOrUpdateMemberGroupItemTamplate,
    CollumnOutput, CheckCalculationServiceProxy, CheckCalculationInput, GetTrialBalanceReportInput, TrialBalanceAccountList
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { ChartAccountComboComponent, ChartAccountCombo } from './../shared/chart-account-combo.component';
import { Moment } from 'moment';
import { Title } from '@angular/platform-browser';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { ActivatedRoute, Router } from '@angular/router';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';

@Component({
    selector: 'app-trial-balance',
    templateUrl: './trial-balance.component.html',
    styleUrls: ['./trial-balance.component.css'],
    animations: [appModuleAnimation()]
})
export class TrialBalanceComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    editTitleHeader: boolean;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cols: Array<CollumnOutput> = [];
    cacheName = "trialbalance-report";
    reportFilter: IOptionFilter;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    isShowActiveStatus: boolean = false;
    disableToDate: boolean = true;
    disableAccount: boolean = true;
    displayLocationFilter = true;
    selectDefaultDateName: string = "asOf";
    loading: boolean;
    filter: GetTrialBalanceReportInput;
    model: TrialBalanceReportResultOutput;
    screenWidth: number;
    chartOfAccountObj: ChartAccountCombo;
    companyName: string = this.appSession.tenant.name;
    isShow: boolean = false;
    linkLedger: boolean = this.permission.isGranted(PermissionName.tenant.report.ledger.get);
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.trialBalance.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.trialBalance.exportExcel);
    totalFullWidth: number;
    
    groupItems: TrialBalanceAccountList[] = [];
    roundDigit: number;
    isCreate: boolean;
    templateId: number;
    templateName: string;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    viewType: any;
    saveTemplateId: number;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    isCreateUpdate: boolean = false;
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    saveTemplateProfitLossId: number;
    display: boolean;
    sidebar: number;
    viewOption: any;
    templateHeaderLocation: any;
    isAsOf: boolean;
    constructor(injector: Injector,
        private _reportService: ReportAccountingServiceProxy,
        private _checkCalculationService: CheckCalculationServiceProxy,
        private titleService: Title,
        private _route: ActivatedRoute,
        private _router: Router,
        private _reportTemplate: ReportTemplateServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("TrialBalance") + this.corarlApp);
        this.defaultMaxHeight = 255;
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {

        let headerHeight = !this.viewOption || this.viewOption == 1 ? 40 : 75;

        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight - headerHeight;
        this.setMinHeightTable();
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.createOrUpdateCache = new CreateTemplate();
        this.filter = new GetTrialBalanceReportInput();
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }
        this.onResize(null);

        this.model = new TrialBalanceReportResultOutput();
    }

    reportTemplateChange(id) {
        this.saveTemplateId = id;
    }

    reportTemplate2Change(id) {
        this.saveTemplateProfitLossId = id;
    }

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.selectDefaultDateName = params.monthSelected;
        this.filter.locationIds = params.locations;
        this.viewOption = params.viewOption;
        this.filter.accountIds = params.inventoryAccount;
        this.filter.accountTypeIds = params.accountTypes;

        this.saveTemplateProfitLossId = params.reportSaveTemplate2 ? Number(params.reportSaveTemplate2) : null;
        this.saveTemplateId = params.reportSaveTemplate ? Number(params.reportSaveTemplate) : null;
        this.reportFilter = params;
        this.templatePermission = params.templatePermission;
        this.cols = [];
        this.totalFullWidth = 0;
        this.isAsOf = moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD");

        if (params.reportTemplate) {//add header table
            params.columnInfo.map((t, index) => {
                if (t.visible) {
                    this.cols.push(t);
                    this.totalFullWidth += t.columnLength;                   
                }
            });
        }// sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
        if (params.isClickSubmit) {

            if (this.enableAutoCalculationFeature) {
                let checkInput = new CheckCalculationInput();
                checkInput.fromDate = this.filter.fromDate;
                checkInput.toDate = this.filter.toDate;

                this.loading = true;
                this._checkCalculationService.checkAndCalculate(checkInput)
                    .pipe(finalize(() => this.loading = false))
                    .subscribe(checkResult => {
                        if (checkResult) {
                            this.getReport();
                        }
                    });
            }
            else {
                this.getReport();
            }
        }
    }

    private calculateWidthTable() {
        this.totalFullWidth = 0;
        this.cols.map(x => this.totalFullWidth += x.columnLength);
    }

    public isLocationHeader(colName: string): boolean {
        let exist = this.templateHeaderLocation && (this.templateHeaderLocation[colName] != null || this.templateHeaderLocation[colName] != undefined) ? true : false;
        return exist;
    }

    public getReport() {
        this.isShow = true;
        this.loading = true;
        this._reportService.getTrialBalanceReport(
            this.filter.fromDate,
            this.filter.toDate,
            this.viewOption,
            this.filter.locationIds,
            this.filter.accountIds,
            this.filter.accountTypeIds)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.templateHeaderLocation = {};
                this.display = false;
                this.model = x;
                this.groupItems = x.accounts;

                if (x.locationSummaryHeader && x.locationSummaryHeader.length > 0) {
                    let indexCount = 2;
                    x.locationSummaryHeader.map(z => {
                        // map new col locations
                        this.templateHeaderLocation[z.id] = z.id;
                        let index = this.cols.findIndex(i => {
                            return _.camelCase(z.id.toString()) == _.camelCase(i.columnName);
                        });
                        if (index == -1) {
                            let header = new CollumnOutput({
                                columnName: z.id.toString(),
                                columnTitle: z.locationName,
                                columnLength: 260,
                                isDisplay: false,
                                visible: true,
                                sortOrder: indexCount++,
                                disableDefault: false,
                                allowFilter: false,
                                allowFunction: "Sum",
                                allowGroupby: false,
                                defaultValue: "",
                                groupHeader: null,
                                id: null,
                                moreFunction: null,
                                columnType: 3,
                                allowShowHideFilter : false,
                                showHideFilter : false,
                                isRequired : false,
                            });
                            this.cols.splice(1, 0, header);//insert into cols header by second index   
                        } else {
                            this.cols[index].sortOrder = indexCount++;
                            this.cols[index].columnTitle = z.locationName;
                        }
                    });
                }
                // remove cols if from original save template with current return data doesn't map location each column name
                this.cols = _.remove(this.cols, n => {
                    if (n.columnName != "Total"  && n.columnName != "Account") {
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

                this.onResize(null);
            });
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
        this.onResize(null);
    }
    
    public exportExcel() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        this.filter.viewOption = this.viewOption;
        this.filter.reportOutput.columnInfo = this.cols;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = moment(this.toUTCDate(new Date(this.filter.fromDate.toString())));
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelTrialBalanceReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPdf() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        this.filter.viewOption = this.viewOption;
        this.filter.reportOutput.columnInfo = this.cols;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = moment(this.toUTCDate(new Date(this.filter.fromDate.toString())));
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPdfTrialBalanceReport(this.filter)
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
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "ViewOption") {
                value = this.reportFilter.viewOption;
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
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
        inputUpdate.reportType = UpdateTemplateReportType._34;//set default 3 which mean for balance sheet
        this.loading = true;
        inputUpdate.defaultTemplateReport = this.reportFilter.reportSaveTemplate;
        inputUpdate.defaultTemplateReport2 = this.reportFilter.reportSaveTemplate2;
        let totalCols = this.mergeArrayNoneDuplicate(this.cols, this.reportFilter.columnInfo, "columnName", "columnName");
        inputUpdate.columns = totalCols.map(t => {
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
                isDisplay: t.isDisplay,
                columnLength: columnLength,
                columnType: t.columnType,
                allowFunction: t.allowFunction,
                columnId: t.id,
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
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "ViewOption") {
                value = this.reportFilter.viewOption;
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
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
        this.createOrUpdateCache.reportCategory = 4;
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._34;//set default 3 which mean for balance sheet
        this.loading = true;

        let totalCols = this.mergeArrayNoneDuplicate(this.cols, this.reportFilter.columnInfo, "columnName", "columnName");

        this.createOrUpdateCache.columns = totalCols.map(t => {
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
                isDisplay: t.isDisplay,
                columnId: t.id,
                allowFilter: t.allowFilter,
                disableDefault: t.disableDefault,
            });
        });
        this.createOrUpdateCache.defaultTemplateReport = this.reportFilter.reportSaveTemplate;

        this.createOrUpdateCache.defaultTemplateReport2 = this.reportFilter.reportSaveTemplate2;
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

