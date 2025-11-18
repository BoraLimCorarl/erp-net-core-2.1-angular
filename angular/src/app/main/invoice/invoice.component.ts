import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, InvoiceSaleServiceProxy, GetListInvoiceInput,
    Status7, Type3, PaidStatus3, CustomerCreditServiceProxy, CreateOrUpdateCache, CacheServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CarlEntityDto, GetListDeleteInput,
    Status6
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { NguCarousel, NguCarouselConfig } from '@ngu/carousel';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { AppConsts } from '@shared/AppConsts';
import { ImportExcelInvoiceComponent } from '@app/main/invoice/import-excel.component';
import { ImportExcelCustomerCreditComponent } from '@app/main/customer-credits/import-excel.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BillInvoiceSettingModalComponent } from '../bill/setting/bill-invoice-setting-modal.component';
import { PrintInvoiceComponent } from './print-invoice/print-invoice.component';
import { ImportExcelInvoiceItemComponent } from './import-excel-invoice-item.component';

@Component({
    selector: 'app-invoice',
    templateUrl: './invoice.component.html',
    styleUrls: ['./invoice.component.css'],
    animations: [appModuleAnimation()]
})
export class InvoiceSaleOrderComponent extends PdfPreviewComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('uploadModal') uploadModal: ImportExcelInvoiceComponent;
    @ViewChild('uploadItemModal') uploadItemModal: ImportExcelInvoiceItemComponent;
    @ViewChild('uploadModalcustomerCredit') uploadModalcustomerCredit: ImportExcelCustomerCreditComponent;
    @ViewChild('billInvoiceSettingModal') billInvoiceSettingModal: BillInvoiceSettingModalComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "invoice";
    filter: GetListInvoiceInput;
    displayStatus: boolean = true;
    displayJournalStatus: boolean = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    displayListForInvoice = true;
    //displayIssueFilter = true;
    displayAccountFilter = true;
    entity: EntityDtoOfGuid;
    displayJournalType = true;
    displaytransactionSaleType = true;
    displayPaidStatusFilter = true;
    type: Type3[];
    paidStatus: PaidStatus3[] = [1, 2];//default pending and partial
    displayCustomerFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true;
    status = Array<Status7>();
    indexPage: number = 0;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    canReceivePayment: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.create);
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.create);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.delete);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.updateToPublish);
    //canCreatePaybill = this.permission.isGranted(PermissionName.tenant.vendors.payBill.create);
    canImport: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.import);
    canImportCustomerCredit: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.importCustomer);
    canCleanRounding: boolean = this.permission.isGranted(PermissionName.tenant.cleanRounding);
    canSetting: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.setting);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    canCreateCustomerCredit: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.createCustomerCredit);
    canDeleteVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canDeleteVoid);
    canDeleteMulti: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canMultiDelete);
    selectDefaultDateName: string = "thisMonth";
    itemToDelete: any;
    allSelected: boolean;
    summary = [];
    tableWidth = {
        no: '40px',
        date: '120px',
        type: '130px',
        transactionNo: '160px',
        customer: '150px',
        total: '130px',
        openBalance: '130px',
        dueDate: '120px',
        paidStatus: '130px',
        user: '110px',
        receiveStatus: '140px',
        status: '100px',
        location: '100px',
        action: '60px'
    };
    public carouselTile: NguCarouselConfig;
    fromFilterSubmit: any;
    typeCode: any;
    index: number;
    id: any;
    sidebar: number;
    display: boolean;
    show: boolean;
    cache: any;
    isMultiDelete: boolean;
    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];

    /*@ViewChild('viewInvoicePrint') viewInvoicePrint: PrintInvoiceComponent;*/
    constructor(injector: Injector,
        private _customerCreditService: CustomerCreditServiceProxy,
        private _invoiceService: InvoiceSaleServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService: LockServiceProxy,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("Invoices") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListInvoiceInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        this.type = new Array<Type3>();
        this.carouselTile = {
            grid: { xs: 1, sm: 3, md: 3, lg: 5, all: 0 },
            slide: 2,
            speed: 400,
            animation: 'lazy',
            point: {
                visible: true,
                //pointStyles: '.ngucarouselPoint {display: none; }'
            },
            load: 2,
            //touch: true,
            easing: 'ease'
        };

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [7];
    }

    reload() {
        window.location.reload();
    }

    showSetting() {
        this.billInvoiceSettingModal.show(2);
    }

    initPaginatorFromCache() {
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.paginator.rows = this.cache.paginator.rows;
            this.paginator.first = this.cache.paginator.first;
            this.primengTableHelper.defaultRecordsCountPerPage = this.cache.paginator.rows;
        }
    }

    printInvoice(id: string) {
        this.primengTableHelper.isLoading = true;
        this.entity.id = id;
        this._invoiceService.print(this.entity).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                //this.viewInvoicePrint.show(filePath);
                this.showPreview(filePath);
            });
    }

    pdf(id: string) {
        this.primengTableHelper.isLoading = true;
        this.entity.id = id;
        this._invoiceService.print(this.entity).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                let fileName = "Invoice_" + moment().format("YYYY-MM-DD-HH-mm-ss") + ".pdf";
                this.downloadPdf(filePath, fileName);
            });
    }

    importExcel() {
        this.uploadModal.show();
    }

    importExcelItems() {
        this.uploadItemModal.show();
    }


    importExcelCustomerCredit() {
        this.uploadModalcustomerCredit.show();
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
        this.getLockTransaction();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.customers = cache.customerList;
        this.filter.accounts = cache.inventoryAccount;
        this.filter.itemIssues = cache.itemIssueList;
        this.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.filter.users = cache.users;
        this.filter.type = cache.journalType;
        this.type = cache.journalType;
        this.paidStatus = cache.paidStatus;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }
        this.filter.classIds = cache.classes;

        this.filter.locations = cache.locations;
        this.filterSaction.updateModel("locations", this.filter.locations);
        this.filterSaction.updateModel("classes", this.filter.classIds);

        this.filter.customerTypes = cache.customerTypes;
        this.filterSaction.updateModel("customerTypes", this.filter.customerTypes);

        this.filter.transactionSaleType = cache.transactionSaleTypes;
        this.filterSaction.updateModel("transactionSaleTypes", this.filter.transactionSaleType);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("customerList", this.filter.customers);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("journalType", this.filter.type);
        this.filterSaction.updateModel("itemIssueList", this.filter.itemIssues);
        this.filterSaction.updateModel("users", this.filter.users);
        this.filterSaction.updateModel("paidStatus", this.paidStatus);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));

        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._invoiceService.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.items,
            this.filter.customers,
            this.filter.itemIssues,
            this.filter.users,
            this.filter.accounts,
            this.paidStatus,
            this.status,
            this.type,
            this.filter.transactionSaleType,
            this.filter.locations,
            this.filter.customerTypes,
            this.filter.classIds,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)

        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.summary = result.items.length > 0 ? result.items[0].balanceSummary : [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
                this.primengTableHelper.records = result.items.length > 0 ? result.items[0].invoiceList : [];
                this.itemToDelete = this.primengTableHelper.records;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.display = false;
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


    //  updateToDraft(params: any, index: number): void {
    //     this.message.confirm(
    //         this.l('DraftWarningMessage', params.journalNo),
    //         (isConfirmed) => {
    //             if (isConfirmed) {
    //                 this.entity.id = params.id;
    //                 if (params.typeCode == 8) {
    //                     this._customerCreditService.updateStatusToDraft(this.entity).subscribe((result) => {
    //                         this.getLists();
    //                         this.notify.info(this.l('SavedSuccessfully'));
    //                     });
    //                 } else {
    //                     this._invoiceService.updateStatusToDraft(this.entity).subscribe((result) => {
    //                         this.getLists();
    //                         this.notify.info(this.l('SavedSuccessfully'));
    //                     });
    //                 }
    //             }
    //         }
    //     );
    // }

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.typeCode == 8) {
                        this._customerCreditService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._invoiceService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                }
            }
        );
    }


    updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    if (params.typeCode == 8) {
                        this._customerCreditService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    } else {
                        this._invoiceService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.getLists();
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
        this.typeCode = params.typeCode;
        this.confirmModal.show(params);
    }


    removeData() {
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        if (this.typeCode == 8) {
            this._customerCreditService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                });
        } else {
            this._invoiceService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                });
        }
    }
    getLockTransaction() {
        this.primengTableHelper.showLoadingIndicator();
        this._lockService.find(
            this.lockInput
        ).subscribe(result => {
            result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id: x.id,
                    lockDate: this.toLocalDate(x.lockDate),
                    isLock: x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime: x.expiredTime,
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),
                    password: x.password,
                });
                this.itemListsLock.push(obj);
            });
        });


    }

    confirm(params: any) {
        if (this.isMultiDelete) {

            this.multiDelete(this.isMultiDelete);
        }
        else {
            //validate lock     
            if (this.itemListsLock) {
                for (let lock of this.itemListsLock) {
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

    }
    confirmPassword(event?: number) {
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];
        this.isConfirm = false;
    }

    // delete(params: any, index: number): void {
    //     this.id = params.id;
    //     this.index = index;
    //     this.typeCode = params.typeCode;
    //     this.confirmModal.show();
    // }

    // confirm() {
    //     this.entity.id = this.id;
    //     this.primengTableHelper.showLoadingIndicator();
    //     if (this.typeCode == 8) {
    //         this._customerCreditService.delete(this.isConfirm ,this.entity.id)
    //             .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
    //             .subscribe((result) => {
    //                 this.primengTableHelper.records.splice(this.index, 1);
    //                 this.paginator.changePage(this.paginator.getPage());
    //             });
    //     } else {
    //         this._invoiceService.delete(this.isConfirm,this.entity.id)
    //             .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
    //             .subscribe((result) => {
    //                 this.primengTableHelper.records.splice(this.index, 1);
    //                 this.paginator.changePage(this.paginator.getPage());
    //             });
    //     }
    // }

    filterSubmit(params: FilterOption) {
        this.filter.fromDate = moment(params.fromDate);
        this.filter.toDate = moment(params.toDate);
        this.filter.items = params.ItemList;
        this.filter.users = params.users;
        this.status = params.journalStatus;
        this.filter.filter = params.filter;
        this.filter.customers = params.customerList;
        this.filter.accounts = params.inventoryAccount;
        this.paidStatus = params.paidStatus ? params.paidStatus : this.paidStatus;
        this.type = params.journalType;
        this.filter.customerTypes = params.customerTypes;
        this.filter.itemIssues = params.itemIssueList;
        this.filter.locations = params.locations;
        this.filter.transactionSaleType = params.transactionSaleTypes;
        this.fromFilterSubmit = true;
        this.filter.classIds = params.classes;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getLists();
    }

    cleanRounding(params: any): void {
        if (params == undefined || params.typeCode != 6) return;

        this.message.confirm(
            this.l('CleanRoundingWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    let input = new CarlEntityDto();
                    input.id = params.id;
                    this.primengTableHelper.showLoadingIndicator();
                    this._invoiceService.cleanRoundingPaidStatus(input)
                        .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                        .subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });

                }
            }
        );
    }

    cleanRoundingCustomerCredit(params: any): void {
        if (params == undefined || params.typeCode == 6) return;

        this.message.confirm(
            this.l('CleanRoundingWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    let input = new CarlEntityDto();
                    input.id = params.id;
                    this.primengTableHelper.showLoadingIndicator();
                    this._customerCreditService.cleanRoundingPaidStatus(input)
                        .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                        .subscribe((result) => {
                            this.getLists();
                            this.notify.info(this.l('SavedSuccessfully'));
                        });

                }
            }
        );

    }
    multiDelete(param: boolean) {
        if (param) {
            var input = new GetListDeleteInput;
            input.ids = this.itemToDelete.filter(f => f.isDelete).map(x => {
                return x.id
            });
            if (input.ids.length > 0) {
                this._invoiceService.multiDelete(input)
                    .pipe(finalize(() => this.isMultiDelete = false))
                    .subscribe(() => {
                        this.getLists();
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
            }
            else {
                this.isMultiDelete = false;
            }
        } else {
            this.isMultiDelete = true;
        }

    }

    checkAll(action: boolean) {
        if (action && this.itemToDelete.length > 0) {
            this.itemToDelete = this.itemToDelete.map(x => {
                x.isDelete = true;
                return x;
            });
            this.primengTableHelper.records = this.primengTableHelper.records.map(x => {
                x.isDelete = true;
                return x;
            });
        }
        else if (!action && this.itemToDelete.length > 0) {
            this.itemToDelete = this.itemToDelete.map(x => {
                x.isDelete = false;
                return x;
            });
            this.primengTableHelper.records = this.primengTableHelper.records.map(x => {
                x.isDelete = false;
                return x;
            });
        }
    }
    check() {
        var orginalCount = this.itemToDelete.length;
        var isDeleteCount = this.itemToDelete.filter(f => f.isDelete).map(x => { return x.id }).length;
        if (orginalCount == isDeleteCount) this.allSelected = true;
        if (orginalCount != isDeleteCount) this.allSelected = false;

    }
    confirmDelete(param): void {
        var input = new GetListDeleteInput;
        input.ids = this.itemToDelete.filter(f => f.isDelete).map(x => {
            return x.id
        });
        if (param && input.ids.length > 0) {
            this.confirmModal.show();
        }
        else {
            this.multiDelete(param);
        }
    }

}
