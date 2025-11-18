import { Component, OnInit, Injector, ViewChild, HostListener, ChangeDetectorRef, AfterContentChecked, AfterViewInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportTemplateServiceProxy, CreateTemplate, CreateTemplateReportType,
    GetFilterTemplateOutput, GetColumnTemplateOutput, ReportOutput, GetIncomeReportInput, UpdateTemplateReportType,
    UpdateTemplate, ReportAccountingServiceProxy, CreateOrUpdateMemberGroupItemTamplate, ViewOption, CollumnOutput, CheckCalculationServiceProxy, CheckCalculationInput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { AppConsts } from '@shared/AppConsts';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-profit-loss',
    templateUrl: './profit-loss.component.html',
    styleUrls: ['./profit-loss.component.css'],
    animations: [appModuleAnimation()]
})
export class ProfitLossComponent extends AppComponentBase implements OnInit, AfterContentChecked, AfterViewInit {
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    editTitleHeader: boolean;
    model: ProfitAndLoss[] = [];
    createOrUpdateCache: CreateTemplate;
    cacheName = "Profit-and-loss-report";
    cols: Array<CollumnOutput> = [];
    reportFilter: IOptionFilter;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    isShowActiveStatus: boolean = false;
    disableToDate: boolean = true;
    disableAccount: boolean = true;
    displayLocationFilter = true;
    loading: boolean;
    filter: GetIncomeReportInput;
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.profitLoss.exportExcel);
    canExprotPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.profitLoss.exportPdf);
    totalFullWidth: number;
    tableWidth: number;
    companyName: string = this.appSession.tenant.name;
    isShow: boolean = false;
    expense: Array<any> = [];
    cogs: Array<any> = [];
    income: Array<any> = [];
    grossProfit: number;
    grossProfitPercentag: number;
    totalIncome: number;
    totalCOGS: number;
    netProfit: number;
    isAsOf: boolean;
    totalExpense: number;
    selectDefaultDateName: string;
    isCreateUpdate: boolean = false;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    templateId: number;
    isCreate: boolean;
    templateName: string;
    saveTemplateId: number;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    viewType: any;
    roundDigit: number;
    isFilterByAuto: boolean;
    showPercentageCol: boolean;
    display: boolean;
    isUpdateDate: boolean;
    sidebar: number;
    templateHeaderLocation: Object;
    viewOption: ViewOption;
    defaultLocationHeaderLenght = 160;
    constructor(injector: Injector,
        private _reportService: ReportAccountingServiceProxy,
        private _checkCalculationService: CheckCalculationServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
        private cdref: ChangeDetectorRef)
    {
        super(injector);
        this.titleService.setTitle(this.l("ProfitAndLoss") + this.corarlApp);
        this.selectDefaultDateName = this._route.snapshot.queryParams.date;
        if (this._route.snapshot.queryParams.date) {
            this.isUpdateDate = true;
        }
        
        this.defaultMaxHeight = 255;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.setMinHeightTable();
    }

    ngAfterViewInit(): void {
        this.filterSaction.selectDefaultDateName = this.selectDefaultDateName;

        this.filterSaction.model.locations = this._route.snapshot.queryParams.locations;
        this.filterSaction.model.viewOption = +this._route.snapshot.queryParams.viewOption;

        if (this.selectDefaultDateName) {
            this.filterSaction.model.fromDate = new Date(Number(this._route.snapshot.queryParams.fromDate));
            this.filterSaction.model.toDate = new Date(Number(this._route.snapshot.queryParams.toDate));            
            this.filterSaction.model.isReplaceValue = true;
        }
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.createOrUpdateCache = new CreateTemplate();
        this.filter = new GetIncomeReportInput();
        this.templateId = this._route.snapshot.queryParams.id;

        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }       
    }

    reportTemplateChange(id) {
        this.saveTemplateId = id;
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.setMinHeightTable();
    }
    

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.saveTemplateId = params.reportSaveTemplate ? Number(params.reportSaveTemplate) : null;
        this.selectDefaultDateName = params.monthSelected;
        this.reportFilter = params;
        this.templatePermission = params.templatePermission;
        this.filter.locations = params.locations;
        this.filter.viewOption = params.viewOption;
        this.viewOption = params.viewOption;
        this.cols = [];
        this.totalFullWidth = 0;
        
        if (params.reportTemplate && params.reportTemplate) {//add header table
            params.columnInfo.map((t, index) => {
                if (t.visible ) {
                    //let copy = Object.assign({}, t);
                    this.cols.push(t);
                    this.totalFullWidth += t.columnName == "Location" || t.columnName != "LocationPercentage" ? 0 : t.columnLength;
                }
            });
        }// sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
        this.showPercentageCol = params.columnInfo.findIndex(x => x.visible == true && x.columnName == "LocationPercentage") != -1 ? true : false;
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
        this.templateHeaderLocation = {};
        this._reportService.getIncomeReport(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.locations,
            this.viewOption)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                if (x[0].locationSummaryHeader && x[0].locationSummaryHeader.length > 0) {
                    
                    let indexCount = 2;
                    
                    x[0].locationSummaryHeader.map(z => {
                        // map new col locations
                        this.templateHeaderLocation[z.id] = z.id;
                        let index = this.cols.findIndex(i => {
                            return _.camelCase(z.id.toString()) == _.camelCase(i.columnName);
                        });
                        if (index == -1) {
                            let header = new CollumnOutput({
                                columnName: z.id.toString(),
                                columnTitle: z.locationName,
                                columnLength: this.defaultLocationHeaderLenght,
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
                    if (n.columnName != "Total" && n.columnName != "PercentTag" && n.columnName != "Account") {
                        let index = Object.keys(this.templateHeaderLocation).findIndex(a => a == n.columnName);
                        if (index >= 0) {
                            return n;
                        }
                    } else {
                        return n;
                    }
                });

                let totalColIndex = this.cols.findIndex(s => s.columnName == "Total");
                let percentagColIndex = this.cols.findIndex(s => s.columnName == "PercentTag");

                if (totalColIndex != -1) {
                    this.cols[totalColIndex].sortOrder = this.cols.length;
                }
                if (percentagColIndex != -1) {
                    this.cols[percentagColIndex].sortOrder = this.cols.length + 1;
                }

                // Reorder cols
                this.cols = _.sortBy(this.cols, t => t.sortOrder);
                this.calculateWidthTable();
                console.log(this.cols);
                this.roundDigit = x.length > 0 ? x[0].roundingDigit : null; 
                this.income = [];
                this.expense = [];
                this.cogs = [];
                this.grossProfit = 0;
                this.totalIncome = 0;
                this.totalCOGS = 0;
                this.grossProfitPercentag = 0;
                this.totalExpense = 0;
                x.map(x => {
                    if (x.accountType == 6) {
                        this.income.push.apply(this.income, [x]);
                        this.grossProfit += x.totalAmount;
                        this.totalIncome += x.totalAmount;
                    } else if (x.accountType == 7) {
                        this.cogs.push.apply(this.cogs, [x]);
                        this.grossProfit -= x.totalAmount;
                        this.totalCOGS += x.totalAmount;
                    } else {
                        this.expense.push.apply(this.expense, [x]);
                        this.totalExpense += x.totalAmount;
                    }
                });
                // map manual profit and loss 
                this.model = [{
                    classId: null,
                    fontBold: true,
                    totalLocationColumns: null,
                    name: this.l("ProfitAndLoss"),
                    totalAmount: null,
                    percentage: null
                }];

                //calculate total revenue
                let subTotalRevenue = {};
                this.income.map(t => {
                    if (t.accountLists.length > 0) {
                        for (let i in t.totalLocationSummaryByAccountType) {
                            if (subTotalRevenue[i]) {
                                subTotalRevenue[i].total += t.totalLocationSummaryByAccountType[i].total;
                            } else {
                                subTotalRevenue[i] = {
                                    total: t.totalLocationSummaryByAccountType[i].total
                                };
                            }

                        }
                    }
                });

                // map revenue
                this.income.map(t => {
                    if (t.accountLists.length > 0) {
                        this.model.push({
                            classId: "margin-left-30",
                            fontBold: true,
                            name: t.accountTypeName,
                            totalLocationColumns: null,
                            totalAmount: null,
                            percentage: null
                        });

                        t.accountLists.map(a => {
                            for (let i in a.totalLocationColumns) {
                                //a.totalLocationColumns[i].percentage = t.totalLocationSummaryByAccountType[i].total == 0 ? "0.00%" : (a.totalLocationColumns[i].total / t.totalLocationSummaryByAccountType[i].total * 100).toFixed(2).toString() + "%";
                                //t.totalLocationSummaryByAccountType[i].percentage = t.totalLocationSummaryByAccountType[i].total == 0 ? "0.00%" : "100.00%";
                                a.totalLocationColumns[i].percentage = !subTotalRevenue[i] || subTotalRevenue[i].total == 0 ? "0.00%" : (a.totalLocationColumns[i].total / subTotalRevenue[i].total * 100).toFixed(2).toString() + "%";
                                t.totalLocationSummaryByAccountType[i].percentage = !subTotalRevenue[i] || subTotalRevenue[i].total == 0 ? "0.00%" : (t.totalLocationSummaryByAccountType[i].total / subTotalRevenue[i].total * 100).toFixed(2).toString() + "%";
                            }
                            
                            this.model.push({
                                classId: "margin-left-60",
                                fontBold: false,
                                name: a.accountCode + " - " + a.accountName,
                                totalAmount: a.total,
                                percentage: a.percentage,
                                totalLocationColumns: a.totalLocationColumns,
                                id: a.id
                            });
                        });
                        this.model.push({
                            classId: "margin-left-30",
                            fontBold: true,
                            name: this.l("Total") + " " + t.accountTypeName,
                            totalAmount: t.totalAmount,
                            totalLocationColumns: t.totalLocationSummaryByAccountType,
                            percentage: null
                        });

                    }
                });

                // map COGS
                let subTotalCOGS = {};
                this.cogs.map(t => {
                    if (t.accountLists.length > 0) {
                        this.model.push({
                            classId: "margin-left-30",
                            fontBold: true,
                            name: t.accountTypeName,
                            totalAmount: null,
                            totalLocationColumns: null,
                            percentage: null
                        });
                        t.accountLists.map(a => {
                            for (let i in a.totalLocationColumns) {
                                a.totalLocationColumns[i].percentage = !subTotalRevenue[i] || subTotalRevenue[i].total == 0 ? "0.00%" : (a.totalLocationColumns[i].total / subTotalRevenue[i].total * 100).toFixed(2).toString() + "%";
                                t.totalLocationSummaryByAccountType[i].percentage = !subTotalRevenue[i] || subTotalRevenue[i].total == 0 ? "0.00%" : (t.totalLocationSummaryByAccountType[i].total / subTotalRevenue[i].total * 100).toFixed(2).toString() + "%";
                            }
                            this.model.push({
                                classId: "margin-left-60",
                                fontBold: false,
                                name: a.accountCode + " - " + a.accountName,
                                totalLocationColumns: a.totalLocationColumns,
                                totalAmount: a.total,
                                percentage: a.percentage,
                                id: a.id
                            });
                        });
                        this.model.push({
                            classId: "margin-left-30",
                            fontBold: true,
                            name: this.l("Total") + " " + t.accountTypeName,
                            totalAmount: t.totalAmount,
                            totalLocationColumns: t.totalLocationSummaryByAccountType,
                            percentage: null
                        });


                        for (let i in t.totalLocationSummaryByAccountType) {
                            
                            if (subTotalCOGS[i]) {
                                subTotalCOGS[i].total += t.totalLocationSummaryByAccountType[i].total;
                            } else {
                                subTotalCOGS[i] = {
                                    total: t.totalLocationSummaryByAccountType[i].total
                                };
                            }
                        }
                        //subTotalCOGS = t.totalLocationSummaryByAccountType;
                    }
                });
                // map gross profit
                let grossProfit = {};
                for (let i in subTotalRevenue) {
                    let total = subTotalRevenue[i].total - (subTotalCOGS[i] ? subTotalCOGS[i].total : 0);
                    grossProfit[i] = {
                        total: total,
                        percentage: subTotalRevenue[i].total == 0 ? "0.00%" : (total / subTotalRevenue[i].total * 100).toFixed(2).toString() + "%"
                    };
                }
                this.model.push({
                    classId: null,
                    fontBold: true,
                    totalLocationColumns: grossProfit,
                    name: this.l('GrossProfit'),
                    totalAmount: this.grossProfit,
                    percentage: null
                });


                // map expense
                let subTotalExpense = {};
                this.expense.map(t => {
                    if (t.accountLists.length > 0) {
                        this.model.push({
                            classId: "margin-left-30",
                            fontBold: true,
                            name: t.accountTypeName,
                            totalAmount: null,
                            totalLocationColumns: null,
                            percentage: null
                        });
                        t.accountLists.map(a => {
                            for (let i in a.totalLocationColumns) {
                                a.totalLocationColumns[i].percentage = !subTotalRevenue[i] || subTotalRevenue[i].total == 0 ? "0.00%" : (a.totalLocationColumns[i].total / subTotalRevenue[i].total * 100).toFixed(2).toString() + "%";
                                t.totalLocationSummaryByAccountType[i].percentage = !subTotalRevenue[i] || subTotalRevenue[i].total == 0 ? "0.00%" : (t.totalLocationSummaryByAccountType[i].total / subTotalRevenue[i].total * 100).toFixed(2).toString() + "%";
                            }
                            this.model.push({
                                classId: "margin-left-60",
                                fontBold: false,
                                name: a.accountCode + " - " + a.accountName,
                                totalAmount: a.total,
                                totalLocationColumns: a.totalLocationColumns,
                                percentage: a.percentage,
                                id: a.id
                            });
                        });
                        this.model.push({
                            classId: "margin-left-30",
                            fontBold: true,
                            name: this.l("Total") + " " + t.accountTypeName,
                            totalAmount: t.totalAmount,
                            totalLocationColumns: t.totalLocationSummaryByAccountType,
                            percentage: null
                        });


                        for (let i in t.totalLocationSummaryByAccountType) {
                            if (subTotalExpense[i]) {
                                subTotalExpense[i].total += t.totalLocationSummaryByAccountType[i].total;
                            } else {
                                subTotalExpense[i] = {
                                    total: t.totalLocationSummaryByAccountType[i].total
                                };
                            }
                        }
                        //subTotalExpense = t.totalLocationSummaryByAccountType;
                        
                    }
                });

                this.netProfit = this.grossProfit - this.totalExpense;
                let netProfitByLocation = {};
                for (let i in grossProfit) {

                    let total = grossProfit[i].total - (subTotalExpense[i] ? subTotalExpense[i].total : 0);
                    netProfitByLocation[i] = {
                        total: total,
                        percentage: !subTotalRevenue[i] || subTotalRevenue[i].total == 0 ? "0.00%" : (total / subTotalRevenue[i].total * 100).toFixed(2).toString() + "%"
                    };
                }
                // map net profit & loss 
                this.model.push({
                    classId: null,
                    fontBold: true,
                    totalLocationColumns: netProfitByLocation,
                    name: this.l('NetProfitAndLoss'),
                    totalAmount: this.netProfit,
                    percentage: null
                });
                this.display = false;
            });
    }

    displayIncomePercentag(amount: number): string{
        if (this.grossProfit == 0) return "0.00%";
        let result = (amount / this.grossProfit) * 100;
        return result.toFixed(2).toString() + "%";
    }
    
    displayPercentag(amount: number): string {
        if (this.totalIncome == 0) return "0.00%";
        let result = (amount / this.totalIncome) * 100;
        return result.toFixed(2).toString() + "%";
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
        //this.reportFilter.columnInfo.map(x => {
        //    let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
        //    if (colIndex != -1) {
        //        x.columnLength = this.cols[colIndex].columnLength;
        //        x.columnTitle = this.cols[colIndex].columnTitle;
        //        x.sortOrder = this.cols[colIndex].sortOrder;
        //    }
        //});
        this.filter.isHasSubHeader = this.showPercentageCol;//this.reportFilter.columnInfo
        this.filter.reportOutput.columnInfo = this.cols;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = moment(this.toUTCDate(new Date(this.filter.fromDate.toString())));
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelIncomeReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPdf() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        //this.reportFilter.columnInfo.map(x => {
        //    let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
        //    if (colIndex != -1) {
        //        x.columnLength = this.cols[colIndex].columnLength;
        //        x.columnTitle = this.cols[colIndex].columnTitle;
        //        x.sortOrder = this.cols[colIndex].sortOrder;
        //    }
        //});
        this.filter.isHasSubHeader = this.showPercentageCol;
        this.filter.reportOutput.columnInfo = this.cols;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = moment(this.toUTCDate(new Date(this.filter.fromDate.toString())));
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPdfIncomeReport(this.filter)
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
        inputUpdate.defaultTemplateReport = this.reportFilter.reportSaveTemplate;
        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._4;//set default 4 which mean for profit and loss 
        this.loading = true;
        let totalCols = this.mergeArrayNoneDuplicate(this.cols, this.reportFilter.columnInfo, "columnName", "columnName");
        
        inputUpdate.columns = totalCols.map(t => {
            
            return GetColumnTemplateOutput.fromJS({
                columnName: t.columnName,
                columnTitle: t.columnTitle,
                sortOrder: t.sortOrder,
                visible: t.visible,
                isDisplay: t.isDisplay,
                allowGroupby: t.allowGroupby,
                columnLength: t.columnLength,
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
        this.createOrUpdateCache.reportCategory = 4;
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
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
        this.createOrUpdateCache.reportType = CreateTemplateReportType._4;//set default 4 which mean for profit and loss 
        this.loading = true;
        this.createOrUpdateCache.defaultTemplateReport = this.reportFilter.reportSaveTemplate;

        let totalCols = this.mergeArrayNoneDuplicate(this.cols, this.reportFilter.columnInfo, "columnName", "columnName");

        this.createOrUpdateCache.columns = totalCols.map(t => {            
            return GetColumnTemplateOutput.fromJS({
                columnName: t.columnName,
                columnTitle: t.columnTitle,
                sortOrder: t.sortOrder,
                visible: t.visible,
                allowGroupby: t.allowGroupby,
                columnLength: t.columnLength,
                columnType: t.columnType,
                isDisplay: t.isDisplay,
                allowFunction: t.allowFunction, 
                columnId: t.id,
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
}

export class ProfitAndLoss {
    name: string;
    fontBold: boolean;
    classId: string;
    totalAmount: number;
    percentage: number;
    totalLocationColumns: any;
    id?: string;
}
export class InputFilter {
    fromDate: moment.Moment;
    toDate: moment.Moment;
    locations: Array<number>;
    inventoryAccounts: Array<string>;
    filter: string;
    sorting: string;
    maxResultCount: number = 50;
    skipCount: number;
}
