import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { TransactionTypeAppSeviceServiceProxy, GetTransactionTypeListInput, EntityDtoOfInt64, CreateOrUpdateCache, CacheServiceProxy } from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';

import { CreateTransactionSaletypeModalComponent } from './create-transaction-sale-type-modal.component';
import { EditTransactionSaleTypeModalComponent } from './edit-transaction-sale-type-modal.component';
import { Title } from '@angular/platform-browser';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';

@Component({
    selector: 'transaction-sale-type',
    templateUrl: './transaction-sale-type.component.html',
    styleUrls: ['./transaction-sale-type.component.css'],
    animations: [appModuleAnimation()]
})
export class TransactionSaleTypeComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = 'class';
    numberPageSize: number = 0;
    @ViewChild('createTransactionTypeModal') createTransactionTypeModal: CreateTransactionSaletypeModalComponent;
    @ViewChild('editTransactionTypeModal') editTransactionTypeModal: EditTransactionSaleTypeModalComponent;

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.transactionTypes.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.transactionTypes.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.transactionTypes.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.setup.transactionTypes.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.setup.transactionTypes.enable);
    sidebar: number;
    display: boolean;
    filter: GetTransactionTypeListInput;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    id: any;
    cache: any;

    constructor(injector: Injector,
        private _transactionTypeService: TransactionTypeAppSeviceServiceProxy,
        private titleService: Title, private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("TransactionType") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }
    ngOnInit() {
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetTransactionTypeListInput();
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
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.isActive = cache.isActive;
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();
        this._transactionTypeService.getList(
            this.filter.isActive,
            true,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe(result => {
            this.numberPageSize = this.primengTableHelper.getSkipCount(this.paginator, event);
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


    private reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    // create new popup
    private createNew(): void {
        this.createTransactionTypeModal.show();
    }

    private edit(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editTransactionTypeModal.show(copyParams);
    }

    private enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.transactionTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._transactionTypeService.enable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    private disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.transactionTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._transactionTypeService.disable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    remove(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._transactionTypeService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.getLists();
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

    filterSubmit(params: any): void {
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
