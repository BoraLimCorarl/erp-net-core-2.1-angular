import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';

import { VendorServiceProxy, VendorGetListOutPut, GetVendorListInput, EntityDtoOfGuid, CacheServiceProxy, CreateOrUpdateCache } from '@shared/service-proxies/service-proxies';
import { CreateVendorModalComponent } from './create-modal.component';
import { EditVendorModalComponent } from './edit-modal.component';
import { ViewVendorModalComponent } from './view-modal.component';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { VendorImportExcelComponent } from '@app/main/vendors/vendor-import-excel/vendor-import-excel.component';

import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
@Component({
    selector: 'app-vendors',
    templateUrl: './vendors.component.html',
    styleUrls: ['./vendors.component.css'],
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})
export class VendorsComponent extends AppComponentBase implements OnInit, AfterContentChecked  {

    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('uploadModal') uploadModal: VendorImportExcelComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "vendor";
    indexSkipCount: number = 0;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('createVendorModal') createVendorModal : CreateVendorModalComponent;
    @ViewChild('editVendorModal') editVendorModal: EditVendorModalComponent;
    @ViewChild('viewVendorModal') viewVendorModal: ViewVendorModalComponent;
    displayStatus: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendors.create)  || this.permission.isGranted(PermissionName.tenant.vendors.vendor.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendors.update)   || this.permission.isGranted(PermissionName.tenant.vendors.vendor.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendors.delete)  || this.permission.isGranted(PermissionName.tenant.vendors.vendor.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendors.disable)  || this.permission.isGranted(PermissionName.tenant.vendors.vendor.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendors.enable)  || this.permission.isGranted(PermissionName.tenant.vendors.vendor.enable);
    canImportExcel: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendors.importExcel)   || this.permission.isGranted(PermissionName.tenant.vendors.vendor.importExcel);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendors.exportExcel)   || this.permission.isGranted(PermissionName.tenant.vendors.vendor.exportExcel);
    canCreateVendorType: boolean = this.permission.isGranted(PermissionName.tenant.setup.vendorTypes.create);
    filter: GetVendorListInput;
    numberPageSize: number = 0;
    sidebar: number;
    display: boolean;
    cache: any;

    tableWidth = {
        no: '40px',
        vendorCode: '160px',
        vendorName: '200px',
        accountName: '150px',
        email: '160px',
        phoneNumber: '160px',
        status: '100px',
        action: '60px'
    };
    id: any;

    constructor(injector: Injector,
        private _vendorService: VendorServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("Vendors") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }
    ngOnInit() {
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetVendorListInput();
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
    private reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }
    
    getList(event?: LazyLoadEvent, isLoadMore = false): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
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
        this.filter.vendorTypes = cache.vendorTypes;
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
        this.filterSaction.updateModel("vendorTypes", this.filter.vendorTypes);
    }

    exportExcel() {
        this.primengTableHelper.isLoading = true;
        this._vendorService.exportExcel()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }
    importExcel() {
        this.uploadModal.show();
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._vendorService.getList(
            this.filter.isActive,
            true,
            this.filter.locations,
            this.filter.vendorTypes,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.isLoading = false)).subscribe((result) => {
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
    
    private createNewVendor(): void {
        this.createVendorModal.show();
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._vendorService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.reloadPage();
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

    private edit(id: string): void {
        this.editVendorModal.show(id);
    }

    private view(id: string): void {
        this.viewVendorModal.show(id);
    }

    private enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.vendorName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._vendorService.enable(data).subscribe((result) => {
                        this.reloadPage();
                    });
                }
            }
        );
    }

    private disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.vendorName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._vendorService.disable(data).subscribe((result) => {
                        this.reloadPage();
                    });
                }
            }
        );
    }

    filterSubmit(params: any): void {
        this.filter.isActive = params.isActive;
        this.filter.filter = params.filter;
        this.primengTableHelper.isLoading = true;
        this.filter.vendorTypes = params.vendorTypes;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getList();
    }

}
