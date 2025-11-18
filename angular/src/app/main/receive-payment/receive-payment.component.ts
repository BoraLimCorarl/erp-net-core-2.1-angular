import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { DataTable } from 'primeng/components/datatable/datatable';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { EntityDtoOfGuid, ReceivePaymentServiceProxy, GetLIstReceivePaymentInput, CreateOrUpdateCache, CacheServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, Status20, GetListDeleteInput, Status18, Status19 } from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import { NguCarousel, NguCarouselConfig } from '@ngu/carousel';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { AppConsts } from '@shared/AppConsts';
@Component({
    selector: 'app-receive-payment',
    templateUrl: './receive-payment.component.html',
    styleUrls: ['./receive-payment.component.css'],
    animations: [appModuleAnimation()]
})
export class ReceivePaymentComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    displayAccountFilter = true;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "receive-payment";
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filter: GetLIstReceivePaymentInput;
    displayStatus: boolean = true;
    displayJournalStatus: boolean = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    displayBillFilter = true;
    entity: EntityDtoOfGuid;
    displayReceiveFilter = true;
    displayCustomerFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    status = Array<Status19>();
    indexPage: number = 0;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToPublish);
    canDeleteVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.canDeleteVoid);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.canViewAccount);
    canDeleteMulti: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.multiDelete);
    canExport : boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.exportExcel);
    summary = [];
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    public carouselTile: NguCarouselConfig;
    selectDefaultDateName: string = "thisMonth";
    fromFilterSubmit: any;
    sidebar: number;
    display: boolean;
    show: boolean;
    isMultiDelete: boolean;
    allSelected: boolean;
    itemToDelete: any;
    tableWidth = {
        no: '40px',
        date: '100px',
        transactionNo: '160px',
        partner: '160px',
        total: '120px',
        status: '100px',
        user: '100px',
        location: '100px',
        action: '60px'
    };
    id: any;
    index: number;
    cache: any;

    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    constructor(injector: Injector,
        private _receivePaymentService: ReceivePaymentServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService: LockServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("ReceivePayments") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.setMinHeightTable();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetLIstReceivePaymentInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.carouselTile = {
            grid: { xs: 1, sm: 3, md: 3, lg: 5, all: 0 },
            slide: 2,
            speed: 400,
            animation: 'lazy',
            point: {
                visible: true,
                //  pointStyles: '.ngucarouselPoint {display: none; }'
            },
            load: 2,
            touch: true,
            easing: 'ease'
        }

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [8, 13];
    }

    initPaginatorFromCache() {
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.paginator.rows = this.cache.paginator.rows;
            this.paginator.first = this.cache.paginator.first;
            this.primengTableHelper.defaultRecordsCountPerPage = this.cache.paginator.rows;
        }
    }


    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.cache = this._cacheService.getCache(this.cacheName);
        this.filter.usePagination = true;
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
        this.filter.accounts = cache.inventoryAccount;
        this.filter.invoiceId = cache.invoiceList;
        this.status = cache.journalStatus;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.locations = cache.locations;
        this.filterSaction.updateModel("locations", this.filter.locations);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("customerList", this.filter.customers);
        this.filterSaction.updateModel("customerTypes", this.filter.customerTypes);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("invoiceList", this.filter.invoiceId);
        this.filterSaction.updateModel("users", this.filter.users);

        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
    }

    customerValue(params: Array<any>): string {
        let customerName = "";
        for (let i = 0; i <= params.length; i++) {
            if (i >= 1) {
                customerName += params[i] ? params[i].customerName : "";
                if (i < params.length) {
                    customerName += ", ";
                }
            }

        }
        return customerName;
    }


    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._receivePaymentService.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.customers,
            this.filter.customerTypes,
            this.filter.invoiceId,
            this.filter.accounts,
            this.status,
            this.filter.locations,
            this.filter.users,
            true,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
            this.summary = result.items.length > 0 ? result.items[0].balanceSummaryReceicePayment : [];
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items.length > 0 ? result.items[0].receivePaymentList : [];
            this.itemToDelete = this.primengTableHelper.records;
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

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.status = params.journalStatus;
        this.filter.filter = params.filter;
        this.filter.users = params.users;
        this.filter.locations = params.locations;
        this.filter.customers = params.customerList;
        this.filter.customerTypes = params.customerTypes;
        this.filter.accounts = params.inventoryAccount;
        this.filter.invoiceId = params.invoiceList;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    public updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._receivePaymentService.updateStatusToDraft(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 1;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    public updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._receivePaymentService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 1;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    public updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._receivePaymentService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 3;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.journalNo;
        this.index = index;
        this.confirmModal.show(params);
    }

    removeData() {
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._receivePaymentService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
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
        //validate lock  

        if (this.isMultiDelete) {
            this.multiDelete(this.isMultiDelete);

        } else {
            if (this.itemListsLock) {
                for (let lock of this.itemListsLock) {
                    let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                    let orderDate = moment(params.paymentDate);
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

    }
    confirmPassword(event?: number) {
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];
        this.isConfirm = false;
    }

    multiDelete(param: boolean) {
        if (param) {
            var input = new GetListDeleteInput;
            input.ids = this.itemToDelete.filter(f => f.isDelete).map(x => {
                return x.id
            });
            if (input.ids.length > 0) {
                this._receivePaymentService.multiDelete(input)
                    .pipe(finalize(() => this.isMultiDelete = false))
                    .subscribe(() => {
                        this.getLists();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
            }
            else {
                this.isMultiDelete = false;
            }
        } else {
            this.isMultiDelete = true;
        }

    }

    checkAll(action: boolean) {
        if (action && this.itemToDelete.length > 0) {
            this.itemToDelete = this.itemToDelete.map(x => {
                x.isDelete = true;
                return x;
            });
            this.primengTableHelper.records = this.primengTableHelper.records.map(x => {
                x.isDelete = true;
                return x;
            });
        }
        else if (!action && this.itemToDelete.length > 0) {
            this.itemToDelete = this.itemToDelete.map(x => {
                x.isDelete = false;
                return x;
            });
            this.primengTableHelper.records = this.primengTableHelper.records.map(x => {
                x.isDelete = false;
                return x;
            });
        }
    }
    check() {
        var orginalCount = this.itemToDelete.length;
        var isDeleteCount = this.itemToDelete.filter(f => f.isDelete).map(x => { return x.id }).length;
        if (orginalCount == isDeleteCount) this.allSelected = true;
        if (orginalCount != isDeleteCount) this.allSelected = false;

    }

    confirmDelete(param): void {
        var input = new GetListDeleteInput;
        input.ids = this.itemToDelete.filter(f => f.isDelete).map(x => {
            return x.id
        });
        if (param && input.ids.length > 0) {
            this.confirmModal.show();
        }
        else {
            this.multiDelete(param);
        }
    }

    exportExcel() {
        this.primengTableHelper.isLoading = true;
        this.filter.usePagination = false;
        this._receivePaymentService.exportExcelReceivePayment(this.filter)
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);            
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

}
