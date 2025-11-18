import { AfterContentChecked, ChangeDetectorRef, Component, HostListener, Injector, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheServiceProxy, CreateOrUpdateCache, LabTestResultServiceProxy, GetLabTestResultListInput, EntityDtoOfGuid } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import * as _ from 'lodash';


@Component({
    selector: 'app-lab-test-result',
    templateUrl: './lab-test-result.component.html',
    styleUrls: ['./lab-test-result.component.css'],
    animations: [appModuleAnimation()]
})
export class LabTestResultComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
   
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    displayStatus: boolean = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    displayDateFilter: boolean = true;
    selectDefaultDateName: string = "thisMonth";
    cacheName = 'labTestResultCache';
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.qcTest.labTestResult.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.qcTest.labTestResult.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.qcTest.labTestResult.delete);
    numberPageSize: number = 0;
    filter: GetLabTestResultListInput;
    fromFilterSubmit: any;
    tableWidth = {
        no: '40px',
        date: '100px',
        referenceNo: '100px',
        qcTestTemplateName: '120px',
        sampleId: '120px',
        sourceDoc: '120px',
        labTestType: '120px',
        labName: '120px',
        detailEntry: '120px',
        finalPassFail: '100px',
        action: '50px'
    };
    sidebar: number;
    display: boolean;
    id: any;
    cache: any;

    constructor(injector: Injector,
        private _labTestResultService: LabTestResultServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("LabTestResult") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 40;
        this.setMinHeightTable();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 40;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetLabTestResultListInput();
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
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.qcTemplateIds = cache.qcTestTemplates;
        this.filter.sampleIds = cache.sampleIds;
        this.filter.labIds = cache.vendorList;
        this.filter.labTestType = cache.labTestType;
        this.filter.passFail = cache.passFail;
        this.filter.locationIds = cache.locations;
        this.filter.itemIds = cache.ItemList;

        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        this.filterSaction.updateModel("qcTestTemplates", this.filter.qcTemplateIds);
        this.filterSaction.updateModel("sampleIds", this.filter.sampleIds);
        this.filterSaction.updateModel("vendorList", this.filter.labIds);
        this.filterSaction.updateModel("labTestType", this.filter.labTestType);
        this.filterSaction.updateModel("passFail", this.filter.passFail);
        this.filterSaction.updateModel("locations", this.filter.locationIds);
        this.filterSaction.updateModel("ItemList", this.filter.itemIds);

        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();

        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);

        this._labTestResultService.getList(this.filter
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

    remove(params: any): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._labTestResultService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.getLists();
            });
    }

    filterSubmit(params: any): void {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.filter = params.filter;
        this.filter.qcTemplateIds = params.qcTestTemplates;
        this.filter.sampleIds = params.sampleIds;
        this.filter.labIds = params.vendorList;
        this.filter.labTestType = params.labTestType;
        this.filter.passFail = params.passFail;
        this.filter.locationIds = params.locations;
        this.filter.itemIds = params.ItemList;
        this.primengTableHelper.isLoading = true;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
       
        this.getLists();
    }

}
