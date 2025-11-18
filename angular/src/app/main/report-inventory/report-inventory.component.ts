import {
    Component, OnInit, Injector, ViewChild, 
    AfterContentChecked, ChangeDetectorRef, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportServiceProxy, ReportTemplateServiceProxy, CheckCalculationServiceProxy, CheckCalculationInput,
    ReportOutput, GetInventoryReportInput, GetFilterTemplateOutput, GetColumnTemplateOutput,
    CreateTemplate, CreateTemplateReportType, UpdateTemplate, UpdateTemplateReportType, RecalculateCostInput,
    PagedResultWithTotalColuumnsDtoOfGetListInventoryReportOutputNew, CreateOrUpdateMemberGroupItemTamplate, GetInventoryInput, StockBalance2, InventoryTransactionItemSyncInput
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
import { SaveTemplateOutputDto } from '@app/main/dto/saveTemplateOutputDto';
import { LazyLoadEvent } from 'primeng/api';
@Component({
  selector: 'app-report-inventory',
  templateUrl: './report-inventory.component.html',
  styleUrls: ['./report-inventory.component.css'],
  animations: [appModuleAnimation()]
})
export class ReportInventoryComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    editTitleHeader: boolean;
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "inventory-report";
    groupItem: Array<any> = [];
    defaultVirtualScroll = 36;
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.inventory.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.inventory.exportExcel);
    loading: boolean;
    isAsOf: boolean;
    filter: GetInventoryReportInput;
    model: PagedResultWithTotalColuumnsDtoOfGetListInventoryReportOutputNew;
    rowIndex: number;
    subIndex: number;
    totalQtyOnHand: number = 0;
    totalAverageCost: number = 0;
    totalCost: number = 0;
    totalNetWeight: number = 0;
    totalSalePrice: number = 0;
    screenWidth: number;
    saveTemplateId: string;
    saveTemplatDetailId: string;
    toDate: Date;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string;
    isHasSumFooter: boolean;
    roundDigit: number;
    isCreate: boolean;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    canRecalculateAvg: boolean = this.permission.isGranted(PermissionName.tenant.report.inventory.recalculateAvg);

    linkDetail: boolean = this.permission.isGranted(PermissionName.tenant.report.inventoryDetail.get);
    linkBalance: boolean = this.permission.isGranted(PermissionName.tenant.report.stockbalance.get);
   
    display: boolean;
    templateId: number;
    isCreateUpdate: boolean = false;
    templateName: string;
    permissionReadWrite: number;
    templatePermission: boolean;
    viewType: any;
    selectDefaultDateName: string;
    canViewAll: boolean = this.permission.isGranted(PermissionName.tenant.report.viewAllTemplate);
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];sidebar: number;
    totalCount: number = 0;
    saveTemplatDetail3Id: string;

    constructor(injector: Injector,
        private _reportService: ReportServiceProxy,
        private _checkCalculationService: CheckCalculationServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("InventoryValuationSummaryReport") + this.corarlApp);
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.createOrUpdateCache = new CreateTemplate();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.filter = new GetInventoryReportInput();
        this.filter.maxResultCount = this.maxResultCount;       
        this.model = new PagedResultWithTotalColuumnsDtoOfGetListInventoryReportOutputNew();
        this.model.items = [];
        this.model.totalCount = 0;
        this.model.totalResult = {};
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }
    }


    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.setMinHeightTable();
    }
    
    reportTemplateChange(id) {
        this.saveTemplateId = id;
       
    }
    reportTemplate2Change(id) {
        this.saveTemplatDetailId = id;
    }
    reportTemplate3Change(id) {
        this.saveTemplatDetail3Id = id;
    }

    getList(): void {
        this.loading = true;
        this.filter.skipCount = 0;
        this.filter.usePagination = true;
        let input = GetInventoryInput.fromJS(this.filter);
        this._reportService.getInventoryReport(input).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.roundDigit = x.items.length > 0 ? x.items[0].roundingDigit : null;
            this.groupBy();
            this.display = false;

            this.bindVirtulaScrollEvent(x.totalCount);
        });
    }

    onVirtulaScroll(event: any) {
        this.loadMore();
    }

    //public loadDataOnScroll(event: LazyLoadEvent) {
    //    if (this.totalCount != this.model.items.length && event.first != 0) {
    //        this.loadMore();
    //    }
    //}

    loadMore() {
        this.filter.skipCount = this.model.items.length;
        this.loading = true;
        let input = GetInventoryInput.fromJS(this.filter);
        this._reportService.getInventoryReport(input).pipe(finalize(() => this.loading = false)).subscribe(x => {
            x.items.map(i => {
                this.model.items.push(i);
            });
            this.groupBy();
        })
    }
    
    filterSubmit(params: FilterOption) {
       
        this.isAsOf = (moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD"));

        this.filter.inventoryAccount = params.inventoryAccount;
        this.filter.accountTypes = params.accountTypes;
        this.filter.location = params.locations;
        //this.permissionReadWrite = params.permissionReadWrite;
        this.filter.filter = params.filter;
        this.filter.lots = params.lots;
        this.filter.items = params.ItemList;
        let stockBalance = [];
        if (params.stockBalance != null && params.stockBalance.length > 0) {
            params.stockBalance.forEach(x => {
                if (x == "Positive") {
                    stockBalance.push(StockBalance2._1);
                } else if (x == "Negative") {
                    stockBalance.push(StockBalance2._2);
                } else {
                    stockBalance.push(StockBalance2._3);
                }
            });
        }
        let inventoryMovement = [];
        if (params.inventoryMovements != null && params.inventoryMovements.length > 0) {
            params.inventoryMovements.forEach(x => {
                if (x == "Beginning") {
                    inventoryMovement.push(1);
                } else if (x == "StockIn") {
                    inventoryMovement.push(2);
                } else {
                    inventoryMovement.push(3);
                }
            });
        }
        this.filter.stockMovement = inventoryMovement;
        this.filter.stockBalance = stockBalance;
        this.filter.columnNamesToSum = [];
        this.templatePermission = params.templatePermission;
        this.saveTemplateId = params.reportSaveTemplate ? String(params.reportSaveTemplate) : null;
        this.saveTemplatDetailId = params.reportSaveTemplate2 ? String(params.reportSaveTemplate2) : null;
        this.saveTemplatDetail3Id = params.reportSaveTemplate3 ? String(params.reportSaveTemplate3) : null;
        this.filter.propertyDics = params.properties;
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.reportFilter = params;
        this.filter.groupBy = params.groupBy;
        //let copyCols = Object.assign([], this.cols);
        this.cols = [];
        this.totalFullWidth = 0;
        this.tableWidth = 0;
        this.isHasSumFooter = false;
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
        }
        // sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
        this.toDate = new Date(this.filter.toDate.toString());
        this.selectDefaultDateName = params.monthSelected;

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
                            this.getList();
                        }
                    });
            }
            else {
                this.getList();
            }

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
        this.totalAverageCost = 0;
        this.totalCost = 0;
        this.totalQtyOnHand = 0;
        this.totalSalePrice = 0;
        this.totalNetWeight = 0;
        if (this.reportFilter.groupBy == "Location") {
            this.hasGroupBy = "locationId";
        }
        //if (this.reportFilter.groupBy == "Lot") {
        //    this.hasGroupBy = "lotId";
        //}
        if (this.reportFilter.groupBy == "Account") {
            this.hasGroupBy = "inventoryAccountId";
        }
        if (this.reportFilter.groupBy == "Item") {
            this.hasGroupBy = "itemCode";
        }
        let totalItem = 0;
        this.groupItem = _.chain(this.model.items)
            .groupBy(this.hasGroupBy)
            .map((v, i) => {
                if (this.reportFilter.groupBy == "Account") {
                    i = v[0].inventoryAccountCode + " - " + v[0].inventoryAccountName;
                }
                if (this.reportFilter.groupBy == "Item") {
                    i = v[0].itemCode + " - " + v[0].itemName;
                }
                if (this.reportFilter.groupBy == "Location") {
                    i = v[0].locationName;
                }

                totalItem += v.length + (this.hasGroupBy ? 2 : 0);// sum 2 number because we need to take header and footer

                let salePrice = 0;
                let totalCost = 0;
                let averageCost = 0;
                let totalQtyOnHand = 0;
                let netWeight = 0;
                let totalInQty = 0;
                let totalOutQty = 0;
                let totalBeginningQty = 0;
                
                v.map(t => {
                    totalBeginningQty += t.beginning;
                    totalInQty += t.totalInQty;
                    totalOutQty += t.totalOutQty;
                    salePrice += t.salePrice;
                    totalCost += t.displayTotalCost;
                    averageCost += t.averageCost;
                    totalQtyOnHand += t.totalQtyOnHand;
                    netWeight += t.netWeight;
                });
                this.totalAverageCost += averageCost;
                this.totalCost += totalCost;
                this.totalQtyOnHand += totalQtyOnHand;
                this.totalSalePrice += salePrice;
                this.totalNetWeight += netWeight;
                return {//total field to the same of key of col easy access in frontend
                    name: i,
                    values: _.map(v),
                    salePrice: salePrice,
                    totalCost: totalCost,
                    averageCost: averageCost,
                    totalQtyOnHand: totalQtyOnHand,
                    netWeight: netWeight,
                    totalInQty: totalInQty,
                    totalOutQty: totalOutQty,
                    beginning: totalBeginningQty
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
    
    public exportExcel() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        this.filter.groupBy = this.reportFilter.groupBy;
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.sortOrder = this.cols[colIndex].sortOrder;
                x.columnTitle = this.cols[colIndex].columnTitle;
                x.columnLength = this.cols[colIndex].columnLength;
            }
        });
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelInventoryReport(this.filter)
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
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPdfInventoryReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public savePopup() {
        this.isCreate = false;
        this.saveTemplateModal.show(this.reportFilter.reportTemplate.templateName,
            this.reportFilter.reportTemplate.templateType, this.reportFilter.reportTemplate.permissionReadWrite,
            this.reportFilter.reportTemplate.memberGroupItemTamplate);
    }

    public saveNewPopup() {
        this.isCreate = true;
        this.saveTemplateModal.show(this.reportFilter.reportTemplate.templateName,
            this.reportFilter.reportTemplate.templateType, this.reportFilter.reportTemplate.permissionReadWrite,
            this.reportFilter.reportTemplate.memberGroupItemTamplate);
    }

    public saveTemplatePopup(params: SaveTemplateOutputDto) {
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
        inputUpdate.defaultTemplateReport2 = this.reportFilter.reportSaveTemplate2;
        inputUpdate.defaultTemplateReport3 = this.reportFilter.reportSaveTemplate3;
        inputUpdate.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "InventoryMovement") {
                value = this.reportFilter.inventoryMovements ? this.reportFilter.inventoryMovements.toString() : "";
            }
            else if (t.columnName == "StockBalance") {
                value = this.reportFilter.stockBalance ? this.reportFilter.stockBalance.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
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
        inputUpdate.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._2;//set default 2 which mean for inventory
        this.loading = true;
        inputUpdate.permissionReadWrite = this.permissionReadWrite;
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
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.templateName = this.templateName;
        this.createOrUpdateCache.templateType = this.viewType;
        this.createOrUpdateCache.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.createOrUpdateCache.reportCategory = 3; // inventory catogory
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "InventoryMovement") {
                value = this.reportFilter.inventoryMovements ? this.reportFilter.inventoryMovements.toString() : "";
            }
            else if (t.columnName == "StockBalance") {
                value = this.reportFilter.stockBalance ? this.reportFilter.stockBalance.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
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
        this.createOrUpdateCache.defaultTemplateReport = this.reportFilter.reportSaveTemplate;
        this.createOrUpdateCache.defaultTemplateReport2 = this.reportFilter.reportSaveTemplate2;
        this.createOrUpdateCache.defaultTemplateReport3 = this.reportFilter.reportSaveTemplate3;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;

        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._2;//set default number 2 which mean for inventory valuation summary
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

    public recalculateAVG() {
        //this.isAsOf = moment(this.filterSaction.model.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD");

        this.loading = true;
        let input = new RecalculateCostInput();
        input.fromDate = moment(this.filterSaction.model.fromDate);
        input.toDate = moment(this.filterSaction.model.toDate);
        input.items = this.filterSaction.model.ItemList;

        this._reportService.recalculateCost(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                this.getList();
            });
    }

    public sync() {
        this.loading = true;
        //this.isAsOf = moment(this.filterSaction.model.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD");

        let input = new InventoryTransactionItemSyncInput();
        input.fromDate = moment(this.filterSaction.model.fromDate);
        input.toDate = moment(this.filterSaction.model.toDate);
     
        this._reportService.sync(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                this.notify.success(this.l("SyncSuccessfully"));
            });
    }

}
