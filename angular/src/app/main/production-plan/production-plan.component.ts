import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, UpdateStatus,
    DeliveryStatus, CacheServiceProxy,
    CreateOrUpdateCache, ProductionPlanServiceProxy, GetProductionPlanListInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, Status18, ProductionPlanCalculationInput, ProductionPlanSummary
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from "lodash";
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { NguCarouselConfig } from '@ngu/carousel';
@Component({
    selector: 'app-production-plan',
    templateUrl: './production-plan.component.html',
    styleUrls: ['./production-plan.component.css'],
    animations: [appModuleAnimation()]
})
export class ProductionPlanComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    filter: GetProductionPlanListInput;
    updateStatus: UpdateStatus;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    createOrUpdateCache: CreateOrUpdateCache;
    entity: EntityDtoOfGuid;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionPlan.create);
    canView: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionPlan.getDetail);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionPlan.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionPlan.delete);
    canOpen: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionPlan.open);
    canClose: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionPlan.close);
    canCalculate: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionPlan.calculate);
    selectDefaultDateName: string = "thisMonth";
    status = Array<Status18>();
    deliveryStatus = Array<DeliveryStatus>();
    indexPage: number = 0;
    cacheName = 'production-plan';
    fromFilterSubmit: any;
    tableWidth = {
        no: '40px',
        startDate: '90px',
        endDate: '90px',
        documentNo: '110px',
        reference: '110px',
        location: '90px',
        total: '120px',
        diff: '160px',
        standardCostGroupIssue: '200px',
        standardCostGroup: '200px',
        productionProcess: '110px',
        user: '80px',
        status: '80px',
        action: '60px'
    };
    id: string;
    sidebar: number;
    display: boolean;
    cache: any;

    showSummary: boolean;
    summary: any[];
    carouselTile: NguCarouselConfig;
    summaryByQty: boolean = this.appSession.tenant.productionSummaryQty;
    summaryByNetWeight: boolean = this.appSession.tenant.productionSummaryNetWeight;

    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    constructor(injector: Injector,
        private _productionPlanService: ProductionPlanServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("ProductionPlan") + this.corarlApp);

    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetProductionPlanListInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.updateStatus = new UpdateStatus();

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [9, 10];
    }

    initPaginatorFromCache() {
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.paginator.rows = this.cache.paginator.rows;
            this.paginator.first = this.cache.paginator.first;
            this.primengTableHelper.defaultRecordsCountPerPage = this.cache.paginator.rows;
        }
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        // Check whether cache metadata has been initialized
        // on every page refresh.
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
    }

    private setDefaultValue(cache: any, isFromCache?: boolean) {
        this.filter.filter = isFromCache ? cache.filter : "";
        this.status = cache.journalStatus;
        this.filter.users = cache.users;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));

        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        //this.filter.fromLocations = cache.fromLocations;
        //this.filterSaction.updateModel("locations", this.filter.fromLocations);
        this.filter.locations = cache.locations;
        this.filter.planStatuses = cache.productionPlanStatus;
        this.filter.productionLines = cache.productionLines;

        this.filterSaction.updateModel("locations", this.filter.locations);
        this.filterSaction.updateModel("users", this.filter.users);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", this.filter.filter);
        this.filterSaction.updateModel("productionPlanStatus", this.filter.planStatuses);
        this.filterSaction.updateModel("productionLines", this.filter.productionLines);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }

    }

    private initList(event?: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();

        let status = this.filter.planStatuses ? this.filter.planStatuses.map(t => +t) : [];

        this._productionPlanService.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.users,
            status,
            this.filter.locations,
            this.filter.productionLines,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.display = false;

            if (isLoadMore) {
                //update paginator cache
                if (!this.cache) this.cache = { filter: this.filter };
                let cachePaginator = { rows: +this.paginator.rows, first: +this.paginator.first };
                this.cache.paginator = cachePaginator;
                this._cacheService.setCache(this.cacheName, this.cache);
            }
            else if (this.cache) {
                //select page number from cache
                this.paginator.totalRecords = result.totalCount;
                this.paginator.first = this.cache.paginator.first;
            }

            //let all = new ProductionPlanSummary({
            //    productionPlan: this.l("All"),
            //    totalIssueQty: result.totalIssueQty,
            //    totalReceiptQty: result.totalReceiptQty,
            //    totalQtyBalance: result.totalQtyBalance,
            //    totalIssueNetWeight: result.totalIssueNetWeight,
            //    totalReceiptNetWeight: result.totalReceiptNetWeight,
            //    totalNetWeightBalance: result.totalNetWeightBalance,
            //    qtyYield: result.qtyYield,
            //    netWeightYield: result.netWeightYield
            //});

            // all['isAll'] = true;

            //this.summary = result.summaries;
            //this.summary.splice(0, 0, all);

            this.summary = [];

            let all = { group: this.l("All"), items: [] };
            if (this.summaryByQty) {
                all.items.push({ key: this.l("IssueQty"), value: this.format_Number(result.totalIssueQty, 2) });
                all.items.push({ key: this.l("ReceiptQty"), value: this.format_Number(result.totalReceiptQty, 2) });
                all.items.push({ key: this.l("QtyDiff"), value: this.format_Number(result.totalQtyBalance, 2) });
                all.items.push({ key: this.l("QtyYield"), value: this.format_Number(result.qtyYield, 2) + '%' });
            }
            if (this.summaryByNetWeight) {
                all.items.push({ key: this.l("IssueNetWeight"), value: this.format_Number(result.totalIssueNetWeight, 2) });
                all.items.push({ key: this.l("ReceiptNetWeight"), value: this.format_Number(result.totalReceiptNetWeight, 2) });
                all.items.push({ key: this.l("NetWeightDiff"), value: this.format_Number(result.totalNetWeightBalance, 2) });
                all.items.push({ key: this.l("NetWeightYield"), value: this.format_Number(result.netWeightYield, 2) + '%' });
            }
            this.summary.push(all);

            let issue = { group: this.l("Issue"), items: [] };
            result.issueSummaries.map(i => {
                if (this.summaryByQty) {
                    issue.items.push({ key: i.productionPlan ? i.productionPlan : this.l("Other"), value: this.format_Number(i.totalIssueQty, 2) + ' = ' + this.format_Number(i.qtyYield, 2) + '%' });
                }
                if (this.summaryByNetWeight) {
                    issue.items.push({ key: i.productionPlan ? i.productionPlan : this.l("Other"), value: this.format_Number(i.totalIssueNetWeight, 2) + 'Kg = ' + this.format_Number(i.netWeightYield, 2) + '%' });
                }
            });
            this.summary.push(issue);

            let receipt = { group: this.l("Receipt"), items: [] };
            result.summaries.map(i => {
                if (this.summaryByQty) {
                    receipt.items.push({ key: i.productionPlan ? i.productionPlan : this.l("Other"), value: this.format_Number(i.totalReceiptQty, 2) + " = " + this.format_Number(i.qtyYield, 2) + '%' });
                }
                if (this.summaryByNetWeight) {
                    receipt.items.push({ key: i.productionPlan ? i.productionPlan : this.l("Other"), value: this.format_Number(i.totalReceiptNetWeight, 2) + 'Kg = ' + this.format_Number(i.netWeightYield, 2) + '%' });
                }
            });
            this.summary.push(receipt);

        });
    }

    calculate() {
        this.primengTableHelper.showLoadingIndicator();
        let input = new ProductionPlanCalculationInput();
        input.fromDate = moment(this.filterSaction.model.fromDate);
        input.toDate = moment(this.filterSaction.model.toDate);

        this._productionPlanService.calculation(input)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(t => {
                this.getLists();
            });
    }

    updateToOpen(params: any, index: number): void {
        this.message.confirm(
            this.l('OpenWarningMessage', params.documentNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._productionPlanService.open(this.entity).subscribe((result) => {
                        this.initList();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToClose(params: any, index: number): void {
        this.message.confirm(
            this.l('CloseWarningMessage', params.documentNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._productionPlanService.close(this.entity).subscribe((result) => {
                        this.initList();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }


    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.productionNo;
        this.confirmModal.show(params);
    }

    removeData() {
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._productionPlanService.delete(this.entity.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.paginator.changePage(this.paginator.getPage());
            });
    }

    confirm(params: any) {
        this.removeData();
    }
   

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.status = params.journalStatus;
        this.filter.users = params.users;
        this.filter.filter = params.filter;
        this.filter.locations = params.locations;
        this.filter.planStatuses = params.productionPlanStatus;
        this.fromFilterSubmit = true;
        this.filter.productionLines = params.productionLines;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

}

