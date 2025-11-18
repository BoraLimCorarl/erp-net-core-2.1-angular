import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, UpdateStatus, TransferOrderServiceProxy,
    GetTransferOrderListInput, DeliveryStatus2, CacheServiceProxy,
    CreateOrUpdateCache, Status15, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from "lodash";
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
@Component({
    selector: 'app-transfer-orders',
    templateUrl: './transfer-orders.component.html',
    styleUrls: ['./transfer-orders.component.css'],
    animations: [appModuleAnimation()]
})
export class TransferOrdersComponent extends AppComponentBase implements OnInit, AfterContentChecked  {
    
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    filter: GetTransferOrderListInput;
    updateStatus: UpdateStatus;
    displayStatus: boolean = true;
    displayAccountFilter = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    createOrUpdateCache: CreateOrUpdateCache;
    entity: EntityDtoOfGuid;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.draft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.void);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.publish);
    selectDefaultDateName: string = "thisMonth";
    status = Array<Status15>();
    deliveryStatus = Array<DeliveryStatus2>();
    indexPage: number = 0;
    cacheName = 'transfer-order';
    fromFilterSubmit: any;
    tableWidth = {
        no: '60px',
        transferDate: '170px',
        transferNo: '200px',
        fromLocation: '150px',
        toLocation: '150px',
        user: '110px',
        item: '100px',
        receiveStatus: '160px',
        status: '100px',
        action: '60px'
    };
    id: any;
    sidebar: number;
    display: boolean;
    index: number;
    cache: any;

    transactionNo: string;
    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    
    constructor(injector: Injector,
        private _transferOrderService: TransferOrderServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private titleService: Title,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("TransferOrders") + this.corarlApp);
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
        this.filter = new GetTransferOrderListInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.updateStatus = new UpdateStatus();

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [11, 10];
       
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
        this.getLockTransaction(); 
    }

    private setDefaultValue(cache: any, isFromCache?: boolean) {
        this.filter.filter = isFromCache ? cache.filter : "";
        this.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }


        this.filter.locactions = cache.locations;
        this.filterSaction.updateModel("locations", this.filter.locactions);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", this.filter.filter);
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
    }

    private initList(event?: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();
        this._transferOrderService.getList(
            this.filter.items,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.isForItemIssue,
            this.filter.isForItemReceipt,
            this.filter.users,
            this.deliveryStatus,
            this.filter.fromLocations,
            this.filter.toLocations,
            this.filter.locactions,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.display = false;
            this.primengTableHelper.totalRecordsCount = result.totalCount;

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

    updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._transferOrderService.updateStatusToDraft(this.entity).subscribe((result) => {
                        this.initList();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._transferOrderService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.initList();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.transferNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._transferOrderService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.initList();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.transferNo;
        this.index = index;
        this.confirmModal.show(params);
    }
    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._transferOrderService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.primengTableHelper.records.splice(this.index, 1);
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
                let orderDate = moment(params.transferDate);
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
        this.filter.locactions = params.locations;
        this.filter.items = params.ItemList;
        this.status = params.journalStatus;
        this.filter.filter = params.filter;
        this.filter.users = params.users
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getLists();
    }

}
