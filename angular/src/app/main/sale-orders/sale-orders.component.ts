import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import {
    SaleOrderServiceProxy, GetSaleOrderListInput, EntityDtoOfGuid,
    CacheServiceProxy, CreateOrUpdateCache, GetListFindLockInput, GetListLockOutput, LockServiceProxy, Status23, SaleOrderGetListOutput,
    Status21,
    Status22
} from '@shared/service-proxies/service-proxies';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ViewSaleOrderInvoicePopupComponent } from './view-sale-order-invoice-popup/view-sale-order-invoice-popup.component';
import { BsModalService } from '../../../../node_modules/ngx-bootstrap';
import { PrintSaleOrderComponent } from '@app/main/sale-orders/print-sale-order/print-sale-order.component';
import { AppConsts } from '@shared/AppConsts';

@Component({
    selector: 'app-sale-orders',
    templateUrl: './sale-orders.component.html',
    styleUrls: ['./sale-orders.component.css'],
    animations: [appModuleAnimation()]
})
export class SaleOrdersComponent extends PdfPreviewComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "sale-order";
    filter: GetSaleOrderListInput;
    status = Array<Status22>();
    displayStatus: boolean = true;
    displayJournalStatus: boolean = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    isHasAccountIdOfItem = true;
    indexPage: number = 0;
    entity: EntityDtoOfGuid;
    displayCustomerFilter = true;
    isFilterItemPurchase = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    selectDefaultDateName: string = "thisMonth";
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.enable);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.void);
    canClose: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.close);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.draft);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.publish);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.canSeePrice);
    canUpdateInventoryStatus: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.updateInventoryStatus);
    canCreateDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.create);
    fromFilterSubmit: any;
    tableWidth = {
        no: '40px',
        orderNo: '170px',
        date: '150px',
        reference: '150px',
        customer: '150px',
        item: '100px',
        total: '140px',
        receiveStatus: '140px',
        totalIssueCount: '140px',
        status: '100px',
        user: '110px',
        location: '100px',
        action: '60px'
    };
    sidebar: number;
    display: boolean;
    index: number;
    id: any;

    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    /*@ViewChild('viewSaleOrderPrint') viewSaleOrderPrint: PrintSaleOrderComponent;*/
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    constructor(injector: Injector,
        private _saleOrderService: SaleOrderServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private cdref: ChangeDetectorRef,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("SaleOrders") + this.corarlApp);
    }
    cache: any;

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.filter = new GetSaleOrderListInput();
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();

        this.initPaginatorFromCache();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [5];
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

    printInvoice(id: string) {
        this.primengTableHelper.isLoading = true;
        this.entity.id = id;
        this._saleOrderService.print(this.entity).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                /*this.viewSaleOrderPrint.show(filePath);*/
                this.showPreview(filePath);
            });
    }

    pdf(id: string) {
        this.primengTableHelper.isLoading = true;
        this.entity.id = id;
        this._saleOrderService.print(this.entity).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                let fileName = "Order_" + moment().format("YYYY-MM-DD-HH-mm-ss") + ".pdf";
                this.downloadPdf(filePath, fileName);
            });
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
        this.filter.customerTypes = cache.customerTypes;
        this.filter.users = cache.users;
        this.status = cache.journalStatus;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.filter.items = cache.ItemList;
        this.filter.deliveryStatuses = cache.deliveryStatuses;
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.locations = cache.locations;
        this.filterSaction.updateModel("locations", this.filter.locations);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("customerList", this.filter.customers);
        this.filterSaction.updateModel("customerTypes", this.filter.customerTypes);
        this.filterSaction.updateModel("deliveryStatuses", this.filter.deliveryStatuses);

        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();

        let deliveryStatus = this.filter.deliveryStatuses ? this.filter.deliveryStatuses.map(t => +t) : [];

        this._saleOrderService.getList(
            this.filter.customerTypes,
            this.filter.customers,
            this.filter.items,
            this.filter.fromDate,
            this.filter.toDate,
            this.status,
            this.filter.users,
            this.filter.locations,
            deliveryStatus,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();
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
                    this._saleOrderService.updateStatusToVoid(this.entity).subscribe((result) => {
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
                    this._saleOrderService.updateStatusToDraft(this.entity).subscribe((result) => {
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
                    this._saleOrderService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].statusCode = 2;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateInventoryStatus(params: any, index: number): void {
        this.message.confirm(
            this.l('UpdateInventoryStatusWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._saleOrderService.updateInventoryStatus(this.entity).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.getLists();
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
        this._saleOrderService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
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
                    this._saleOrderService.updateStatusToClose(this.entity).subscribe((result) => {
                        //this.primengDatatableHelper.records[index].statusCode = 2;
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
        this.filter.users = params.users;
        this.filter.filter = params.filter;
        this.filter.locations = params.locations;
        this.filter.customers = params.customerList;
        this.filter.customerTypes = params.customerTypes;
        this.fromFilterSubmit = true;
        this.filter.deliveryStatuses = params.deliveryStatuses;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getLists();
    }

    showInvoiceDetail(order: SaleOrderGetListOutput) {
        let modalRef = this.modalService.show(
            ViewSaleOrderInvoicePopupComponent,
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
