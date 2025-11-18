import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Table } from 'primeng/components/table/table';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { EntityDtoOfGuid, PayBillServiceProxy, GetListPayBillInput, CreateOrUpdateCache, CacheServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, Status14, GetListDeleteInput, Status13, Status12 } from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import { NguCarousel, NguCarouselConfig } from '@ngu/carousel';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { element } from '@angular/core/src/render3/instructions';
@Component({
    selector: 'app-pay-bill',
    templateUrl: './pay-bill.component.html',
    styleUrls: ['./pay-bill.component.css'],
    animations: [appModuleAnimation()]
})
export class PayBillComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "pay-bill";
    filter: GetListPayBillInput;
    displayStatus: boolean = true;
    displayJournalStatus: boolean = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    entity: EntityDtoOfGuid;
    displayAccountFilter = true;
    tableWidth = {
        no: '40px',
        date: '100px',
        transactionNo: '160px',
        partner: '140px',
        location: '100px',
        total: '100px',
        status: '100px',
        action: '60px',
        user: '100px'
    };
    show: boolean;
    displayReceiveFilter = true;
    displayVendorFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    status = Array<Status14>();
    indexPage: number = 0;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToPublish);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.canViewAccount);
    canDeleteMulti: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.multiDelete)
    summary = [];
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    public carouselTile: NguCarouselConfig;
    selectDefaultDateName: string = "thisMonth";
    fromFilterSubmit: any;
    index: number;
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;
    isMultiDelete: boolean;
    allSelected: boolean;
    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    itemToDelete: any;
    constructor(injector: Injector, private _payBillService: PayBillServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService: LockServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("PayBills") + this.corarlApp);
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListPayBillInput();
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
                //pointStyles: '.ngucarouselPoint {display: none; }'
            },
            load: 2,
            touch: true,
            easing: 'ease'
        }

        this.initPaginatorFromCache();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [4, 13];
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
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
        this.getLockTransaction();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.setMinHeightTable();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.vendors = cache.vendorList;
        this.filter.accounts = cache.inventoryAccount;
        this.filter.billIds = cache.billList;
        this.filter.users = cache.users;
        this.status = cache.journalStatus;

        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.locations = cache.locations;
        this.filter.vendorTypes = cache.vendorTypes;
        this.filterSaction.updateModel("locations", this.filter.locations);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("billList", this.filter.billIds);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        this.filterSaction.updateModel("vendorTypes", this.filter.vendorTypes);
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }

    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._payBillService.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.vendors,
            this.filter.billIds,
            this.filter.users,
            this.filter.accounts,
            this.status,
            this.filter.locations,
            this.filter.vendorTypes,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
            this.summary = result.items.length > 0 ? result.items[0].balanceSummary : [];
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items.length > 0 ? result.items[0].payBillList : [];
            this.itemToDelete = this.primengTableHelper.records;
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

    vendorValue(params: Array<any>): string {
        let vendorName = "";
        for (let i = 0; i <= params.length; i++) {
            if (i >= 1) {
                vendorName += params[i] ? params[i].vendorName : "";
                if (i < params.length) {
                    vendorName += ", ";
                }
            }

        }
        return vendorName;
    }

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.status = params.journalStatus;
        this.filter.filter = params.filter;
        this.filter.vendors = params.vendorList;
        this.filter.billIds = params.billList;
        this.filter.locations = params.locations;
        this.filter.users = params.users;
        this.filter.accounts = params.inventoryAccount;
        this.fromFilterSubmit = true;
        this.filter.vendorTypes = params.vendorTypes;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._payBillService.updateStatusToDraft(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 1;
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
                    this._payBillService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 2;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }


    updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._payBillService.updateStatusToVoid(this.entity).subscribe((result) => {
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
        this._payBillService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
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

        if (this.isMultiDelete) {
            this.multiDelete(this.isMultiDelete);
        } else {
            //validate lock  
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
        if (this.isMultiDelete) {
            this.multiDelete(this.isMultiDelete);
        } else {
            this.removeData();
        }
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
                this._payBillService.multiDelete(input)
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

}
