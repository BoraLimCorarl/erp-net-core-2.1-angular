import {
    Component, OnInit, Injector, ViewChild, 
    AfterContentChecked, ChangeDetectorRef, HostListener, AfterViewInit
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportServiceProxy, ReportTemplateServiceProxy,
    ReportOutput, GetFilterTemplateOutput, GetColumnTemplateOutput, CreateTemplate,
    CreateTemplateReportType, UpdateTemplate, UpdateTemplateReportType,
    JournalTypes10, CreateOrUpdateMemberGroupItemTamplate,
    GetProductionOrderReportInput,
    ProductionPlanCalculationInput, ProductionOrderReportInput,   
    PagedResultProductionSummaryDtoOfProductionOrderReportOutput,
    StandardGroupSummary
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { ChartAccountCombo } from './../shared/chart-account-combo.component';
import { Title } from '@angular/platform-browser';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { Router, ActivatedRoute } from '@angular/router';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';
import { unchangedTextChangeRange } from '../../../../node_modules/typescript';

@Component({
    selector: 'app-report-production-order',
    templateUrl: './report-production-order.component.html',
    styleUrls: ['./report-production-order.component.css'],
    animations: [appModuleAnimation()]
})
export class ReportProductionOrderComponent extends AppComponentBase implements OnInit, AfterContentChecked, AfterViewInit  {
    editTitleHeader: boolean;
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "production-report";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.productionOrder.exportExcel);
    canExportPDF: boolean = this.permission.isGranted(PermissionName.tenant.report.productionOrder.exportPdf);
    canCalculate: boolean = this.permission.isGranted(PermissionName.tenant.report.productionOrder.calculate);
    loading: boolean;
    isUpdateDate: boolean;
    filter: GetProductionOrderReportInput;
    model: PagedResultProductionSummaryDtoOfProductionOrderReportOutput;
    rowIndex: number;
    subIndex: number;
    totalQty: number = 0;
    totalNetWeight: number = 0;
    screenWidth: number;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string = "default";
    isHasSumFooter: boolean;

    defaultVirtualScroll = 36;
    isCreateUpdate: boolean = false;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    templateId: number;
    isCreate: boolean;
    templateName: string;
    viewType: any;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    show: boolean;
    journalTypes: JournalTypes10[] = [];
    isAsOf: boolean;
    display: boolean;
    selectDefaultDateName: string;
    totalCount: number = 0;
    sidebar: number;

    constructor(injector: Injector,
        private _reportService: ReportServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("ProductionReport") + this.corarlApp);
        this.selectDefaultDateName = this._route.snapshot.queryParams.date;
        if (this.selectDefaultDateName) {
            this.isUpdateDate = true;
        }
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.setMinHeightTable();
    }
    
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }


    ngAfterViewInit(): void {
        this.filterSaction.model.ItemList = this._route.snapshot.queryParams.itemId ? [this._route.snapshot.queryParams.itemId] : [];;
        this.filterSaction.model.lots = this._route.snapshot.queryParams.lotId ? [this._route.snapshot.queryParams.lotId] : [];        
        this.filterSaction.model.locations = this._route.snapshot.queryParams.locationId ? [this._route.snapshot.queryParams.locationId] : [];
        this.filterSaction.selectDefaultDateName = this.selectDefaultDateName;
        if (this.selectDefaultDateName) {

            this.filterSaction.model.fromDate = new Date(Number(this._route.snapshot.queryParams.fromDate));
            this.filterSaction.model.toDate = new Date(Number(this._route.snapshot.queryParams.toDate));
            this.filterSaction.model.groupBy = "Item";
            this.filterSaction.model.isReplaceValue = true;
        }
    }
    
    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.createOrUpdateCache = new CreateTemplate();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.filter = new GetProductionOrderReportInput();
        this.filter.usePagination = true;
        this.model = new PagedResultProductionSummaryDtoOfProductionOrderReportOutput();
        this.model.items = [];
        this.model.totalCount = 0;
        this.model.totalResult = {};
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }
    }

    getList(): void {
        this.loading = true;
        this.filter.skipCount = 0;
        let input = new ProductionOrderReportInput({
            filter: this.filter.filter,
            fromDate: this.filter.fromDate,
            toDate: this.filter.toDate,
            locations: this.filter.locations,
            groupBy: this.filter.groupBy,
            isLoadMore: false,
            maxResultCount: this.filter.maxResultCount,
            skipCount: this.filter.skipCount,
            sorting: this.filter.sorting,      
            usePagination: this.filter.usePagination,
            columnNamesToSum: this.filter.columnNamesToSum,
            users: this.filter.users,
            productionLines: this.filter.productionLines,
            productionPlans: this.filter.productionPlans,
            noProductionPlan: this.filter.noProductionPlan,
            calculationStates: this.filter.calculationStates ? this.filter.calculationStates.map(m => +m) : undefined,
            deliveryStatus: this.filter.deliveryStatus ? this.filter.deliveryStatus.map(m => +m) : undefined,
            productionPlanStatus: this.filter.productionPlanStatus ? this.filter.productionPlanStatus.map(m => +m) : undefined,
            productionProcess: this.filter.productionProcess,
            productionProcessTypes: this.filter.productionProcessTypes ? this.filter.productionProcessTypes.map(m => +m) : undefined,
            status: this.filter.status ? this.filter.status.map(m => +m) : undefined
        });


        this._reportService.getProductionOrderReport(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.groupBy();
                this.display = false;
                this.loading = false;

                this.bindVirtulaScrollEvent(x.totalCount);
            });
    }

    onVirtulaScroll(event: any) {
        this.loadMore();
    }

    loadMore() {
        let input = new ProductionOrderReportInput({
            filter: this.filter.filter,
            fromDate: this.filter.fromDate,
            toDate: this.filter.toDate,
            locations: this.filter.locations,
            groupBy: this.filter.groupBy,
            isLoadMore: false,
            maxResultCount: this.filter.maxResultCount,
            skipCount: this.filter.skipCount,
            sorting: this.filter.sorting,
            usePagination: this.filter.usePagination,
            columnNamesToSum: this.filter.columnNamesToSum,
            users: this.filter.users,
            productionLines: this.filter.productionLines,
            productionPlans: this.filter.productionPlans,
            noProductionPlan: this.filter.noProductionPlan,
            calculationStates: this.filter.calculationStates ? this.filter.calculationStates.map(m => +m) : undefined,
            deliveryStatus: this.filter.deliveryStatus ? this.filter.deliveryStatus.map(m => +m) : undefined,
            productionPlanStatus: this.filter.productionPlanStatus ? this.filter.productionPlanStatus.map(m => +m) : undefined,
            productionProcess: this.filter.productionProcess,
            productionProcessTypes: this.filter.productionProcessTypes ? this.filter.productionProcessTypes.map(m => +m) : undefined,
            status: this.filter.status ? this.filter.status.map(m => +m) : undefined
        });
        input.skipCount = this.model.items.length;

        this.loading = true;
        this._reportService.getProductionOrderReport(input)
            .pipe(finalize(() => this.loading = false)).subscribe(x => {
            x.items.map(i => {
                this.model.items.push(i);
            });
                this.groupBy();                
        })
    }

    //public loadDataOnScroll(event: LazyLoadEvent) {
    //    if (this.totalCount != this.model.items.length && event.first != 0) {
    //        this.loadMore();
    //    }
    //}

    filterSubmit(params: FilterOption) {
        this.show = true;
        this.filter.fromDate = moment(params.fromDate);
        this.filter.users = params.users;
        this.templatePermission = params.templatePermission;
        this.filter.filter = params.filter;
        this.filter.groupBy = params.groupBy;
        this.filter.locations = params.locations;
        this.filter.toDate = moment(params.toDate);
        this.filter.columnNamesToSum = [];
        this.filter.productionLines = params.productionLines;
        this.filter.productionPlans= params.productionPlans;
        this.filter.noProductionPlan= params.noProductionPlan;
        this.filter.calculationStates= params.calculationStates ? params.calculationStates.map(m => +m) : undefined;
        this.filter.deliveryStatus = params.deliveryStatuses ? params.deliveryStatuses.map(m => +m) : undefined;
        this.filter.productionPlanStatus= params.productionPlanStatus ? params.productionPlanStatus.map(m => +m) : undefined;
        this.filter.productionProcess= params.productionProcess;
        this.filter.productionProcessTypes= params.productionProcessTypes ? params.productionProcessTypes.map(m => +m) : undefined;
        this.filter.status= params.journalStatus ? params.journalStatus.map(m => +m) : undefined;
        
        this.isAsOf = (moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD"));
        
        this.reportFilter = params;
        this.cols = [];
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
                    this.filter.columnNamesToSum.push(t.columnName);
                    this.isHasSumFooter = true;
                }
            });
        }
        // sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
       
        if (params.isClickSubmit) {
           
            this.getList();
        }
        else {
            this.setMinHeightTable();
        }
    }

    private calculateWidthTable() {
        this.totalFullWidth = 0;
        this.cols.map(x => this.totalFullWidth += x.columnLength);
    }

    private groupBy(): void {
        this.hasGroupBy = "";
        this.totalQty = 0;
        this.totalNetWeight = 0;
        if (this.reportFilter.groupBy == "Location") {
            this.hasGroupBy = "fromLocation";
        }       
        let totalItem = 0;

        this.groupItem = [];

        let groupItems = _.chain(this.model.items)
            .groupBy(this.hasGroupBy)
            .map((v, i) => {
                if (this.reportFilter.groupBy == "Location") {
                    i = v[0].fromLocation;
                }               
                totalItem += v.length + (this.hasGroupBy ? 2 : 0);

                let totalIssueQty = 0;
                let totalReceiptQty = 0;
                let totalIssueNetWeight = 0;
                let totalReceiptNetWeight = 0;
                let standardGroups: StandardGroupSummary[] = [];
                let issueStandardGroups: StandardGroupSummary[] = [];
               
                v.map(t => {
                    totalIssueQty += t.totalIssueQty;
                    totalReceiptQty += t.totalReceiptQty;
                    totalIssueNetWeight += t.totalIssueNetWeight;
                    totalReceiptNetWeight += t.totalReceiptNetWeight;

                    if (this.hasGroupBy != "" && t.standardGroups && t.standardGroups.length) {
                        t.standardGroups.map(g => {
                            let find = standardGroups.find(f => f.groupName == g.groupName);
                            if (find) {
                                find.totalQty += g.totalQty;
                                find.totalNetWeight += g.totalNetWeight;
                            }
                            else {
                                let group = new StandardGroupSummary();
                                group.init(g);
                                standardGroups.push(group);
                            }
                        });
                    }

                    if (this.hasGroupBy != "" && t.issueStandardGroups && t.issueStandardGroups.length) {
                        t.issueStandardGroups.map(g => {
                            let find = issueStandardGroups.find(f => f.groupName == g.groupName);
                            if (find) {
                                find.totalQty += g.totalQty;
                                find.totalNetWeight += g.totalNetWeight;
                            }
                            else {
                                let group = new StandardGroupSummary();
                                group.init(g);
                                issueStandardGroups.push(group);
                            }
                        });
                    }
                });

                //calculate Yeid
                standardGroups.map(s => {
                    s.qtyPercentage = totalIssueQty == 0 ? 0 : this.trimRoundValue(s.totalQty / totalIssueQty * 100);
                    s.netWeightPercentage = totalIssueNetWeight == 0 ? 0 : this.trimRoundValue(s.totalNetWeight / totalIssueNetWeight * 100);
                });

                issueStandardGroups.map(s => {
                    s.qtyPercentage = totalIssueQty == 0 ? 0 : this.trimRoundValue(s.totalQty / totalIssueQty * 100);
                    s.netWeightPercentage = totalIssueNetWeight == 0 ? 0 : this.trimRoundValue(s.totalNetWeight / totalIssueNetWeight * 100);
                });

                return {//total field to the same of key of col easy access in frontend
                    name: i,
                    values: _.map(v),
                    totalIssueQty: totalIssueQty,
                    totalReceiptQty: totalReceiptQty,
                    totalIssueNetWeight: totalIssueNetWeight,
                    totalReceiptNetWeight: totalReceiptNetWeight,
                    standardGroups: standardGroups.sort((a, b) => { return a.groupName < b.groupName ? -1 : a.groupName > b.groupName ? 1 : 0; }),
                    issueStandardGroups: issueStandardGroups.sort((a, b) => { return a.groupName < b.groupName ? -1 : a.groupName > b.groupName ? 1 : 0; })
                }
            }).value();

        this.groupItem = groupItems;
        

        if (this.model.totalCount > this.model.items.length) {
            this.totalCount = totalItem + 1;// take to have event fire when scroll to the end
        } else {
            this.totalCount = this.model.items.length;
        }

        this.setMinHeightTable();
        
    }

    //getNetWeight(): number {
    //    let result = 0;
    //    this.groupItem.map(x => {
    //        return result += x.netWeight;
    //    });
    //    return result;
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

    calculate() {
        this.primengTableHelper.showLoadingIndicator();
        let input = new ProductionPlanCalculationInput();
        input.fromDate = moment(this.filterSaction.model.fromDate);
        input.toDate = moment(this.filterSaction.model.toDate);

        this._reportService.productionOrderCalculation(input)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(t => {
                this.getList();
            });
    }

    public exportExcel() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.columnLength = this.cols[colIndex].columnLength;
                x.columnTitle = this.cols[colIndex].columnTitle;

                x.sortOrder = this.cols[colIndex].sortOrder;
            }
        });
        this.filter.groupBy = this.reportFilter.groupBy;
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelProductionOrderReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPdf() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.columnLength = this.cols[colIndex].columnLength;
                x.columnTitle = this.cols[colIndex].columnTitle;
                x.sortOrder = this.cols[colIndex].sortOrder;
            }
        });
        this.filter.groupBy = this.reportFilter.groupBy;
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPdfProductionOrderReport(this.filter)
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
            else if (t.columnName == "JournalTypeName") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "InventoryAccount") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "LocationName" || t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "Lot") {
                value = this.reportFilter.lots ? this.reportFilter.lots.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : undefined;
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "ShowGroupHeaderIfNoRecords") {
                value = this.reportFilter.showGroupHeaderIfNoRecords;
            }
            else if (t.columnName == "ProductionLine") {
                value = this.reportFilter.productionLines ? this.reportFilter.productionLines.toString() : "";
            }
            else if (t.columnName == "ProductionPlanStatus") {
                value = this.reportFilter.productionPlanStatus ? this.reportFilter.productionPlanStatus.toString() : "";
            }
            else if (t.columnName == "ProductionProcess") {
                value = this.reportFilter.productionProcess ? this.reportFilter.productionProcess.toString() : "";
            }
            else if (t.columnName == "ProductionProcessType") {
                value = this.reportFilter.productionProcessTypes ? this.reportFilter.productionProcessTypes.toString() : "";
            }
            else if (t.columnName == "ProductionPlanNo") {
                value = this.reportFilter.productionPlans ? this.reportFilter.productionPlans.toString() : "";
            }
            else if (t.columnName == "Status") {
                value = this.reportFilter.journalStatus ? this.reportFilter.journalStatus.toString() : "";
            }
            else if (t.columnName == "ReceiveStatus") {
                value = this.reportFilter.deliveryStatuses ? this.reportFilter.deliveryStatuses.toString() : "";
            }
            if (t.filterType == 13) {//which mean for item properties
                value = t.filterValue ? t.filterValue.toString() : "";
            }
            
            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                sortOrder: t.sortOrder,
                filterType: t.filterType,
                defaultValueId: t.defaultValueId,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
            });
        });
        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._29;//set default 13 which mean for inventory transaction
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
        this.createOrUpdateCache.reportCategory = 7; // inventory catogory
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value, filterType, defaultValueid;

            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "JournalTypeName") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "InventoryAccount") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "LocationName" || t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "Lot") {
                value = this.reportFilter.lots ? this.reportFilter.lots.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : undefined;
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "ShowGroupHeaderIfNoRecords") {
                value = this.reportFilter.showGroupHeaderIfNoRecords;
            }
            else if (t.columnName == "ProductionLine") {
                value = this.reportFilter.productionLines ? this.reportFilter.productionLines.toString() : "";
            }
            else if (t.columnName == "ProductionPlanStatus") {
                value = this.reportFilter.productionPlanStatus ? this.reportFilter.productionPlanStatus.toString() : "";
            }
            else if (t.columnName == "ProductionProcess") {
                value = this.reportFilter.productionProcess ? this.reportFilter.productionProcess.toString() : "";
            }
            else if (t.columnName == "ProductionProcessType") {
                value = this.reportFilter.productionProcessTypes ? this.reportFilter.productionProcessTypes.toString() : "";
            }
            else if (t.columnName == "ProductionPlanNo") {
                value = this.reportFilter.productionPlans ? this.reportFilter.productionPlans.toString() : "";
            }
            else if (t.columnName == "Status") {
                value = this.reportFilter.journalStatus ? this.reportFilter.journalStatus.toString() : "";
            }
            else if (t.columnName == "ReceiveStatus") {
                value = this.reportFilter.deliveryStatuses ? this.reportFilter.deliveryStatuses.toString() : "";
            }
            if (t.filterType == 13) {//which mean for item properties
                value = t.filterValue ? t.filterValue.toString() : "";

            }
            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                sortOrder: t.sortOrder,
                filterType: t.filterType,
                defaultValueId: t.defaultValueId,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
            });
        });
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._29;//set default 13 which mean for inventory transaction report 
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
