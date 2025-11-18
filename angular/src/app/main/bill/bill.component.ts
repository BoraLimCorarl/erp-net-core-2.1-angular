import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, BillServiceProxy,
    GetListBillInput,
    VendorCreditServiceProxy,
    Type, PaidStatus, PagedResultDtoOfBillHeader, CreateOrUpdateCache, CacheServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CarlEntityDto, Status3, GetListDeleteInput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { NguCarousel, NguCarouselConfig } from '@ngu/carousel';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ImportExcelBillComponent } from '@app/main/bill/import-excel.component';
import { AppConsts } from '@shared/AppConsts';
import { ImportExcelVendorCreditComponent } from '@app/main/vendor-credits/import-excel.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BillInvoiceSettingModalComponent } from './setting/bill-invoice-setting-modal.component';
import { ImportExcelBillItemComponent } from './import-excel-bill-item.component';


@Component({
    selector: 'app-bill',
    templateUrl: './bill.component.html',
    styleUrls: ['./bill.component.css'],
    animations: [appModuleAnimation()]
})
export class BillComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('uploadModal') uploadModal: ImportExcelBillComponent;
    @ViewChild('uploadItemModal') uploadItemModal: ImportExcelBillItemComponent;
    @ViewChild('uploadModalVendorCredit') uploadModalVenoderCredit: ImportExcelVendorCreditComponent;
    @ViewChild('billInvoiceSettingModal') billInvoiceSettingModal: BillInvoiceSettingModalComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "bill";
    filter: GetListBillInput;
    displayDateFilter: boolean = true;
    show: boolean;
    displayItemFilter = true;
    displayListForBill = true;
    entity: EntityDtoOfGuid;
    displayJournalType = true;
    displayPaidStatusFilter = true;
    type: Type[];
    paidStatus: PaidStatus[] = [1, 2];//default pending and partial
    displayVendorFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    displayAccountFilter = true;
    status = Array<Status3>();
    indexPage: number = 0;
    canPayBill: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.create);
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.updateToPublish);
    canCreatePaybill = this.permission.isGranted(PermissionName.tenant.vendors.payBill.create);
    canCreateVendorCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.create);
    canCleanRounding: boolean = this.permission.isGranted(PermissionName.tenant.cleanRounding);
    canSetting: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.setting);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canViewAccount);
    canDeleteMulti: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canDeleteMulti);

    canImport: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.import);
    canImportVendorCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.importVendorCredit)
    model: PagedResultDtoOfBillHeader;
    selectDefaultDateName: string = "thisMonth";
    summary = [];
    isMultiDelete = false;
    itemToDelete: any;
    allSelected: boolean = false;
    public carouselTile: NguCarouselConfig;
    //table col size
    noWidth = 40;
    dateWidth = 120;
    typeWidth = 120;
    transactionWidth = 150;
    vendorWidth = 130;
    totalWidth = 110;
    openBalanceWidth = 140;
    locationWidth = 100;
    dueDateWidth = 120;
    paidStatusWidth = 130;
    receiveStatusWidth = 140;
    statusWidth = 120;
    user = 110;
    actionWidth = 60;
    fromFilterSubmit: any;
    id: any;
    index: number;
    typeCode: any;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    sidebar: number;
    display: boolean;
    cache: any;

    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    constructor(injector: Injector,
        private _billService: BillServiceProxy,
        private titleService: Title,
        private _vendorCreditService: VendorCreditServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService: LockServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("Bills") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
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
        this.filter = new GetListBillInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.type = new Array<Type>();
        this.model = new PagedResultDtoOfBillHeader();
        this.carouselTile = {
            grid: { xs: 1, sm: 3, md: 3, lg: 5, all: 0 },
            slide: 4,
            speed: 400,
            animation: 'lazy',
            point: {
                visible: true,
                //pointStyles: '.ngucarouselPoint {display: none; }'
            },
            load: 1,
            touch: true,
            easing: 'ease'
        }

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [3];
    }

    reload() {
        window.location.reload();
    }

    showSetting() {
        this.billInvoiceSettingModal.show(1);
    }

    initPaginatorFromCache() {
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.paginator.rows = this.cache.paginator.rows;
            this.paginator.first = this.cache.paginator.first;
            this.primengTableHelper.defaultRecordsCountPerPage = this.cache.paginator.rows;
        }
    }

    importExcel() {
        this.uploadModal.show();
    }

    importExcelBillItems() {
        this.uploadItemModal.show();
    }

    importExcelVendorCredit() {
        this.uploadModalVenoderCredit.show();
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


    private setDefaultValue(cache: any, IsFromCache: boolean) {

        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.vendors = cache.vendorList;
        this.filter.accounts = cache.inventoryAccount;
        this.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.filter.type = cache.journalType;
        this.type = cache.journalType;
        this.paidStatus = cache.paidStatus;
        this.filter.locations = cache.locations;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.vendorTypes = cache.vendorTypes;
        this.filter.users = cache.users;
        this.filter.classIds = cache.classes;

        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("locations", this.filter.locations);
        this.filterSaction.updateModel("classes", this.filter.classIds);
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("vendorTypes", this.filter.vendorTypes);
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("paidStatus", this.paidStatus);
        this.filterSaction.updateModel("journalType", this.filter.type);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));

        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }

    }



    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();

        this._billService.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.items,
            this.filter.vendors,
            this.paidStatus,
            this.filter.users,
            this.filter.accounts,
            this.status,
            this.type,
            this.filter.locations,
            this.filter.vendorTypes,
            this.filter.classIds,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        )
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.summary = result.items.length > 0 ? result.items[0].balanceSummary : [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.records = result.items.length > 0 ? result.items[0].billList : [];
                this.display = false;
                this.itemToDelete = this.primengTableHelper.records;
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


    // updateToDraft(params: any, index: number): void {
    //     this.message.confirm(
    //         this.l('DraftWarningMessage', params.journalNo),
    //         (isConfirmed) => {
    //             if (isConfirmed) {
    //                 this.entity.id = params.id;
    //                 if (params.typeCode == 5) {
    //                     this._vendorCreditService.updateStatusToDraft(this.entity).subscribe((result) => {
    //                         this.getLists();
    //                         this.notify.info(this.l('SavedSuccessfully'));
    //                     });
    //                 } else {
    //                     this._billService.updateStatusToDraft(this.entity).subscribe((result) => {
    //                         this.getLists();
    //                         this.notify.info(this.l('SavedSuccessfully'));
    //                     });
    //                 }
    //             }
    //         }
    //     );
    // }

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.typeCode == 5) {
                        this._vendorCreditService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._billService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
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
                    if (params.typeCode == 5) {
                        this._vendorCreditService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._billService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                }
            }
        );
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.index = index;
        this.type = params.type;
        this.typeCode = params.typeCode;
        this.transactionNo = params.journalNo;
        this.confirmModal.show(params);
    }

    cleanRounding(params: any): void {
        if (params == undefined || params.typeCode != 2) return;

        this.message.confirm(
            this.l('CleanRoundingWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    let input = new CarlEntityDto();
                    input.id = params.id;
                    this.primengTableHelper.showLoadingIndicator();
                    this._billService.cleanRoundingPaidStatus(input)
                        .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                        .subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });

                }
            }
        );
    }

    cleanRoundingVendorCredit(params: any): void {
        if (params == undefined || params.typeCode == 2) return;

        this.message.confirm(
            this.l('CleanRoundingWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    let input = new CarlEntityDto();
                    input.id = params.id;
                    this.primengTableHelper.showLoadingIndicator();
                    this._vendorCreditService.cleanRoundingPaidStatus(input)
                        .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                        .subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });

                }
            }
        );

    }

    removeData() {
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        if (this.typeCode == 5) {
            this._vendorCreditService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.getLists();
                    this.paginator.changePage(this.paginator.getPage());
                });
        } else {
            this._billService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.getLists();
                    this.paginator.changePage(this.paginator.getPage());
                });
        }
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
        }
        else {
            //validate lock     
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
        this.filter.items = params.ItemList;
        this.status = params.journalStatus;
        this.filter.users = params.users;
        this.filter.filter = params.filter;
        this.filter.locations = params.locations;
        this.filter.vendors = params.vendorList;
        this.filter.vendorTypes = params.vendorTypes;
        this.paidStatus = params.paidStatus ? params.paidStatus : this.paidStatus;
        this.type = params.journalType;
        this.filter.accounts = params.inventoryAccount;
        this.fromFilterSubmit = true;
        this.filter.classIds = params.classes;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    multiDelete(param: boolean) {
        if (param) {
            var input = new GetListDeleteInput;
            input.ids = this.itemToDelete.filter(f => f.isDelete).map(x => {
                return x.id
            });
            if (input.ids.length > 0) {
                this._billService.multiDelete(input)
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
