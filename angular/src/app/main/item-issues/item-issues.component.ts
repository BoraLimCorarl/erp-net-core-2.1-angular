import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, ItemIssueServiceProxy,Type, GetListItemIssueInput, UpdateStatus, ItemIssueVendorCreditServiceProxy, CacheServiceProxy, CreateOrUpdateCache, JournalTypes3, LockServiceProxy, GetListFindLockInput, GetListLockOutput, ItemIssueAdjustmentServiceProxy, Status10,
    Status9,
    JournalTypes2
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { AppConsts } from '../../../shared/AppConsts';
import { ImportExcelItemIssueAdjustmentComponent } from '../inventory-transactions/import-excel-itemIssueAdjustment.component';
@Component({
    selector: 'app-item-issues',
    templateUrl: './item-issues.component.html',
    styleUrls: ['./item-issues.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemIssuesComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    displaytransactionSaleType: boolean = true;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "item-issue";
    type: Type[];
    journalType = Array<JournalTypes2>();
    filter: GetListItemIssueInput;
    updateStatus: UpdateStatus;  
    displayAccountFilter = true;
    displayDateFilter: boolean = true; 
    displayItemFilter = true;
    entity: EntityDtoOfGuid;   
    displayCustomerFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;   
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canCreateVendorCredit: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canCreateVendorCredit);
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.create);
    canCreateTransfer: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canCreateTransfer);
    canCreateAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canCreateAdjustment);
    canCreateOther: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canCreateOther);
    canCreateProduction: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canCreateProductionOrder);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.updateToPublish);
    canImportItemIssueAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.importItemIssueAdjustment);
    canExportItemIssueAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.exportExcelTemplateItemIssueAdjustment);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    selectDefaultDateName: string = "thisMonth";
    status = Array<Status10>();
    indexPage: number = 0;
    fromFilterSubmit: any;
    tableWidth = {
        no: '40px',
        date: '150px',
        type: '140px',
        transactionNo: '160px',
        customer: '150px',
        total: '130px',
        status: '100px',
        user: '110px',
        location: '100px',
        action: '60px',
        journalTransactionTypeName : '200px',
    };
    index: number;
    id: any;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    @ViewChild('uploadModelForIssueAdjustment') uploadModelForIssueAdjustment: ImportExcelItemIssueAdjustmentComponent;
    selectType: number;
    sidebar: number;
    display: boolean;
    cache: any;

    transactionNo: string;
    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    constructor(injector: Injector,
        private _itemIssueService: ItemIssueServiceProxy,
        private _itemIssueVendorCreditService: ItemIssueVendorCreditServiceProxy,
        private _itemReceiptIssueAdjustmentService: ItemIssueAdjustmentServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("ItemIssues") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }
    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListItemIssueInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.updateStatus = new UpdateStatus();

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6,10];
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
            this.setDefaultValue(this.cache.filter,true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
          this.getLockTransaction();
    }
    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.customers = cache.customerList;
        this.filter.vendors = cache.vendorList;
        this.filter.invoices = cache.invoiceList;
        this.filter.accounts = cache.inventoryAccount;
        this.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.journalType = cache.journalType;
        this.filter.users = cache.users;
        this.filter.saleOrderNo = cache.saleNoList;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.locations = cache.locations;
        this.filter.journalTransactionTypeIds = cache.journalTransactionTypeIds;
        this.filterSaction.updateModel("locations", this.filter.locations);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("journalType", this.journalType);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("customerList", this.filter.customers);
        this.filterSaction.updateModel("billList", this.filter.invoices);
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        this.filterSaction.updateModel("saleNoList", this.filter.saleOrderNo);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("invoiceList", this.filter.invoices);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        this.filterSaction.updateModel("journalTransactionTypeIds", this.filter.journalTransactionTypeIds);
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._itemIssueService.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.items,
            this.filter.customers,
            this.filter.vendors,
            this.filter.invoices,
            this.filter.saleOrderNo,
            this.status,
            this.filter.users,
            this.filter.accounts,
            this.filter.transactionSaleType,
            this.journalType,
            this.filter.locations,
            this.filter.journalTransactionTypeIds,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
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


    private updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.type == 17) {
                        this._itemIssueVendorCreditService.updateStatusToDraft(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 1;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._itemIssueService.updateStatusToDraft(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 1;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                }
            }
        );
    }

    private updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.type == 17) {
                        this._itemIssueVendorCreditService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 2;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._itemIssueService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 2;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                }
            }
        );
    }

    private updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.type == 17) {
                        this._itemIssueVendorCreditService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 3;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._itemIssueService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 3;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                }
            }
        );
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.journalNo;
        this.index = index;
        this.type = params.type;
        this.selectType = params.type;
        this.confirmModal.show(params);
    }

    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        if (this.selectType == 17) {
            this._itemIssueVendorCreditService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                    this.notify.info(this.l('SavedSuccessfully'));
                });
        }
        else {
            this._itemIssueService.delete(this.isConfirm, this.permissionLockId,this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                });
        } 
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
        this.status = params.journalStatus;
        this.filter.users = params.users;
        this.filter.saleOrderNo = params.saleNoList;
        this.filter.filter = params.filter;
        this.filter.customers = params.customerList;
        this.filter.vendors = params.vendorList;
        this.filter.accounts = params.inventoryAccount;
        this.filter.invoices = params.invoiceList;
        this.journalType = params.journalType;
        this.filter.locations = params.locations;
        this.filter.journalTransactionTypeIds = params.journalTransactionTypeIds;
        this.filter.transactionSaleType = params.transactionSaleTypes;      

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
       
        this.fromFilterSubmit = true;
        this.getLists();
    }

    importExcelForIssueAdjustment() {
        this.uploadModelForIssueAdjustment.show();
    }
    exportExcelForIssueAdjustment() {
        this.primengTableHelper.isLoading = true;
        this._itemReceiptIssueAdjustmentService.exportExcelTamplate()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

}
