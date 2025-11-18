import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FilterOption, FilterSactionComponent } from './../../shared/filter-saction.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { EntityDtoOfGuid, ReceivePaymentServiceProxy, CreateOrUpdateCache, GetListCustomerBalanceInput} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import { NguCarousel, NguCarouselConfig } from '@ngu/carousel';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'app-customer-balance',
    templateUrl: './customer-balance.component.html',
    styleUrls: ['./customer-balance.component.css'],
    animations: [appModuleAnimation()]
})
export class CustomerBalanceComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    displayAccountFilter = true;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "customer-balance";
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filter: GetListCustomerBalanceInput;
    displayDateFilter: boolean = true;
    entity: EntityDtoOfGuid;
    displayCustomerFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    indexPage: number = 0;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.create);
   
    public carouselTile: NguCarouselConfig;
    selectDefaultDateName: string = "thisMonth";
    fromFilterSubmit: any;
    sidebar: number;
    display: boolean;
    show: boolean;

    isMultiCols: boolean;
    multiCols: string[] | undefined = [];

    tableWidth = {
        no: '40px',
        customer: '100px',
        customerType: '100px',       
        balance: '100',
        aging: '100',
        lastPayment: '100',
        action: '60px'
    };
    id: any;
    index: number;
    cache: any;

    constructor(injector: Injector,
        private _receivePaymentService: ReceivePaymentServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("CustomerBalance") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - (this.isMultiCols ? 92 : 50);
        this.setMinHeightTable();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - (this.isMultiCols ? 92 : 50);
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListCustomerBalanceInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.filter.currencyFilter = 1;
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
       
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.customers = cache.customerList;
        this.filter.customerTypes = cache.customerTypes;
        this.filter.accounts = cache.inventoryAccount;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.filter.currencyFilter = cache.currency;
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.locations = cache.locations;
        this.filterSaction.updateModel("locations", this.filter.locations);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("customerList", this.filter.customers);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("currency", this.filter.currencyFilter);
        this.filterSaction.updateModel("customerTypes", this.filter.customerTypes);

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
        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);

        this._receivePaymentService.getCustomerBalance(this.filter)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
                this.display = false;
                this.multiCols = result.currencies;
                this.isMultiCols = result.currencies && result.currencies.length > 1;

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
        this.filter.filter = params.filter;
        this.filter.locations = params.locations;
        this.filter.customers = params.customerList;
        this.filter.accounts = params.inventoryAccount;
        this.filter.currencyFilter = params.currency;
        this.filter.customerTypes = params.customerTypes;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

}
