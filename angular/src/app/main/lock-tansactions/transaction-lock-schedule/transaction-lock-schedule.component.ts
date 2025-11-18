import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { TransactionLockScheduleServiceProxy, GetTransactionLockScheduleListInput, EntityDtoOfInt64, CreateOrUpdateCache, CacheServiceProxy } from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';

import { CreateLockScheduleModalComponent } from './create-lock-schedule-modal.component';
import { EditLockScheduleModalComponent } from './edit-lock-schedule-modal.component';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import { FilterSactionComponent, FilterOption } from '@app/main/shared/filter-saction.component';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '../../../shared/common/custom/confirm-popup.component';
@Component({
    selector: 'app-transaction-lock-schedule',
    templateUrl: './transaction-lock-schedule.component.html',
    animations: [appModuleAnimation()]
})
export class TransactionLockScheduleComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;

    @ViewChild('createLockScheduleModal') createLockScheduleModal: CreateLockScheduleModalComponent;
    @ViewChild('editLockScheduleModal') editLockScheduleModal: EditLockScheduleModalComponent;

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    cacheName = 'permissionLock';
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.accounting.lockTransaction.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.accounting.lockTransaction.create);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.accounting.lockTransaction.create);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.accounting.lockTransaction.create);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.accounting.lockTransaction.create);
    numberPageSize: number = 0;
    filter: GetTransactionLockScheduleListInput;
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;

    constructor(injector: Injector,
        private _permissionLockService: TransactionLockScheduleServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("Lots") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetTransactionLockScheduleListInput();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;

        this.initPaginatorFromCache();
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
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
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
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.isActive = cache.isActive;
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
    }

    private initList(event, isLoadMore = false) {
        this.onResize(undefined);
        this.primengTableHelper.showLoadingIndicator();

        let input = new GetTransactionLockScheduleListInput();
        input.sorting = this.primengTableHelper.getSorting(this.dataTable);
        input.filter = this.filter.filter;
        input.isActive = this.filter.isActive;
        input.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        input.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);

        this._permissionLockService.getList(input).subscribe(result => {

            this.numberPageSize = this.primengTableHelper.getSkipCount(this.paginator, event);

            result.items.map(s => {
                let title = "";
                let index = 0;
                s.transactionLockScheduleItems.map(i => {
                    if (index > 0) title += ", ";
                    title += i.transactionLockTypeName;                    
                    index++;
                })

                s['title'] = title;
            });

            this.primengTableHelper.records = result.items;

            this.display = false;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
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


    private reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    // create new popup
    private createNew(): void {
        this.createLockScheduleModal.show();
    }

    edit(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editLockScheduleModal.show(copyParams);
    }

    enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.lotName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._permissionLockService.enable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.lotName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._permissionLockService.disable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    remove(params: any): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._permissionLockService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.getLists();
                this.paginator.changePage(this.paginator.getPage());
            });
    }


    filterSubmit(params: FilterOption): void {
        this.filter.filter = params.filter;
        this.filter.isActive = params.isActive;
        this.primengTableHelper.isLoading = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }
}
