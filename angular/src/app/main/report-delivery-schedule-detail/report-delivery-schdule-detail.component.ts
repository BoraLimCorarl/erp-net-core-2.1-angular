import {
    Component, OnInit, Injector, ViewChild,
    AfterContentChecked, ChangeDetectorRef, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from '../shared/filter-saction.component';
import {
    ReportTemplateServiceProxy,
    ReportOutput,
    GetFilterTemplateOutput,
    GetColumnTemplateOutput,
    UpdateTemplate,
    CreateTemplate,
    UpdateTemplateReportType,
    CreateTemplateReportType,
    ReportCustomerServiceProxy,

    CreateOrUpdateMemberGroupItemTamplate,

    CurrencyFilter,
    
    
    GetListReportDeliveryScheduleSummaryInput,
    PagedResultWithTotalColuumnsDtoOfGetListReportDeliveryScheduleDetailOutput,
    GetDeliveryScheduleSummaryReportInput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { ChartAccountComboComponent, ChartAccountCombo } from '../shared/chart-account-combo.component';
import { Title } from '@angular/platform-browser';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';
import { ActivatedRoute, Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap';
@Component({
    selector: 'app-report-delivery-schedule-detail',
    templateUrl: './report-delivery-schedule-detail.component.html',
    styleUrls: ['./report-delivery-schedule-detail.component.css'],
    animations: [appModuleAnimation()]
})
export class ReportDeliveryScheduleDetailComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    editTitleHeader: boolean;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "DeliveryScheduleDetail-report";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canExportPDF: boolean = this.permission.isGranted(PermissionName.tenant.report.DeliveryScheduleDetail.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.DeliveryScheduleDetail.exportExcel);
    loading: boolean;
    filter: GetDeliveryScheduleSummaryReportInput;
    filterGetList: GetListReportDeliveryScheduleSummaryInput;
    model: PagedResultWithTotalColuumnsDtoOfGetListReportDeliveryScheduleDetailOutput;
    rowIndex: number;
    subIndex: number;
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
        private _reportService: ReportCustomerServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private cdref: ChangeDetectorRef,
        private _route: ActivatedRoute,
        private _router: Router,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("DeliveryScheduleDetail") + this.corarlApp);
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


    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.createOrUpdateCache = new CreateTemplate();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.filter = new GetDeliveryScheduleSummaryReportInput();
        this.templateId = this._route.snapshot.queryParams.id;
        this.model = new PagedResultWithTotalColuumnsDtoOfGetListReportDeliveryScheduleDetailOutput();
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
        this.filter.usePagination = true;
        this.filter.isLoadMore = false;
        
        this.filterGetList = GetListReportDeliveryScheduleSummaryInput.fromJS(this.filter);
        this._reportService.getDeliveryScheduleDetailReport(this.filterGetList)
            .pipe(finalize(() => this.loading = false)).subscribe(x => {
                this.model = x;
                //this.roundDigit = x.items.length > 0 ? x.items[0].roundingDigit : null;

                this.isHasMultipleHeader = false;
                if (x.items.length > 0) {
                    x.items.map(s => {
                        s.fDate = s.fDate.startOf("day");
                        s.inDate = s.inDate.startOf("day");
                        return s;
                    });
                }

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
       // this.filterGetList.deliveryStatuses = this.filter.deliveryStatuses;
        this.filterGetList = GetListReportDeliveryScheduleSummaryInput.fromJS(this.filter);
        this._reportService.getDeliveryScheduleDetailReport(this.filterGetList)
            .pipe(finalize(() => this.loading = false)).subscribe(x => {
                x.items.map(i => {
                    i.fDate = i.fDate.startOf("day");
                    i.inDate = i.inDate.startOf("day");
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
        this.filter.customers = params.customerList;
        this.reportFilter = params;
        this.reportFilter.customerTypes = params.customerTypes;
        this.cols = [];
        this.currencyFilter = params.currency;
        this.filter.deliveryStatuses = params.deliveryStatuses;
        this.filter.statuses = params.journalStatus;
        //this.filter.currencyFilter = params.currency;
        this.filter.customerTypes = params.customerTypes;
        this.filter.propertyDics = params.properties;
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

        let findPropertyGroup = this.cols.find(f => f.columnName == this.reportFilter.groupBy && f.columnType == 13);

        let totalItem = 0;
        if (this.reportFilter.groupBy == "Location") {
            this.hasGroupBy = "locationId";
        }
        else if (this.reportFilter.groupBy == "FDate") {
            this.hasGroupBy = "fDate";
        }
        else if (this.reportFilter.groupBy == "InDate") {
            this.hasGroupBy = "inDate";
        }
        else if (this.reportFilter.groupBy == "Customer") {
            this.hasGroupBy = "customerName";
        }
        else if (this.reportFilter.groupBy == "Item") {
            this.hasGroupBy = "itemCode";
        }
        else if (this.reportFilter.groupBy == "OrderNumber") {
            this.hasGroupBy = "orderNumber";
        }
        else if (this.reportFilter.groupBy == "DeliveryNo") {
            this.hasGroupBy = "deliveryNo";
        }
        else if (findPropertyGroup) {
            this.hasGroupBy = "propertyGroup";
        }
        this.groupItem = _.chain(this.model.items)
            .groupBy(this.hasGroupBy)
            .map((v, i) => {
                totalItem += v.length + (this.hasGroupBy ? 2 : 0);
                switch (this.reportFilter.groupBy) {

                    case "Location":
                        i = v[0].locationName;
                        break;
                    case "Customer":
                        i = v[0].customerName;
                        break;
                    case "FDate":
                        i = v[0].fDate.toString();
                        break;
                    case "InDate":
                        i = v[0].inDate.toString();
                        break;
                    case "Item":
                        i = v[0].itemCode + " - " + v[0].itemName;
                        break;
                    case "OrderNumber":
                        i = v[0].orderNumber;
                        break;
                    case "DeliveryNo":
                        i = v[0].deliveryNo;
                        break;
                    default:
                        i = findPropertyGroup ? v[0].propertyGroup : "";
                        break;
                }
                let totalAmount = 0;
                let totalOrderQty = 0;
                let totalIssueQty = 0;
                let qtyBalance = 0;
                let totalOrderNetWeight = 0;
                let totalIssueNetWeight = 0;
                let netWeightBalance = 0;
                let totalOrderNetWeightInTon = 0;
                let totalIssueNetWeightInTon = 0;
                let netWeightBalanceInTon = 0;

                v.map(t => {
                   
                    totalOrderQty += t.deliveryQty;
                    totalIssueQty += t.issueQty;
                    qtyBalance += t.qtyBalance;
                    totalOrderNetWeight += t.deliveryNetWeight;
                    totalIssueNetWeight += t.issueNetWeight;
                    netWeightBalance += t.netWeightBalance;
                    totalOrderNetWeightInTon += t.deliveryNetWeightInTon;
                    totalIssueNetWeightInTon += t.issueNetWeightInTon;
                    netWeightBalanceInTon += t.netWeightBalanceInTon;
                });

                return {//total field to the same of key of col easy access in frontend
                    name: i,
                    values: _.map(v),
                    total: totalAmount,
                    orderQty: totalOrderQty,
                    issueQty: totalIssueQty,
                    qtyBalance: qtyBalance,
                    orderNetWeight: totalOrderNetWeight,
                    issueNetWeight: totalIssueNetWeight,
                    netWeightBalance: netWeightBalance,
                    orderNetWeightInTon: totalOrderNetWeightInTon,
                    issueNetWeightInTon: totalIssueNetWeightInTon,
                    netWeightBalanceInTon: netWeightBalanceInTon,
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
            else if (t.columnName == "DeliveryStatus") {
                value = this.reportFilter.deliveryStatuses ? this.reportFilter.deliveryStatuses.toString() : "";
            }
            else if (t.columnName == "Status") {
                value = this.reportFilter.journalStatus ? this.reportFilter.journalStatus.toString() : "";
            }
            else if (t.columnName == "Customer") {
                value = this.reportFilter.customerList ? this.reportFilter.customerList.toString() : "";
            }

            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }

            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }

            else if (t.columnName == "CustomerType") {
                value = this.reportFilter.customerTypes ? this.reportFilter.customerTypes.toString() : "";
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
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
        inputUpdate.reportType = UpdateTemplateReportType._36;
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
        this.createOrUpdateCache.reportCategory = 8;
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "DeliveryStatus") {
                value = this.reportFilter.deliveryStatuses ? this.reportFilter.deliveryStatuses.toString() : "";
            }
            else if (t.columnName == "Status") {
                value = this.reportFilter.journalStatus ? this.reportFilter.journalStatus.toString() : "";
            }
            else if (t.columnName == "Customer") {
                value = this.reportFilter.customerList ? this.reportFilter.customerList.toString() : "";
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

            else if (t.columnName == "CustomerType") {
                value = this.reportFilter.customerTypes ? this.reportFilter.customerTypes.toString() : "";
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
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
        this.createOrUpdateCache.reportType = CreateTemplateReportType._36;//set default 3 which mean for purchasing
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
        this._reportService.exportExcelDeliveryScheduleDetailReport(this.filter)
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
        this._reportService.exportPDFDeliveryScheduleDetailReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    // showInvoiceDetail(order: GetListReportSaleOrderSummaryOutput) {
    //     let modalRef = this.modalService.show(
    //         ViewSaleOrderInvoicePopupComponent,
    //         {
    //             keyboard: true,
    //             animated: true,
    //             class: 'modal-lg',
    //             initialState: {
    //                 id: order.id,
    //             },
    //             ignoreBackdropClick: true,
    //         }
    //     );
    // }
}
