import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemServiceProxy, EntityDtoOfGuid, CreateOrUpdateCache, CacheServiceProxy, GetItemListInput, ItemPriceServiceProxy, GetItemPriceInput } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterSactionComponent, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { ImportExcelItemComponent } from '@app/main/items/import-excel.component';
import { Title } from '@angular/platform-browser';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { CreateItemPriceModalComponent } from './create-price-modal.component';
import { EditItemPriceModalComponent } from './edit-price-modal.component';

@Component({
    selector: 'app-item-price',
    templateUrl: './item-price.component.html',
    styleUrls: ['./item-price.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemPriceComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('createModal') createModal: CreateItemPriceModalComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "item-list-price";

  
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemPrices.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemPrices.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemPrices.delete);
    canViewItem: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.get);
    filter: GetItemPriceInput;
    entity: EntityDtoOfGuid;
    displayStatus: boolean = true;
    displayItemTypeFilter: boolean = true;
    displayPurchaseAccountFilter: boolean = true;
    displaySaleAccountFilter: boolean = true;
    displayInventoryAccountFilter: boolean = true;
    displayPropertyFilter: boolean = true;
    indexPage: number = 0;
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;

    constructor(injector: Injector,
        private _itemPriceService: ItemPriceServiceProxy,
        private _cacheServiceAPI: CacheServiceProxy,
        private _cacheService: CacheService,
        private titleService: Title,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("ItemPrice") + this.corarlApp);
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetItemPriceInput();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.createOrUpdateCache = new CreateOrUpdateCache();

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

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.setMinHeightTable();
    }

   getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.refreshList(event, isLoadMore);
        } else {
            this.refreshList(event, isLoadMore);
        }
    }

    filterSubmit(params: IOptionFilter): void {
        console.log(params);
        this.filter.filter = params.filter;
        //this.filter.properties = params.properties;
        this.filter.items = params.ItemList;
        this.filter.curencys = [];//[params.currency];       
        this.primengTableHelper.isLoading = true;
        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
               
        this.getLists();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
       

        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("items", this.filter.items);
        this.filterSaction.updateModel("currency", this.filter.curencys);
    }

    private refreshList(event?: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();
        this._itemPriceService.getList(this.filter.items,
            this.filter.curencys,
            this.filter.locations,
            this.filter.saleTypes,
            this.filter.customerTypes,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)).subscribe((result) => {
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


    delete(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._itemPriceService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.paginator.changePage(this.paginator.getPage());
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

  
}
