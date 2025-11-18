import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { InventoryCalculationScheduleServiceProxy, CreateOrUpdateCache, GetListInventoryCalculationScheduleInput, EntityDtoOfGuid, InventoryCalculationScheduleDetailOutput } from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';

import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import { FilterSactionComponent, FilterOption } from '@app/main/shared/filter-saction.component';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '../../shared/common/custom/confirm-popup.component';
import * as moment from 'moment';
import * as _ from 'lodash';
import { BsModalService } from 'ngx-bootstrap';
import { CreateScheduleModalComponent } from './create-schedule-modal.component';
import { EditScheduleModalComponent } from './edit-schedule-modal.component';

@Component({
    selector: 'app-calculation-schedule',
    templateUrl: './calculation-schedule.component.html',
    animations: [appModuleAnimation()]
})
export class CalculationScheduleComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    //@ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;


    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    cacheName = 'calculatioinSchedule';
    canExecute: boolean = this.permission.isGranted(PermissionName.host.client.calculationSchedule.execute);
    canCreate: boolean = this.permission.isGranted(PermissionName.host.client.calculationSchedule.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.host.client.calculationSchedule.edit);
    canDelete: boolean = this.permission.isGranted(PermissionName.host.client.calculationSchedule.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.host.client.calculationSchedule.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.host.client.calculationSchedule.enable);
    numberPageSize: number = 0;
    filter: GetListInventoryCalculationScheduleInput;
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;
    //selectDefaultDateName: string = "thisMonth";
    //displayDateFilter: boolean = true;
    fromFilterSubmit: any;
    //disableFromDate: boolean = true;
    //disableToDate: boolean = true;

    constructor(injector: Injector,
        private _service: InventoryCalculationScheduleServiceProxy,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,
        private modalService: BsModalService,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("CalculationSchedule") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListInventoryCalculationScheduleInput();
        //this.filter.fromDate = moment().startOf("month");
        //this.filter.toDate = moment().endOf("month");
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

        //this.filter.fromDate = moment(new Date(cache.fromDate));
        //this.filter.toDate = moment(new Date(cache.toDate));
        //this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        //if (this.selectDefaultDateName == "asOfToday") {
        //    this.filterSaction.disableToDate = false;
        //}

        //update model component of filter saction by do manually 
        //this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        //this.filterSaction.updateModel("isActive", this.filter.isActive);
        //this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        //this.filterSaction.updateModel("toDate", new Date(cache.toDate));

        //if (!this.fromFilterSubmit) {
        //    this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        //}

    }

    private initList(event, isLoadMore = false) {
        this.onResize(undefined);
        this.primengTableHelper.showLoadingIndicator();

        let input = new GetListInventoryCalculationScheduleInput();
        input.sorting = this.primengTableHelper.getSorting(this.dataTable);
        input.filter = this.filter.filter;
        input.isActive = this.filter.isActive;
        //input.fromDate = this.filter.fromDate;
        //input.toDate = this.filter.toDate;

        input.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        input.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);

        this._service.getList(input).subscribe(result => {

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

    

    execute(params: any): void {
        let data = new EntityDtoOfGuid({ id: params.id });
        this.primengTableHelper.showLoadingIndicator();
        this._service.execute(data)
            .pipe(finalize(() => { this.primengTableHelper.hideLoadingIndicator() }))
            .subscribe((result) => {
                this.getLists();
            });
    }

    remove(params: any): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    disable(params: any, index: number): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.id),
            (isConfirmed) => {
                if (isConfirmed) {
                    let input = new EntityDtoOfGuid();
                    input.id = params.id;
                    this._service.disable(input).subscribe((result) => {
                        this.primengTableHelper.records[index].isActive = false;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    enable(params: any, index: number): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.id),
            (isConfirmed) => {
                if (isConfirmed) {
                    let input = new EntityDtoOfGuid();
                    input.id = params.id;
                    this._service.enable(input).subscribe((result) => {
                        this.primengTableHelper.records[index].isActive = true;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }


    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._service.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.getLists();
                this.paginator.changePage(this.paginator.getPage());
            });
    }


    filterSubmit(params: FilterOption): void {
        this.filter.filter = params.filter;
        //this.filter.fromDate = moment(params.fromDate);
        //this.filter.toDate = moment(params.toDate);
        this.filter.isActive = params.isActive;
        this.primengTableHelper.isLoading = true;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    createNew() {
        let modalRef = this.modalService.show(
            CreateScheduleModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
            this.getLists();
        });
    }

    edit(model: InventoryCalculationScheduleDetailOutput) {
        let modalRef = this.modalService.show(
            EditScheduleModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    model: {
                        id: model.id,
                        scheduleTime: model.scheduleTime
                    },
                    date: model.scheduleTime.toDate()
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
            this.getLists();
        });
    }
}
