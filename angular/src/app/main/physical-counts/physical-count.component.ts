import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, UpdateStatus, CacheServiceProxy,
    CreateOrUpdateCache, PhysicalCountServiceProxy, GetListFindLockInput, GetPhysicalCountListInput, GetListLockOutput, LockServiceProxy, Status16,
    Status15,
    CarlEntityDto
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from "lodash";
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { AppConsts } from '../../../shared/AppConsts';
@Component({
    selector: 'app-physical-count',
    templateUrl: './physical-count.component.html',
    styleUrls: ['./physical-count.component.css'],
    animations: [appModuleAnimation()]
})
export class PhysicalCountComponent extends PdfPreviewComponentBase implements OnInit, AfterContentChecked  {

    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    filter: GetPhysicalCountListInput;
    updateStatus: UpdateStatus;
    displayStatus: boolean = true;
    displayAccountFilter = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    createOrUpdateCache: CreateOrUpdateCache;
    entity: EntityDtoOfGuid;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.draft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.void);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.publish);
    canPrint: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.print);
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.importExcel);
    canClose: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.close);
    canFillIn: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.fillIn);
    selectDefaultDateName: string = "thisMonth";
    indexPage: number = 0;
    cacheName = 'physical-count';
    fromFilterSubmit: any;
    tableWidth = {
        no: '40px',
        physicalCountDate: '170px',
        physicalCountNo: '200px',
        location: '150px',
        class: '150px',
        status: '100px',
        action: '60px'
    };
    id: any;
    sidebar: number;
    display: boolean;
    index: number;
    cache: any;

    transactionNo: string;
    permissionLockId: number;
    isConfirm : boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    constructor(injector: Injector,
        private _physicalCountService: PhysicalCountServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private titleService: Title,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("PhysicalCount") + this.corarlApp);
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.setMinHeightTable();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetPhysicalCountListInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.updateStatus = new UpdateStatus();

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [12];      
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

    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        // Check whether cache metadata has been initialized
        // on every page refresh.
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore); 
        } else {
            this.initList(event, isLoadMore);
        } 
        this.getLockTransaction();
    }

    private setDefaultValue(cache: any, isFromCache?: boolean) {
        this.filter.filter = isFromCache ? cache.filter : "";
        this.filter.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.filter.locations = cache.locations;
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", this.filter.filter);
        this.filterSaction.updateModel("journalStatus", this.filter.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("locations", this.filter.locations);

        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
        this.filter.fromDate = moment(this.filterSaction.model.fromDate);
        this.filter.toDate = moment(this.filterSaction.model.toDate);
    }

    private initList(event?: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();


        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.skipCount =  this.primengTableHelper.getSkipCount(this.paginator, event);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
       
        this._physicalCountService.getList(this.filter)
        .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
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

    //updateToDraft(params: any, index: number): void {
    //    this.message.confirm(
    //        this.l('DraftWarningMessage', params.journalNo),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this.entity.id = params.id;
    //                this._physicalCountService.updateStatusToDraft(this.entity,).subscribe((result) => {
    //                    this.primengTableHelper.records[index].statusCode = 1;
    //                    this.notify.info(this.l('SavedSuccessfully'));
    //                });
    //            }
    //        }
    //    );
    //}

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.physicalCountNo),
            (isConfirmed) => {
                if (isConfirmed) {

                    let input = new CarlEntityDto();
                    input.id = params.id;

                    this._physicalCountService.open(input).subscribe((result) => {
                        this.primengTableHelper.records[index].statusCode = 2;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToVoid(params: any, index: number): void {
        //this.message.confirm(
        //    this.l('VoidWarningMessage', params.journalNo),
        //    (isConfirmed) => {
        //        if (isConfirmed) {
        //            this.entity.id = params.id;
        //            this._physicalCountService.updateStatusToVoid(this.entity).subscribe((result) => {
        //                this.primengTableHelper.records[index].statusCode = 3;
        //                this.notify.info(this.l('SavedSuccessfully'));
        //            });
        //        }
        //    }
        //);
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.physicalCountNo;
        this.index = index;
        this.confirmModal.show(params);
    }

    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._physicalCountService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.primengTableHelper.records.splice(this.index, 1);
                this.paginator.changePage(this.paginator.getPage());
            });
    }
    getLockTransaction (){
        this.primengTableHelper.showLoadingIndicator();   
        this._lockService.find(       
            this.lockInput
        ).subscribe(result => {                         
             result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id : x.id,
                    lockDate : this.toLocalDate(x.lockDate) ,
                    isLock : x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime : x.expiredTime,                    
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),                    
                    password   : x.password,                    
                });
                this.itemListsLock.push(obj);
            });       
        });
       

    }

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.date);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 3 &&
                        s.transactionNo == this.transactionNo
                    );

                if (days <= 0 && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);
                    return;
                }
            }
        }       
        this.removeData();
    }
    confirmPassword(event?: number){
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];      
        this.isConfirm = false;
    }
    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.items = params.ItemList;
        this.filter.locations = params.locations;
        this.filter.status = params.journalStatus;
        this.filter.filter = params.filter;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    print(id: string) {
        this.primengTableHelper.isLoading = true;
        this.entity.id = id;
        this._physicalCountService.print(this.entity)
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                this.showPreview(filePath);
            });
    }

    exportPdf(id: string) {
        this.primengTableHelper.isLoading = true;
        this.entity.id = id;
        this._physicalCountService.exportPDF(this.entity).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                let fileName = "PhysicalCount_" + moment().format("YYYY-MM-DD-HH-mm-ss") + ".pdf";
                this.downloadPdf(filePath, fileName);
            });
    }

    exportExcel(id: string) {
        this.primengTableHelper.isLoading = true;
        this.entity.id = id;
        this._physicalCountService.exportExcel(this.entity).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                window.location.href = AppConsts.remoteServiceBaseUrl + result.fileUrl;
            });
    }

    closePhysicalCount(params: any ) {
        this.message.confirm(
            this.l('CloseWarningMessage', params.physicalCountNo),
            (isConfirmed) => {
                if (isConfirmed) {

                    let input = new CarlEntityDto();
                    input.id = params.id;

                    this._physicalCountService.close(input).subscribe((result) => {
                        params.statusCode = 4;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }
}
