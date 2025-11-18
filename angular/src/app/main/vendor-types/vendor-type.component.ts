import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { GetClassListInput, EntityDtoOfInt64, CreateOrUpdateCache, CacheServiceProxy, VendorTypeServiceProxy } from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Title } from '@angular/platform-browser';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { CreatevendorTypeModalComponent } from '@app/main/vendor-types/create-vendor-type-modal.component';
import { EditVendorTypeModalComponent } from '@app/main/vendor-types/edit-vedor-type-modal.component';

@Component({
    selector: 'vendor-type',
    templateUrl: './vendor-type.component.html',   
    animations: [appModuleAnimation()]
})
export class VendorTypeComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = 'class';
    numberPageSize: number = 0;
    @ViewChild('createVendorTypeModal') createVendorTypeModal: CreatevendorTypeModalComponent;
    @ViewChild('editVendorTypeModal') editVendorTypeModal: EditVendorTypeModalComponent;

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    canCreateVendor: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendorTypes.create);
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendorTypes.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendorTypes.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendorTypes.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendorTypes.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendorTypes.enable);
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    filter: GetClassListInput;
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;

    constructor(injector: Injector,
        private _vendorTypeService: VendorTypeServiceProxy,
        private titleService: Title, private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("VendorType") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }
    ngOnInit() {
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetClassListInput();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;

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
        this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();
        this._vendorTypeService.getList(
            this.filter.isActive,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe(result => {
            this.numberPageSize = this.primengTableHelper.getSkipCount(this.paginator, event);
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
        this.createVendorTypeModal.show();
    }

    private edit(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editVendorTypeModal.show(copyParams);
    }

    private enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.vendorTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._vendorTypeService.enable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    private disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.vendorTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._vendorTypeService.disable(data).subscribe((result) => {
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
        this._vendorTypeService.delete(this.id)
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
