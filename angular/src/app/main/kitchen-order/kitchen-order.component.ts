import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, GetListKitchenOrderInput,
    Type3, PaidStatus3, CreateOrUpdateCache, GetListFindLockInput, GetListLockOutput, LockServiceProxy, 
    Status6,
    KitchenOrderServiceProxy
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { NguCarouselConfig } from '@ngu/carousel';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ImportExcelKitchenOrderComponent } from './import-excel-kitchen-order/import-excel.component';

@Component({
    selector: 'kitchen-order',
    templateUrl: './kitchen-order.component.html',
    styleUrls: ['./kitchen-order.component.css'],
    animations: [appModuleAnimation()]
})
export class KitchenOrderComponent extends PdfPreviewComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "kithen-order";
    filter: GetListKitchenOrderInput;
    displayStatus: boolean = true;
    displayJournalStatus: boolean = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    displayListForInvoice = true;
    displayAccountFilter = true;
    entity: EntityDtoOfGuid;
    displayJournalType = true;
    displaytransactionSaleType = true;
    displayPaidStatusFilter = true;
    type: Type3[];
    paidStatus: PaidStatus3[] = [1, 2];//default pending and partial
    displayCustomerFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    status = Array<Status6>();
    indexPage: number = 0;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
   
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.inventory.kitchenOrder.create);  
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.inventory.kitchenOrder.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.inventory.kitchenOrder.delete);
    canView: boolean = this.permission.isGranted(PermissionName.tenant.inventory.kitchenOrder.detail);  
    canImport: boolean = this.permission.isGranted(PermissionName.tenant.inventory.kitchenOrder.import);  
    selectDefaultDateName: string = "thisMonth";
    @ViewChild('uploadModal') uploadModal: ImportExcelKitchenOrderComponent;
    tableWidth = {
        no: '40px',
        date: '120px',
        type: '130px',
        transactionNo: '160px',
        customer: '150px',
        total: '130px',
        openBalance: '130px',
        dueDate: '120px',
        paidStatus: '130px',
        user: '110px',
        receiveStatus: '140px',
        status: '100px',
        location: '100px',
        action: '60px'
    };
    fromFilterSubmit: any;
    typeCode: any;
    index: number;
    id: any;
    sidebar: number;
    display: boolean;
    show: boolean;
    cache: any;
    isMultiDelete: boolean;
    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];

    constructor(injector: Injector,     
        private _kitchenOrderService: KitchenOrderServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _lockService: LockServiceProxy,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("KitchenOrder") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListKitchenOrderInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.type = new Array<Type3>();   
        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [10];
    }

    reload() {
        window.location.reload();
    }

   

    initPaginatorFromCache() {
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.paginator.rows = this.cache.paginator.rows;
            this.paginator.first = this.cache.paginator.first;
            this.primengTableHelper.defaultRecordsCountPerPage = this.cache.paginator.rows;
        }
    }

   
    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
    }

    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
        this.getLockTransaction();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.customers = cache.customerList;     
        this.status = cache.journalStatus;      
        this.filter.users = cache.users;  
        this.type = cache.journalType;
        this.paidStatus = cache.paidStatus;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.classIds = cache.classes;
        this.filter.locations = cache.locations;
        this.filter.itemIds = cache.ItemList;  
        this.filterSaction.updateModel("locations", this.filter.locations);
        this.filterSaction.updateModel("classes", this.filter.classIds);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);     
        this.filterSaction.updateModel("customerList", this.filter.customers);  
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        this.filterSaction.updateModel("ItemList",this.filter.itemIds);
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
       this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
       this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount =  this.primengTableHelper.getSkipCount(this.paginator, event);

        this._kitchenOrderService.getList(this.filter).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {          
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
                this.primengTableHelper.records = result.items.length > 0 ? result.items : [];            
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.display = false;
                this.primengTableHelper.hideLoadingIndicator();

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
            });
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.journalNo;
        this.index = index;
        this.type = params.type;
        this.typeCode = params.typeCode;
        this.confirmModal.show(params);
    }

    importExcel() {
        this.uploadModal.show();
    }


    removeData() {
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
            this._kitchenOrderService.remove(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                });
        
    }
    getLockTransaction() {
        this.primengTableHelper.showLoadingIndicator();
        this._lockService.find(
            this.lockInput
        ).subscribe(result => {
            result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id: x.id,
                    lockDate: this.toLocalDate(x.lockDate),
                    isLock: x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime: x.expiredTime,
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),
                    password: x.password,
                });
                this.itemListsLock.push(obj);
            });
        });
    }
    confirm(params: any) {            
            if (this.itemListsLock) {
                for (let lock of this.itemListsLock) {
                    let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                    let orderDate = moment(params.date);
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
    confirmPassword(event?: number) {
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];
        this.isConfirm = false;
    }
    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
 
        this.filter.users = params.users;
        this.status = params.journalStatus;
        this.filter.filter = params.filter;
        this.filter.customers = params.customerList;    
        this.paidStatus = params.paidStatus ? params.paidStatus : this.paidStatus;
        this.type = params.journalType;
        this.filter.locations = params.locations;
        this.fromFilterSubmit = true;
        this.filter.classIds = params.classes;
        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        this.getLists();
    }
    confirmDelete(): void {      
            this.confirmModal.show();       
    }

}
