import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, BankTrasactionServiceProxy, PayBillServiceProxy, ReceivePaymentServiceProxy,
    GetlistBankTransactionOutput, UpdateStatus, Status, CreateOrUpdateCache, CacheServiceProxy, DepositServiceProxy, WithdrawServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, PermissionLockDetailOutput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { BankTransactionInputDto } from '@app/main/dto/BankInputDto';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
@Component({
    selector: 'app-bank-transactions',
    templateUrl: './bank-transactions.component.html',
    styleUrls: ['./bank-transactions.component.css'],
    animations: [appModuleAnimation()]
})
export class BankTransactionsComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "bank-transaction";

    canCreateWithdraw: boolean = this.permission.isGranted(PermissionName.tenant.bank.withdraw.create);
    canDeleteWithdraw: boolean = this.permission.isGranted(PermissionName.tenant.bank.withdraw.delete);
    canViewWithdraw: boolean = this.permission.isGranted(PermissionName.tenant.bank.withdraw.detail);
    canEditWithdraw: boolean = this.permission.isGranted(PermissionName.tenant.bank.withdraw.update);

    canCreateDeposit: boolean = this.permission.isGranted(PermissionName.tenant.bank.deposit.create);
    canEditDeposit: boolean = this.permission.isGranted(PermissionName.tenant.bank.deposit.update);
    canDeleteDeposit: boolean = this.permission.isGranted(PermissionName.tenant.bank.deposit.delete);
    canViewDeposit: boolean = this.permission.isGranted(PermissionName.tenant.bank.deposit.detail);

    createReceivePayment: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.createReceivePayment);
    canEditReceivePayment: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.updateReceivePayment);  
    canDeleteReceivePayment: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.deleteReceivePayment);
    canviewReceivePayment: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.viewreceivePayment);
    
    createPayBill: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.createpayBill);
    canEditPayBill: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.updatePayBill);  
    canDeletePayBill: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.deletePayBill);
    canviewPayBill: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.viewPayBill);
    
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filter: BankTransactionInputDto;
    updateStatus: UpdateStatus;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
   // displayItemFilter = true;
    entity: EntityDtoOfGuid;
    displayAccountFilter = true;
    displayVendorFilter = true;
    displayCustomerFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    displayJournalStatus: boolean = true;
    selectDefaultDateName: string = "thisMonth";
    status: Array<Status> = [];
    indexPage: number = 0;
    fromFilterSubmit: any;
    tableWidth = {
        no: '40px',
        date: '150px',
        type: '120px',
        transactionNo: '160px',
        user: '110px',
        partner: '150px',
        total: '130px',
        status: '100px',
        action: '40px',
        location: '100px'
    };
    id: any;
    index: number;
    type: any;
    sidebar: number;
    display: boolean;
    cache: any;

    transactionNo: string;
    confirmPermissionId: number;
    isConfirm : boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    constructor(injector: Injector,
        private _bankTrasactionService: BankTrasactionServiceProxy,
        private _payBillService: PayBillServiceProxy,
        private _depositService: DepositServiceProxy,
        private _withdrawService: WithdrawServiceProxy,
        private _receivePaymentService: ReceivePaymentServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService : LockServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("BankTransaction") + this.corarlApp);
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
        this.filter = new BankTransactionInputDto();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.updateStatus = new UpdateStatus();
        
        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [13, 8, 4];      
    }

    initPaginatorFromCache() {
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.paginator.rows = this.cache.paginator.rows;
            this.paginator.first = this.cache.paginator.first;
            this.primengTableHelper.defaultRecordsCountPerPage = this.cache.paginator.rows;
        }
    }
  
    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.items = params.ItemList;
        this.status = params.journalStatus;
        this.filter.filter = params.filter;
        this.filter.locations = params.locations;
        this.filter.customers = params.customerList;
        this.filter.users = params.users;
        this.filter.accounts = params.inventoryAccount;
        this.filter.vendors = params.vendorList;
        this.fromFilterSubmit = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.cache = this._cacheService.getCache(this.cacheName);
        this.primengTableHelper.showLoadingIndicator();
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
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.filter.vendors = cache.vendorList;
        this.filter.customers = cache.customerList;
        this.filter.accounts = cache.inventoryAccount;
        this.filter.locations = cache.locations;
        this.filter.users = cache.users;
        this.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.filter.type = cache.journalType;
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("journalType", this.filter.type);
        this.filterSaction.updateModel("locations", this.filter.locations);
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("customerList", this.filter.customers);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._bankTrasactionService.getListBankTransaction(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.vendors,
            this.filter.customers,
            this.filter.accounts,
            this.filter.users,
            this.status,
            this.filter.locations,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.display = false;
            this.primengTableHelper.records = this.primengTableHelper.records.map(x => {
                x.allVendor = "";
                if (x.vendor) {
                    x.vendor.map((row, i) => {
                        if (i > 0) {
                            let concate = x.vendor.length > i + 1 ? ", " : "";
                            x.allVendor += row.vendorName + concate;
                        }
                    });
                }
                x.allCustomer = "";
                if (x.customer) {
                    x.customer.map((row, i) => {
                        if (i > 0) {
                            let concate = x.customer.length > i + 1 ? ", " : "";
                            x.allCustomer += row.customerName + concate;
                        }
                    });
                }
                return x;
            });
            this.primengTableHelper.totalRecordsCount = result.totalCount;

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
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    switch (params.type) {
                        case 4:
                            this._payBillService.updateStatusToDraft(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 1;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        case 21:
                            this._depositService.updateStatusToDraft(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 1;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        case 20:
                            this._withdrawService.updateStatusToDraft(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 1;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        default:
                            this._receivePaymentService.updateStatusToDraft(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 1;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                    }

                }
            }
        );
    }

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    switch (params.type) {
                        case 4:
                            this._payBillService.updateStatusToPublish(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 2;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        case 21:
                            this._depositService.updateStatusToPublish(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 2;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        case 20:
                            this._withdrawService.updateStatusToPublish(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 2;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        default:
                            this._receivePaymentService.updateStatusToPublish(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 2;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                    }
                }
            }
        );
    }
    updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    switch (params.type) {
                        case 4:
                            this._payBillService.updateStatusToVoid(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 3;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        case 21:
                            this._depositService.updateStatusToVoid(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 3;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        case 20:
                            this._withdrawService.updateStatusToVoid(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 3;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });
                            break;
                        default:
                            this._receivePaymentService.updateStatusToVoid(this.entity).subscribe((result) => {
                                this.primengTableHelper.records[index].status = 3;
                                this.notify.info(this.l('SavedSuccessfully'));
                            });

                    }
                }
            }
        );
    }


    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        switch (this.type) {
            case 4:
                this._payBillService.delete(this.isConfirm, this.confirmPermissionId, this.entity.id, )
                    .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                    .subscribe((result) => {
                        this.primengTableHelper.records.splice(this.index, 1);
                        this.paginator.changePage(this.paginator.getPage());
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                break;
            case 21:
                this._depositService.delete(this.isConfirm, this.confirmPermissionId, this.entity.id)
                    .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                    .subscribe((result) => {
                        this.primengTableHelper.records.splice(this.index, 1);
                        this.paginator.changePage(this.paginator.getPage());
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                break;
            case 20:
                this._withdrawService.delete(this.isConfirm, this.confirmPermissionId, this.entity.id)
                    .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                    .subscribe((result) => {
                        this.primengTableHelper.records.splice(this.index, 1);
                        this.paginator.changePage(this.paginator.getPage());
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                break;
            default:
                this._receivePaymentService.delete(this.isConfirm, this.confirmPermissionId, this.entity.id)
                    .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                    .subscribe((result) => {
                        this.primengTableHelper.records.splice(this.index, 1);
                        this.paginator.changePage(this.paginator.getPage());
                        this.notify.info(this.l('SavedSuccessfully'));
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
        this.confirmPermissionId = event;
        this.removeData();
        this.itemListsLock = [];      
        this.isConfirm = false;
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.index = index;
        this.type = params.type;
        this.transactionNo = params.journalNo;
        this.confirmModal.show(params);
    }

}
