import {
    Component, OnInit, Injector, ViewChild, 
    AfterContentChecked, ChangeDetectorRef, AfterViewInit, TemplateRef, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportServiceProxy, ReportTemplateServiceProxy,
    ReportOutput, GetFilterTemplateOutput, GetColumnTemplateOutput, CreateTemplate, CreateTemplateReportType,
    UpdateTemplate, UpdateTemplateReportType, GetInventoryValuationDetailReportInput,
    CreateOrUpdateMemberGroupItemTamplate, GeneralJournalServiceProxy, UpdateJournalCreationTimeIndex,
    InventoryValuationDetailItem,

    PagedResultDtoOfInventoryValuationDetailItem,
    RecalculateCostInput,
    InventoryTransactionItemSyncInput,
    CheckCalculationInput,
    CheckCalculationServiceProxy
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
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';

@Component({
    selector: 'app-report-inventory-detail',
    templateUrl: './report-inventory-detail.component.html',
    styleUrls: ['./report-inventory-detail.component.css'],    
    animations: [appModuleAnimation()]
})
export class ReportInventoryDetailComponent extends AppComponentBase implements OnInit, AfterContentChecked, AfterViewInit {
    editTitleHeader: boolean;
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.report.generalJournal.update);
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "inventory-report";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canRecalculateAvg: boolean = this.permission.isGranted(PermissionName.tenant.report.inventoryDetail.recalculateAvg);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.inventoryDetail.exportExcel);
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.inventoryDetail.exportPdf);
    loading: boolean;
    filter: GetInventoryValuationDetailReportInput;
    model: PagedResultDtoOfInventoryValuationDetailItem;
    rowIndex: number;
    subIndex: number;
    defaultVirtualScroll = 60;
    totalQtyOnHand: number = 0;
    totalAverageCost: number = 0;
    totalCost: number = 0;
    totalSalePrice: number = 0;
    screenWidth: number;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string = "default";
    isHasSumFooter: boolean;
    roundDigit: number;
    isCreateUpdate: boolean = false;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    templateId: number;
    isCreate: boolean;
    templateName: string;
    viewType: any;
    locationIdParam: string;
    permissionReadWrite: number;
    templatePermission: boolean;
    isFilterByAuto: boolean = false;
    isUpdateDate: boolean;
    itemIdParam: string;
    toDate: Date;
    date: string;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    show: boolean;
    modalRef: BsModalRef;
    inputUpdateJournalDate: UpdateJournalCreationTimeIndex;
    creationTimeIndex: number;
    disabled: boolean;
    totalCount: number = 0;
    display: boolean;
    sidebar: number;
    tableList: Array<any> =[];
    virtualData: Array<any> =[];
    loadingData: boolean;
    isAsOf: boolean;
    constructor(injector: Injector,
        private _reportService: ReportServiceProxy,
        private _checkCalculationService: CheckCalculationServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _journalService: GeneralJournalServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
        private modalService: BsModalService,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.defaultMaxHeight = 255;
        this.titleService.setTitle(this.l("InventoryValuationDetailReport") + this.corarlApp);
        this.itemIdParam = this._route.snapshot.queryParams.itemId;
        this.toDate = this._route.snapshot.queryParams.toDate;
        this.date = this._route.snapshot.queryParams.date;
        this.locationIdParam = this._route.snapshot.queryParams.locationId;
        if (this.locationIdParam || this.toDate || this.date) {
            this.isUpdateDate = false;
        }
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }
    
    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.setMinHeightTable();
    }

    ngAfterViewInit(): void {
        if (this.date) {
            this.filterSaction.model.locations = this.locationIdParam != null ? [Number(this.locationIdParam)] : [];
            this.filterSaction.model.ItemList = this.itemIdParam != null ? [this.itemIdParam] : [];
            this.filterSaction.model.fromDate = new Date(Number(this._route.snapshot.queryParams.fromDate));
            this.filterSaction.model.toDate = new Date(Number(this._route.snapshot.queryParams.toDate));
            console.log(this.filterSaction.model);
            this.filterSaction.selectDefaultDateName = this.date;
            this.filterSaction.model.isReplaceValue = true;
        }
    }

    //public loadDataOnScroll(event?: LazyLoadEvent) {
    //    this.loadingData = true;
    //    setTimeout(() => {

    //        //console.log(event);
    //        let spliceData = Object.assign([], this.tableList);
    //        this.virtualData = spliceData.splice(event.first, event.rows + event.first);
    //        this.loadingData = false;
    //    //console.log(this.virtualData);
    //    }, 150);   
    //}    

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.createOrUpdateCache = new CreateTemplate();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.filter = new GetInventoryValuationDetailReportInput();
        this.filter.usePagination = true;
        this.model = new PagedResultDtoOfInventoryValuationDetailItem();
        this.model.items = [];
        this.model.totalCount = 0;
        //this.model.totalResult = {};
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }
        //this.getList();
    }

    public openModal(template: TemplateRef<any>, params: any) {
        this.inputUpdateJournalDate = new UpdateJournalCreationTimeIndex();
        //console.log(params);
        this.inputUpdateJournalDate.id = params.journalId;
        this.inputUpdateJournalDate.creationTimeIndex = params.creationTimeIndex;
        this.creationTimeIndex = params.creationTimeIndex;
        this.modalRef = this.modalService.show(template);
    }

    // Functionality for save account 
    public save() {
        this.disabled = true;
        this.inputUpdateJournalDate.creationTimeIndex = this.creationTimeIndex;
        this._journalService.updateJournalCreationTimeIndex(this.inputUpdateJournalDate)
            .pipe(finalize(() => this.disabled = false))
            .subscribe(x => {
                this.modalRef.hide();
                this.notify.info(this.l('SavedSuccessfully'));
                this.getList();
            });
    }

    getList(): void {
        this.loading = true;
        this.filter.skipCount = 0;
        this._reportService.getInventoryValuationDetailReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                //this.tableList = [];
                //this.totalCount = x.totalCount;
                this.model = x;
                //this.roundDigit = x.items.length > 0 ? x.items[0].roundingDigit : null;
                this.setMinHeightTable();
                this.display = false;
                this.groupBy();

                this.bindVirtulaScrollEvent(x.totalCount);
            });
    }

    onVirtulaScroll(event: any) {
        this.loadMore();
    }

    //public loadDataOnScroll(event: LazyLoadEvent) {
    //    if (this.model.totalCount != this.model.items.length && event.first != 0) {
    //        this.loadMore();
    //    }
    //}

    loadMore() {
        this.filter.skipCount = this.model.items.length;
        this.loading = true;
        this._reportService.getInventoryValuationDetailReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                x.items.map(i => {
                    this.model.items.push(i);
                });
                this.groupBy();
            });
    }
    
    filterSubmit(params: FilterOption) {
        this.show = true;
        this.isAsOf = (moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD"));
        
        this.filter.locations = params.locations;
        this.filter.inventoryAccounts = params.inventoryAccount;
        this.filter.accountTypes = params.accountTypes;
        this.filter.fromDate = moment(params.fromDate);
        this.filter.items = params.ItemList;
        this.filter.inventoryAccounts = params.inventoryAccount;
        this.filter.toDate = moment(params.toDate);
        this.filter.itemProperties = params.properties;
        this.templatePermission = params.templatePermission;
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
                    this.isHasSumFooter = true;
                }
            });
        }// sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
        if (params.isClickSubmit || this.date) {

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
        this.hasGroupBy = "groupKey";
        let totalItem = 0;
        this.totalQtyOnHand = 0;
        this.totalCost = 0;
        let roundDigits = {1: 10, 2:100, 3: 1000,4:10000,5:100000, 6:1000000};
        this.groupItem = _.chain(this.model.items)
            .groupBy(this.hasGroupBy)
            .map((v, i) => {

                i = v[0].itemCode + " - " + v[0].itemName;
                totalItem += v.length + (this.hasGroupBy ? 1 : 0);// sum 2 number because we need to take header and footer
                let runningQty = 0;
                let runningCost = 0;
                let avgCost = 0;

                let oldQty = 0;
                
                v.map(t => {
                    
                    t.unitCost = Math.round(t.unitCost * roundDigits[t.roundingDigitUnitCost]) / roundDigits[t.roundingDigitUnitCost];
                    oldQty = runningQty;
                    runningQty += t.inQty + t.outQty;

                    
                    runningCost += t.lineTotal;

                    if (oldQty < 0 && t.journalType != null) {
                        runningCost = Math.round(runningQty * t.unitCost * roundDigits[t.roundingDigit]) / roundDigits[t.roundingDigit];
                    }

                    avgCost = Math.abs(Math.round((runningQty == 0 ? 0 : runningCost / runningQty) * roundDigits[t.roundingDigitUnitCost]) / roundDigits[t.roundingDigitUnitCost] );

                    runningCost = runningQty == 0 ? 0 : runningCost;


                    t.totalQty = runningQty;
                    t.totalCost = runningCost;
                    t.avgCost = avgCost;

                });


                this.totalQtyOnHand += runningQty;
                this.totalCost += runningCost;

                return {//total field to the same of key of col easy access in frontend
                    name: i,
                    values: _.map(v),
                    totalQty: runningQty,
                    totalCost: runningCost,
                    avgCost: avgCost,
                }
            }).value();

        if (this.model.totalCount > this.model.items.length) {
            this.totalCount = totalItem + 1;// take to have event fire when scroll to the end
        } else {
            this.totalCount = this.model.items.length;
        }
        //console.log(this.groupItem);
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
        //this.filter.groupBy = this.reportFilter.groupBy;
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
        this._reportService.exportExcelInventoryValuationDetailReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPdf() { 
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        //this.filter.groupBy = this.reportFilter.groupBy;
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.columnLength = this.cols[colIndex].columnLength;
                x.sortOrder = this.cols[colIndex].sortOrder;
                x.columnTitle = this.cols[colIndex].columnTitle;
            }
        });
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPdfInventoryValuationDetailReport(this.filter)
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
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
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

        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._7;//set default 7 which mean for inventory valuation detail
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
        this.createOrUpdateCache.reportCategory = 3; // inventory catogory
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
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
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
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._7;//set default 7 which mean for inventory valuation detail report 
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
