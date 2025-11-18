import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { UserGroupServiceProxy, GetListUserGroupInput, CreateOrUpdateCache, UserActivityServiceProxy, GetDetailListUserActivityinputput, } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Title } from '@angular/platform-browser';
import { FilterSactionComponent, IOptionFilter, FilterOption } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { t } from '@angular/core/src/render3';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'app-user-activities',
    templateUrl: './user-activities.component.html',
    styleUrls: ['./user-activities.component.css'],
    animations: [appModuleAnimation()]
})
export class UserActivitiesComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = 'UserActivities';
    numberPageSize: number = 0;
    selectDefaultDateName: string = "thisMonth";
    displayDateFilter: boolean = true;
    model: FilterOption;
    filter : GetDetailListUserActivityinputput;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    cache: any;

    id: any;
    sidebar: number;
    display: boolean;
    canExport: boolean = this.permission.isGranted(PermissionName.tenant.userActivies.export);
    constructor(injector: Injector,
        private _usrGroupService: UserActivityServiceProxy,
        private titleService: Title, private _cacheService: CacheService,   
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("UserActivities") + this.corarlApp);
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
        this.model = new FilterOption();
        this.filter = new GetDetailListUserActivityinputput();
        this.model.fromDate = moment().startOf("month").toDate();
        this.model.toDate = moment().endOf("month").toDate();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");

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
        this.model.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.model.isActive = cache.isActive;
      
        this.model.users = cache.users;
        this.model.UserActivityList = cache.UserActivityList;
        this.model.UserActivityTransactionList = cache.UserActivityTransactionList;
        this.model.errorStates = cache.errorStates;
        this.model.toDate = cache.toDate;
        this.model.fromDate = cache.fromDate;

        this.filter.userIds = cache.users;
        this.filter.activities = cache.UserActivityList;
        this.filter.transactions = cache.UserActivityTransactionList;
        this.filter.errorState = cache.errorStates;
        this.filter.toDate = cache.toDate;
        this.filter.fromDate = cache.fromDate;


        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.model.filter : "");
        this.filterSaction.updateModel("users", this.model.users);
        this.filterSaction.updateModel("UserActivityList", this.model.UserActivityList);
        this.filterSaction.updateModel("UserActivityTransactionList", this.model.UserActivityTransactionList);
        this.filterSaction.updateModel("errorStates", this.model.errorStates);
        this.filterSaction.updateModel("toDate", this.model.toDate);
        this.filterSaction.updateModel("fromDate", this.model.fromDate);
    }

   

    private initList(event, isLoadMore: boolean = false) {
        this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();
        this._usrGroupService.getList(moment(this.model.fromDate), moment(this.model.toDate),
        
            this.model.UserActivityTransactionList,
            this.model.UserActivityList,
            this.model.users,
            this.model.errorStates,  
            true,  
            this.model.filter,      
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
                if (!this.cache) this.cache = { filter: this.model };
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
    filterSubmit(params: FilterOption): void {
        this.model.filter = params.filter;
        this.model.users = params.users;
        this.model.UserActivityList = params.UserActivityList;
        this.model.UserActivityTransactionList = params.UserActivityTransactionList;
        this.model.errorStates = params.errorStates;
        this.model.toDate = params.toDate;
        this.model.fromDate = params.fromDate;

        this.filter.filter = params.filter;
        this.filter.userIds = params.users;
        this.filter.activities = params.UserActivityList;
        this.filter.transactions = params.UserActivityTransactionList;
        this.filter.errorState = params.errorStates;
        this.filter.toDate = moment(params.toDate) ;
        this.filter.fromDate = moment(params.fromDate);
        this.primengTableHelper.isLoading = true;

        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    exportExcel() {
       
        this.primengTableHelper.isLoading = true;        
        this._usrGroupService.exportExcel(this.filter)
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

}
