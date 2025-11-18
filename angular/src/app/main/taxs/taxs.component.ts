import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { CreateTaxModalComponent } from './create-tax-modal.component';
import { EditTaxModalComponent } from './edit-tax-modal.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { TaxServiceProxy, EntityDtoOfInt64, GetTaxListInput, CreateOrUpdateCache, CacheServiceProxy } from '@shared/service-proxies/service-proxies';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/primeng';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';

@Component({
    selector: 'app-tax',
    templateUrl: './taxs.component.html',
    animations: [appModuleAnimation()]
})
export class TaxsComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    @ViewChild('createTaxModal') createTaxModal: CreateTaxModalComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('editTaxModal') editTaxModal: EditTaxModalComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    createOrUpdateCache: CreateOrUpdateCache;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    filter: GetTaxListInput;
    displayStatus: boolean = true;
    numberPageSize: number = 0;
    canCreateTax: boolean = this.permission.isGranted(PermissionName.tenant.setup.tax.create);
    canEditTax: boolean = this.permission.isGranted(PermissionName.tenant.setup.tax.update);
    canDeleteTax: boolean = this.permission.isGranted(PermissionName.tenant.setup.tax.delete);
    canDisableTax: boolean = this.permission.isGranted(PermissionName.tenant.setup.tax.disable);
    canEnableTax: boolean = this.permission.isGranted(PermissionName.tenant.setup.tax.enable);
    cacheName = 'tax';
    isActive: boolean = true;
    filterText: any;

    tableWidth = {
        no: '40px',
        taxName: '200px',
        taxRate: '180px',
        status: '100px',
        action: '50px'
    };
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;

    constructor(injector: Injector,
        private _taxService: TaxServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,
        private _cacheServiceAPI: CacheServiceProxy,
       
    ) {
        super(injector);
        this.titleService.setTitle(this.l("Taxs") + this.corarlApp);
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.filter = new GetTaxListInput();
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
      //  this.filter = new GetTaxListInput();
        this.cdref.detectChanges();
    }
   
    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.refreshList(event, isLoadMore);
        } else {
            this.refreshList(event, isLoadMore);
        }
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";       
        this.filter.isActive = cache.isActive;

        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);     
    }


    private refreshList(event: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();
        this._taxService.getList(           
            this.filter.isActive,         
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe((result) => {
            this.numberPageSize = this.primengTableHelper.getSkipCount(this.paginator, event);
            //this.model = result.items;
            this.primengTableHelper.records = result.items.map(x => {
                x.taxRate = x.taxRate * 100;
                return x;
            });
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.records = result.items;
            this.display = false;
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

    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    // create new popup
    createNewTax(): void {
        this.createTaxModal.show();
    }

    editTax(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editTaxModal.show(copyParams);
    }

    enableTax(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.taxName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._taxService.enable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    disableTax(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.taxName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._taxService.disable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    removeTax(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._taxService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.getLists();
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }
    
    filterSubmit(params: any): void {
        this.filter.isActive = params.isActive;
        this.filter.filter = params.filter;      
        this.primengTableHelper.isLoading = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getLists();
    }

}
