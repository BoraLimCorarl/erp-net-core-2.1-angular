import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { EntityDtoOfGuid, CreateOrUpdateCache, CacheServiceProxy, PaymentMethodServiceProxy, GetPaymentMethodListInput, ExChangeServiceProxy } from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';

import { Title } from '@angular/platform-browser';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import * as _ from 'lodash';
import * as moment from 'moment';
import { CreateExchangeRateModalComponent } from './create-exchange-rate-modal.component';
import { EditExchangeRateModalComponent } from './edit-exchange-rate-modal.component';
@Component({
    selector: 'app-exchange-rate',
    templateUrl: './exchange-rate.component.html',
    styleUrls: ['./exchange-rate.component.css'],
    animations: [appModuleAnimation()]
})
export class ExchangeRateComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = 'class';
    numberPageSize: number = 0;
    @ViewChild('editExchangeRateModal') editExchangeRateModal: EditExchangeRateModalComponent;

    @ViewChild('createExchangeRateMethodModal') createExchangeRateMethodModal: CreateExchangeRateModalComponent;

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.exchanges.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.exchanges.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.exchanges.delete);
    canApplyRate: boolean = this.permission.isGranted(PermissionName.tenant.setup.exchanges.applyRate);
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    sidebar: number;
    display: boolean;
    filter: any;
    id: any;
    cache: any;
    displayDateFilter : boolean = true;
    disableToDate: boolean = true;
    disableFromDate: boolean = true;

    selectDefaultDateName: string = "thisMonth";

    constructor(injector: Injector,
        private _exchangeService: ExChangeServiceProxy,
        private titleService: Title, private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("ExchangeRate") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = {};
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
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
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");

        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
      
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();
        this._exchangeService.getList(
            this.filter.fromDate,
            this.filter.toDate,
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


     reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }


     edit(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editExchangeRateModal.show(copyParams);
    }
    createNew(){
        this.createExchangeRateMethodModal.show();
    }

    remove(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    applyRate(rate: any) {
        this.message.confirm(
            this.l('ApplyExchangeRateMessage'),
            (isConfirmed) => {
                if (isConfirmed) {
                    let input = new EntityDtoOfGuid();
                    input.id = rate.id;
                    this.primengTableHelper.isLoading = true;
                    this._exchangeService.applyRate(input).subscribe((result) => {
                        this.primengTableHelper.isLoading = false;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._exchangeService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.getLists();
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

    filterSubmit(params: any): void {
        this.filter.filter = params.filter;
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.primengTableHelper.isLoading = true;


        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
     
        this.getLists();
    }

}
