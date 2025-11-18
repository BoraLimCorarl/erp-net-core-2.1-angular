import { Component, Injector, OnInit, ViewChild, ChangeDetectorRef, AfterContentChecked, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import * as moment from 'moment';
import { PurchaseOrderServiceProxy, GetPurchaseOrderListInput, EntityDtoOfGuid, Status18, CacheServiceProxy, CreateOrUpdateCache, LockServiceProxy, GetListFindLockInput, GetListLockOutput, PurchaseOrderGetListOutput, Status16, Status17 } from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from "lodash";
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../node_modules/ngx-bootstrap';
import { ViewPurchaseOrderBillPopupComponent } from './view-purchase-order-bill-popup/view-purchase-order-bill-popup.component';

@Component({
  selector: 'app-purchase-orders',
  templateUrl: './purchase-orders.component.html',
  styleUrls: ['./purchase-orders.component.css'],
  animations: [appModuleAnimation()]
})

export class PurchaseOrdersComponent extends AppComponentBase implements OnInit, AfterContentChecked  {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    filter: GetPurchaseOrderListInput;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    createOrUpdateCache: CreateOrUpdateCache;
    status = Array<Status17>();
    displayStatus: boolean = true;
    displayJournalStatus: boolean = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    isHasAccountIdOfItem = true;
    indexPage: number = 0;
    entity: EntityDtoOfGuid;
    displayVendorFilter = true;
    isFilterItemPurchase = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    cacheName = "purchase-order";
    selectDefaultDateName: string = "thisMonth";
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.enable);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.void);
    canClose: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.close);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.draft);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.publish);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.canSeePrice); 
    fromFilterSubmit: boolean;
    tableWidth = {
        no: '40px',
        date: '120px',
        reference: '100px',
        orderNo: '120px',
        vendor: '130px',
        location: '100px',
        total: '130px',
        item: '80px',
        status: '90px',
        receiveStatus: "140px",
        action: '60px',
        user: '100px',
        totalReceiveCount: "90px"
    };
    id: any;
    index: number;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    sidebar: number;
    display: boolean;
    cache: any;

    isConfirm: boolean;
    permissionLockId: number;
    transactionNo: string;

    constructor(injector: Injector,
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private titleService: Title,
        private cdref: ChangeDetectorRef,
        private modalService: BsModalService) {
        super(injector);
        this.titleService.setTitle(this.l("PurchaseOrders") + this.corarlApp);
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
        this.filter = new GetPurchaseOrderListInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.initPaginatorFromCache();
        this.lockInput.transactionLockType = [1];
       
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
        this.cache = this._cacheService.getCache(this.cacheName);
        this.primengTableHelper.showLoadingIndicator();
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
        this.getLockTransaction(); 
    }

    private setDefaultValue(cache: any, isFromCache: boolean) {
        this.filter.filter = cache.filter;
        this.filter.vendors = cache.vendorList;
        this.filter.vendorTypes = cache.vendorTypes;
        this.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.filter.users = cache.users;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.locations = cache.locations;
        this.filterSaction.updateModel("locations", this.filter.locations);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", isFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        this.filterSaction.updateModel("vendorTypes", this.filter.vendorTypes);

        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._purchaseOrderService.getList(
            this.filter.vendorTypes,
            this.filter.vendors,
            this.filter.items,
            this.filter.fromDate,
            this.filter.toDate,
            this.status,
            this.filter.users,
            this.filter.locations,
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
        });
    }
    updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._purchaseOrderService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].statusCode = 3;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._purchaseOrderService.updateStatusToDraft(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].statusCode = 1;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._purchaseOrderService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].statusCode = 2;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.orderNumber;
        this.index = index;
        this.confirmModal.show(params);
       
    }

    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._purchaseOrderService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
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
                let orderDate = moment(params.orderDate);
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

                ////for update only add this more code
                //let oldDate = moment(params.oldDate); //or moment(this.oldDate) ;
                //let oldDays = oldDate.diff(lockDate, "days");
                //if ((days < 0 || oldDays <0) && (lock.password != null && lock.password != undefined)) {
                //    this.confirmPasswordModal.show(this.itemListsLock);
                //    return;
                //}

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

    updateToClose(params: any, index: number) {
        this.message.confirm(
            this.l('CloseWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._purchaseOrderService.updateStatusToClose(this.entity).subscribe((result) => {
                        //this.primengTableHelper.records[index].statusCode = 2;
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.paginator.changePage(this.paginator.getPage());
                    });
                }
            }
        );
    }

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.items = params.ItemList;
        this.status = params.journalStatus;
        this.filter.filter = params.filter;
        this.filter.vendors = params.vendorList;
        this.filter.vendorTypes = params.vendorTypes;
        this.filter.locations = params.locations;
        this.filter.users = params.users;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
       
        this.getLists();
       
    }

    showBillDetail(order: PurchaseOrderGetListOutput) {
        let modalRef = this.modalService.show(
            ViewPurchaseOrderBillPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    id: order.id,                   
                },
                ignoreBackdropClick: true,
            }
        );
    }

}
