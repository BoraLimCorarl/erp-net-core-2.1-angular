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
    CreateOrUpdateCache, ProductionServiceProxy, GetListProductionInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, Status17, ProductionPlanSummary, ProductionCalculationInput,
    Status15,
    Status16
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from "lodash";
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { NguCarousel, NguCarouselConfig } from '@ngu/carousel';
import { reserveSlots } from '../../../../node_modules/@angular/core/src/render3/instructions';
import { read } from 'fs';

@Component({
    selector: 'app-product-orders',
    templateUrl: './product-orders.component.html',
    styleUrls: ['./product-orders.component.css'],
    animations: [appModuleAnimation()]
})
export class ProductOrdersComponent extends AppComponentBase implements OnInit, AfterContentChecked  {
    
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    filter: GetListProductionInput;
    updateStatus: UpdateStatus;
    displayStatus: boolean = true;
    displayAccountFilter = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    createOrUpdateCache: CreateOrUpdateCache;
    entity: EntityDtoOfGuid;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.draft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.void);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.publish);
    canCalculate: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.calculate);
    canViewCalculateState: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.canViewCalculationState);
    showCalculateState: boolean;
    selectDefaultDateName: string = "thisMonth";
    status = Array<Status16>();
    deliveryStatus = Array<DeliveryStatus>();
    indexPage: number = 0;
    cacheName = 'production-order';
    fromFilterSubmit: any;
    tableWidth = {
        no: '40px',
        productionDate: '90px',
        productionNo: '110px',
        processName: '110px',
        fromLocation: '100px',
        toLocation: '100px',
        total: '150px',
        user: '80px',
        receiveStatus: '120px',
        calculationState: '120px',
        standardCostGroupIssue: '200px',
        standardCostGroup: '200px',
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
    isConfirm : boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    constructor(injector: Injector,
        private _productionsOrderService: ProductionServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private titleService: Title,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("ProductionOrders") + this.corarlApp);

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
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListProductionInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.updateStatus = new UpdateStatus();

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [9, 10];

        this.carouselTile = {
            grid: { xs: 1, sm: 3, md: 3, lg: 5, all: 0 },
            slide: 2,
            speed: 400,
            animation: 'lazy',
            point: {
                visible: true,
                //pointStyles: '.ngucarouselPoint {display: none; }'
            },
            load: 2,
            //touch: true,
            easing: 'ease'
        };
    }

    

    initPaginatorFromCache() {
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.paginator.rows = this.cache.paginator.rows;
            this.paginator.first = this.cache.paginator.first;
            this.primengTableHelper.defaultRecordsCountPerPage = this.cache.paginator.rows;
            this.showCalculateState = this.cache.showCalculateState;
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
        this.getLockTransaction();
        
    }

    private setDefaultValue(cache: any, isFromCache?: boolean) {
        this.filter.filter = isFromCache ? cache.filter : "";
        this.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.filter.users = cache.users;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.filter.calculationStates = cache.calculationStates;
        this.filter.productionLines = cache.productionLines;
        this.filter.productionPlanStatus = cache.productionPlanStatus;
        this.filter.productionPlans = cache.productionPlans;
        this.filter.productionProcess = cache.productionProcess;
        this.filter.productionProcessTypes = cache.productionProcessTypes;
        this.filter.noProductionPlan = cache.noProductionPlan;
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        //this.filter.fromLocations = cache.fromLocations;
        //this.filterSaction.updateModel("locations", this.filter.fromLocations);
        this.filter.locations = cache.locations;
        this.filterSaction.updateModel("locations", this.filter.locations);
        this.filterSaction.updateModel("users", this.filter.users);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", this.filter.filter);
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        this.filterSaction.updateModel("calculationStates", this.filter.calculationStates);
        this.filterSaction.updateModel("productionLines", this.filter.productionLines);
        this.filterSaction.updateModel("productionPlanStatus", this.filter.productionPlanStatus);
        this.filterSaction.updateModel("productionPlans", this.filter.productionPlans);
        this.filterSaction.updateModel("productionProcess", this.filter.productionProcess);
        this.filterSaction.updateModel("noProductionPlan", this.filter.noProductionPlan);
        this.filterSaction.updateModel("productionProcessTypes", this.filter.productionProcessTypes);
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }

    }

    private initList(event?: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();
        this._productionsOrderService.getList(
            this.filter.items,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.isForItemIssue,
            this.filter.isForItemReceipt,
            this.status,
            this.deliveryStatus,
            this.filter.fromLocations,
            this.filter.users,
            this.filter.toLocations,
            this.filter.locations,
            this.filter.calculationStates ? this.filter.calculationStates.map(s => +s) : [],
            this.filter.productionPlans,
            this.filter.productionLines,
            this.filter.productionPlanStatus ? this.filter.productionPlanStatus.map(s => +s) : [],
            this.filter.productionProcess,
            this.filter.noProductionPlan,
            this.filter.productionProcessTypes ? this.filter.productionProcessTypes.map(s => +s) : [],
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

            this.summary = [];

            let all = { group: this.l("All"), items: []};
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
        let input = new ProductionCalculationInput();
        input.fromDate = moment(this.filterSaction.model.fromDate);
        input.toDate = moment(this.filterSaction.model.toDate);
       
        this._productionsOrderService.calculation(input)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(t => {
                this.getLists();
            });
    }

    updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.productionNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._productionsOrderService.updateStatusToDraft(this.entity).subscribe((result) => {
                        this.initList();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.productionNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._productionsOrderService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.initList();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.productionNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._productionsOrderService.updateStatusToVoid(this.entity).subscribe((result) => {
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


    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._productionsOrderService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.paginator.changePage(this.paginator.getPage());
            });
    }
    getLockTransaction (){
        this.primengTableHelper.showLoadingIndicator();   
        this._lockService.find(       
            this.lockInput
        ).subscribe(result => {                         
             result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id : x.id,
                    lockDate : this.toLocalDate(x.lockDate) ,
                    isLock : x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime : x.expiredTime,                    
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),                     
                    password   : x.password,                    
                });
                this.itemListsLock.push(obj);
            });       
        });
       

    }

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.productionDate);
                let days = orderDate.diff(lockDate, "days");
                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 3 &&
                        s.transactionNo == this.transactionNo
                    );

                if (days <= 0 && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);
                    return;
                }
            }
        }       
        this.removeData();
    }
    confirmPassword(event?: number){
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];      
        this.isConfirm = false;
    }

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.items = params.ItemList;
        this.status = params.journalStatus;
        this.filter.users = params.users;
        this.filter.filter = params.filter;
        this.filter.locations = params.locations;
        this.fromFilterSubmit = true;
        this.filter.calculationStates = params.calculationStates;
        this.filter.productionLines = params.productionLines;
        this.filter.productionPlanStatus = params.productionPlanStatus;
        this.filter.productionProcess = params.productionProcess;
        this.filter.productionPlans = params.productionPlans;
        this.filter.noProductionPlan = params.noProductionPlan;
        this.filter.productionProcessTypes = params.productionProcessTypes;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator, showCalculateState: this.showCalculateState };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getLists();
    }

}
