import { Component, Injector, OnInit, ViewChild , AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, ItemReceiptServiceProxy, GetListItemReceiptInput, UpdateStatus, ItemReceiptCustomerCreditServiceProxy, CacheServiceProxy, CreateOrUpdateCache, JournalTypes5, LockServiceProxy, GetListFindLockInput, GetListLockOutput, ItemReceiptOtherServiceProxy, ItemReceiptAdjustmentServiceProxy, Status12,
    Status11,
    JournalTypes4
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ImportExcelItemReceipOrderComponent } from '../inventory-transactions/import-excel.component';
import { ImportExcelItemReceiptAdjustmentComponent } from '../inventory-transactions/import-excel-itemReceiptAdjustment.component';
import { AppConsts } from '../../../shared/AppConsts';
@Component({
    selector: 'app-item-receipt',
    templateUrl: './item-receipt.component.html',
    styleUrls: ['./item-receipt.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemReceiptComponent extends AppComponentBase implements OnInit, AfterContentChecked {
   
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    filter: GetListItemReceiptInput;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "item-receipt";
    updateStatus: UpdateStatus;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    entity: EntityDtoOfGuid;   
    displayAccountFilter = true;
    displayVendorFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.create);
    canCreateTransfer: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canCreateTransfer);
    canCreateAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canCreateAdjustment);
    canCreateOther: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canCreateOther);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.updateToPublish);
    canCreateCustomerCredit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canCreateCustomerCredit);
    canImportItemReceiptOther: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.importItemReceiptOther);
    canImportItemReceiptAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.importItemReceiptAdjustment);
    canExportItemReceiptOther: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.exportExcelItemReceiptOther);
    canExportItemReceiptAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.exportExcelItemReceiptAdjustment);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    selectDefaultDateName: string = "thisMonth";
    status = Array<Status12>();
    journalType = Array<JournalTypes4>();
    indexPage: number = 0;
    fromFilterSubmit: any;
    tableWidth = {
        no: '40px',
        date: '150px',
        transactionNo: '150px',
        vendor: '130px',
        location: '100px',
        total: '130px',
        type: '130px',
        status: '100px',
        action: '60px',
        user: '110px',
        journalTransactionTypeName : '200px',
    };
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    @ViewChild('uploadModal') uploadModal: ImportExcelItemReceipOrderComponent;
    @ViewChild('uploadModelForAdjustment') uploadModelForAdjustment: ImportExcelItemReceiptAdjustmentComponent;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canCreateProduction: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canCreateProductionOrder);
    type: any;
    id: any;
    index: number;
    sidebar: number;
    display: boolean;
    cache: any;

    transactionNo: string;
    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    constructor(injector: Injector,
        private _itemReceiptService: ItemReceiptServiceProxy,
        private _itemReceiptCustomerCreditService: ItemReceiptCustomerCreditServiceProxy,
        private _itemReceiptOtherSevice: ItemReceiptOtherServiceProxy,
        private _itemReceiptAdjustmentService: ItemReceiptAdjustmentServiceProxy,
        private titleService: Title, private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("ItemReceipts") + this.corarlApp);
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
        this.filter = new GetListItemReceiptInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.updateStatus = new UpdateStatus();

        this.initPaginatorFromCache();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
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

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.customers = cache.customerList;
        this.filter.vendors = cache.vendorList;
        this.filter.bills = cache.billList;
        this.filter.accounts = cache.inventoryAccount;
        this.status = cache.journalStatus;
        this.journalType = cache.journalType;
        this.filter.items = cache.ItemList;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.filter.users = cache.users;
        this.filter.orderNo = cache.purchaseNoList;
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
        this.filterSaction.updateModel("billList",this.filter.bills);
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        this.filterSaction.updateModel("purchaseNoList", this.filter.orderNo);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        this.filterSaction.updateModel("journalTransactionTypeIds", this.filter.journalTransactionTypeIds);
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }

    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._itemReceiptService.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.items,
            this.filter.vendors,
            this.filter.customers,
            this.filter.bills,
            this.filter.accounts,
            this.filter.users,
            this.filter.orderNo,
            this.filter.journalTransactionTypeIds,
            this.status,
            this.journalType,
            this.filter.locations,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
        .subscribe((result) => {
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

    public updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.type == 13) {
                        this._itemReceiptCustomerCreditService.updateStatusToDraft(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 1;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._itemReceiptService.updateStatusToDraft(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 1;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                }
            }
        );
    }

    public updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.type == 13) {
                        this._itemReceiptCustomerCreditService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 2;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._itemReceiptService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 2;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                }
            }
        );
    }


    public updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.type == 13) {
                        this._itemReceiptCustomerCreditService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 3;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._itemReceiptService.updateStatusToVoid(this.entity).subscribe((result) => {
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
        this.confirmModal.show(params);
    }

    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        if (this.type == 13) {
            this._itemReceiptCustomerCreditService.delete(this.isConfirm, this.permissionLockId,this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                });
        } else {
            this._itemReceiptService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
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

    public filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.items = params.ItemList;
        this.status = params.journalStatus;
        this.filter.orderNo = params.purchaseNoList;
        this.filter.bills = params.billList;
        this.filter.accounts = params.inventoryAccount;
        this.filter.filter = params.filter;
        this.filter.vendors = params.vendorList;
        this.filter.users = params.users;
        this.journalType = params.journalType;
        this.filter.customers = params.customerList;
        this.filter.locations = params.locations;
        this.filter.journalTransactionTypeIds = params.journalTransactionTypeIds;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    importExcel() {
        this.uploadModal.show();
    }
    exportExcel() {
        this.primengTableHelper.isLoading = true;
        if(this.hasAccountingFeature){
            this._itemReceiptOtherSevice.exportExcelTamplate()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
        }
        else{
            this._itemReceiptOtherSevice.exportExcelTamplateHasAccountDefault()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
        }
       
    }

    importExcelForAdjustment() {
        this.uploadModelForAdjustment.show();
    }
    exportExcelForAdjustment() {
        this.primengTableHelper.isLoading = true;

        if(this.hasAccountingFeature){
            this._itemReceiptAdjustmentService.exportExcelTamplate()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
        }else{
            this._itemReceiptAdjustmentService.exportExcelTamplateHasDefaultAccount()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
        }
      
    }

}
