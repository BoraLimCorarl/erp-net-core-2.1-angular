import {
    Component, OnInit, Injector, ViewChild,
    ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener, Input
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';

import {
    CustomerServiceProxy, GetCustomerListInput, EntityDtoOfGuid, CreateOrUpdateCache, CacheServiceProxy
} from '@shared/service-proxies/service-proxies';
import { FilterSactionComponent, FilterOption } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { finalize } from 'rxjs/operators';
import { CustomerImportExcelComponent } from '@app/main/customers/customer-import-excel/customer-import-excel.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { CreateCustomerPOSComponent } from '../create-customer/create.component';
import { EditCustomerPOSComponent } from '../edit-customer/edit.component';

@Component({
  selector: 'app-customer-pos',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.css'],
  encapsulation: ViewEncapsulation.None,
  animations: [appModuleAnimation()]
})
export class CustomersPOSComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "customer";
    @ViewChild('uploadModal') uploadModal: CustomerImportExcelComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('createModal') createCustomerModal: CreateCustomerPOSComponent;
    @ViewChild('editCustomerModal') editCustomerModal: EditCustomerPOSComponent;
    @Input() locationId: number;    
    displayStatus: boolean = true;
    dispayCustomerType: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.pos.createCustomer);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.pos.updateCustomer);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.pos.deleteCustomer);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.pos.disableCustomer);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.pos.enableCustomer);
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    filter: GetCustomerListInput;
    indexPage: number = 0;
    tableWidth = {
        no: '40px',
        customerCode: '160px',
        customerName: '200px',
        accountName: '150px',
        email: '160px',
        phoneNumber: '160px',
        status: '100px',
        action: '60px'
    };
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;
    
    constructor(injector: Injector,
        private _customerService: CustomerServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("Customers") + this.corarlApp);
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }
    ngOnInit() {
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetCustomerListInput();

        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 40;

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

    private reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    getList(event?: LazyLoadEvent, isLoadMore = false): void {
        this.cache = this._cacheService.getCache(this.cacheName);
        this.primengTableHelper.showLoadingIndicator();
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 40;
        this.setMinHeightTable();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.customerTypes = cache.customerTypes;     
        this.filter.isActive = cache.isActive;     
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("customerTypes", this.filter.customerTypes );
        this.filterSaction.updateModel("isActive", this.filter.isActive );
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._customerService.getListPOS(
            this.filter.isActive,
            true,
            this.filter.customerTypes,
            this.filter.locations,
            this.filter.isWalkIn,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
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
        })
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._customerService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.reloadPage();
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

     createNewCustomer(): void {
        this.createCustomerModal.show(this.locationId);
    }
     edit(id: string): void {
        this.editCustomerModal.show(id);
    }
     enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.customerName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._customerService.enable(data).subscribe((result) => {
                        this.reloadPage();
                    });
                }
            }
        );
    }

    disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.customerName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._customerService.disable(data).subscribe((result) => {
                        this.reloadPage();
                    });
                }
            }
        );
    }

    filterSubmit(params: FilterOption): void {
        this.filter.isActive = params.isActive;
        this.filter.filter = params.filter;
        this.primengTableHelper.isLoading = true;
        this.filter.customerTypes = params.customerTypes;
        
        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getList();
    }
}
