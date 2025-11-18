import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, BillServiceProxy,
    GetListBillInput, BankStatus,
    VendorCreditServiceProxy,
    Type, PaidStatus, PagedResultDtoOfBillHeader, CreateOrUpdateCache, CacheServiceProxy, GetListBankTrasferInput, BankTransferServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
@Component({
  selector: 'app-bank-transfers',
  templateUrl: './bank-transfers.component.html',
    styleUrls: ['./bank-transfers.component.css'],
    animations: [appModuleAnimation()]
})
export class BankTransfersComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "bank-transfer";
    entity: BankStatus;

    filter: GetListBankTrasferInput;
    indexPage: number;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.draft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.void);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.publish);
    tableWidth = {
        no: '40px',
        date: '130px',
        fromClass: '140px',
        toClass: '140px',
        transactionNo: '160px',
        user: '110px',
        fromAccount: '150px',
        toAccount: '150px',
        total: '130px',
        status: '100px',
        action: '60px'
    };
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;

    fromFilterSubmit: any;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    selectDefaultDateName: string = "thisMonth";

    transactionNo: string;
    permissionLockId: number;
    isConfirm : boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    constructor(injector: Injector,
        private _bankTransferService: BankTransferServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("BankTransfers") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListBankTrasferInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new BankStatus();

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [14];      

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
        this.cache = this._cacheService.getCache(this.cacheName);
        this.primengTableHelper.showLoadingIndicator();
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
        this.getLockTransaction();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.users = cache.users;
        this.filter.locations = cache.locations;
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("users", cache.users);
        this.filterSaction.updateModel("locations", cache.locations);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
        
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._bankTransferService.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.users,
            this.filter.locations,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        )
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.records = result.items;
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
    
    updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.bankTransferNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    
                    this._bankTransferService.updateStatusToDraft(this.entity).subscribe((result) => {
                        this.getLists();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.bankTransferNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._bankTransferService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.getLists();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.bankTransferNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._bankTransferService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.getLists();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._bankTransferService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.getLists();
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
                let orderDate = moment(params.bankTransferDate);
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


    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.bankTransferNo;
        this.confirmModal.show(params);
    }

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.filter = params.filter;
        this.filter.users = params.users;
        this.filter.locations = params.locations;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

}
