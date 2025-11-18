import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterOption, FilterSactionComponent } from './../shared/filter-saction.component';
import {
    EntityDtoOfGuid, ItemReceiptServiceProxy,
    InventoryTransactionServiceProxy, ItemReceiptCustomerCreditServiceProxy,
    ItemIssueServiceProxy, ItemIssueVendorCreditServiceProxy,
    UpdateStatus, Status5, CreateOrUpdateCache, CacheServiceProxy, ItemReceiptOtherServiceProxy, JournalTypes, ItemReceiptAdjustmentServiceProxy, ItemIssueAdjustmentServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy,
    ListInventoryInput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { InventoryTransactionInputDto } from '@app/main/dto/inventoryInputDto';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { ImportExcelItemReceipOrderComponent } from '@app/main/inventory-transactions/import-excel.component';
import { AppConsts } from '@shared/AppConsts';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ImportExcelItemReceiptAdjustmentComponent } from '@app/main/inventory-transactions/import-excel-itemReceiptAdjustment.component';
import { ImportExcelItemIssueAdjustmentComponent } from '@app/main/inventory-transactions/import-excel-itemIssueAdjustment.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { MenuItem } from 'primeng/api';
import { textChangeRangeIsUnchanged } from 'typescript';
import { ChangeDateJournalModalComponent } from './change-date-journal-modal.component';
import { BsModalService } from 'ngx-bootstrap';
@Component({
    selector: 'app-inventory-transaction',
    templateUrl: './inventory-transaction.component.html',
    styleUrls: ['./inventory-transaction.component.css'],
    animations: [appModuleAnimation()]
})
export class InventoryTransactionComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "inventory-transaction";
    tableWidth = {
        no: '60px',
        transactionDate: '170px',
        customerName: '200px',
        type: '150px',
        transactionNo: '160px',
        journalTransactionTypeName : '200px',
        user: '110px',
        partner: '160px',
        total: '160px',
        status: '100px',
        location: '100px',
        action: '60px'
    };
    sidebar: number;
    display: boolean;
    canCreateitemIssue: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemIssue);
    canCreateitemIssueAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemIssueAdjustment);
    canCreateitemIssueOther: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemIssueOther);
    canCreateitemIssueProduction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemIssueProduction);
    canCreateitemIssueTransfer: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemIssueTransfer);
    canCreateitemIssueVendorCredit: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemIssueVendorCredit);

    canCreateitemReceipt: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemReceipt);
    canCreateitemReceiptAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemReceiptAdjustment);
    canCreateitemReceiptCustomerCredit: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemReceiptCustomerCredit);
    canCreateitemReceiptOther: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemReceiptOther);
    canCreateitemReceiptProduction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemReceiptProduction);
    canCreateitemReceiptTransfer: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.createItemReceiptTransfer);

    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.update);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.draft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.void);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.publish);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.delete);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);

    canImportItemReceiptOther: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.importItemReceiptOther);
    canImportItemReceiptAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.importItemReceiptAdjustment);
    canImportItemIssueAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.importItemIssueAdjustment);
    canExportItemReceiptOther: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.exportItemReceiptOther);
    canExportItemReceiptAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.exportItemReceiptAdjustment);
    canExportItemIssueAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.exportItemIssueAdjustment);

    canChangeDate: boolean = this.permission.isGranted(PermissionName.tenant.changeJournalDate);

    @ViewChild('uploadModal') uploadModal: ImportExcelItemReceipOrderComponent;
    @ViewChild('uploadModelForAdjustment') uploadModelForAdjustment: ImportExcelItemReceiptAdjustmentComponent;
    @ViewChild('uploadModelForIssueAdjustment') uploadModelForIssueAdjustment: ImportExcelItemIssueAdjustmentComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filter: ListInventoryInput;
    updateStatus: UpdateStatus;
    // displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    displayItemFilter = true;
    entity: EntityDtoOfGuid;
    displayBillFilter = true;
    displayAccountFilter = true;
    displayVendorFilter = true;
    displayCustomerFilter = true;
    disableFromDate: boolean = true;
    disableToDate: boolean = true
    displayJournalStatus: boolean = true;
    selectDefaultDateName: string = "thisMonth";
    status = Array<Status5>();
    journalTypes = Array<JournalTypes>();
    indexPage: number = 0;
    fromFilterSubmit: any;
    hasItemReceiptFeature: boolean;
    hasItemIssueFeature: boolean;
    id: any;
    index: number;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    type: any;
    cache: any;
    isCollapsed = false;
    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput: GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    autoClose: boolean = true;
    constructor(injector: Injector,
        private _itemInventoryTrasactionService: InventoryTransactionServiceProxy,
        private _itemReceiptService: ItemReceiptServiceProxy,
        private _itemReceiptCustomerCreditService: ItemReceiptCustomerCreditServiceProxy,
        private _itemIssueService: ItemIssueServiceProxy,
        private _itemIssueVendorCreditService: ItemIssueVendorCreditServiceProxy,
        private _itemReceiptOtherSevice: ItemReceiptOtherServiceProxy,
        private _itemReceiptAdjustmentService: ItemReceiptAdjustmentServiceProxy,
        private _itemReceiptIssueAdjustmentService: ItemIssueAdjustmentServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("InventoryTransactions") + this.corarlApp);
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

    tabReceipt: boolean = false;
    tabIssue: boolean = false;
    tabExcel: boolean = false;
    changeHeaderActive(index: number, isActive: boolean) {
        this.autoClose = false;
        if (index == 1) {
            this.tabExcel = false;
            this.tabIssue = false;
            this.tabReceipt = isActive ? false : true;
        }
        else if (index == 2) {
            this.tabExcel = false;
            this.tabReceipt = false;
            this.tabIssue = isActive ? false : true;
        }
        else if (index == 3) {
            this.tabExcel = isActive ? false : true;
            this.tabReceipt = false;
            this.tabIssue = false;
        }
        else {
            this.tabExcel = false;
            this.tabReceipt = false;
            this.tabReceipt = false;
        }
        this.items = [];
        setTimeout(() => {
            this.initSubManu();
        }, 20);

    }
    items: MenuItem[];

    initSubManu() {
        this.items = [
            {
                expanded: this.tabReceipt,
                command: (event) => { this.changeHeaderActive(1, this.tabReceipt) },
                icon: 'icon-m-item-receipt',
                label: this.l('CreateItemReceipt'),
                items: [
                    {
                        visible: this.canCreateitemReceipt,
                        label: this.l('Purchase'),
                        icon: 'icon-Purchase-Create-Item-Receipt',
                        routerLink: '/app/main/item-receipts/create',

                    },
                    {
                        visible: this.canCreateitemReceiptCustomerCredit,
                        label: this.l('SaleReturn'),
                        icon: 'icon-Sale-Return-Create-Item-Receipt',
                        routerLink: '/app/main/item-receipt-customer-credit/create',

                    },
                    // {
                    //     visible : this.canCreateitemReceiptTransfer,
                    //     label: this.l('Transfer'),
                    //     icon: 'icon-Transfer-Create-Item-Receipt',
                    //     routerLink : '/app/main/item-receipt-transfers/create',

                    // },   
                    {
                        visible: this.canCreateitemIssueProduction,
                        label: this.l('Production'),
                        icon: 'icon-Create-Item-Receipt',
                        routerLink: '/app/main/item-receipt-productions/create',

                    },
                    {
                        visible: this.canCreateitemReceiptAdjustment,
                        label: this.l('Adjustment'),
                        icon: 'icon-Stock-Adjustment-Create-Item-Receipt',
                        routerLink: '/app/main/item-receipt-adjustments/create',

                    },
                    {
                        visible: this.canCreateitemReceiptOther,
                        label: this.l('Other'),
                        icon: 'icon-Other-Create-Item-Receipt',
                        routerLink: '/app/main/item-receipt-others/create',

                    },
                ]
            },
            {
                expanded: this.tabIssue,
                command: (event) => { this.changeHeaderActive(2, this.tabIssue) },
                label: this.l('Create') + " " + this.l('ItemIssue'),
                icon: 'icon-m-item-issue',
                items: [
                    {
                        visible: this.canCreateitemIssue,
                        label: this.l('Sale'),
                        icon: 'icon-Sale-Create-Item-Issue',
                        routerLink: '/app/main/item-issues/create',

                    },
                    {
                        visible: this.canCreateitemIssueVendorCredit,
                        label: this.l('PurchaseReturn'),
                        icon: 'icon-Create-Item-Issue',
                        routerLink: '/app/main/item-issue-vendor-credit/create',

                    },
                    // {
                    //     visible : this.canCreateitemIssueTransfer,
                    //     label: this.l('Transfer'),
                    //     icon: 'icon-Transfer-Create-Item-Issue',
                    //     routerLink : '/app/main/item-issue-transfers/create',

                    // },   
                    {
                        visible: this.canCreateitemIssueProduction,
                        label: this.l('Production'),
                        icon: 'icon-Purchase-Return-Create-Item-Issue',
                        routerLink: '/app/main/item-issue-productions/create',

                    },
                    {

                        visible: this.canCreateitemIssueAdjustment,
                        label: this.l('Adjustment'),
                        icon: 'icon-Stock-Adjustment-Create-Item-Issue',
                        routerLink: '/app/main/item-issue-adjustments/create',

                    },
                    {
                        visible: this.canCreateitemIssueOther,
                        label: this.l('Other'),
                        icon: 'icon-Other-Create-Item-Issue',
                        routerLink: '/app/main/item-issue-others/create',

                    },
                ]
            },
            {
                command: (event) => { this.changeHeaderActive(3, this.tabExcel) },
                expanded: this.tabExcel,
                label: this.l('ImportExcel'),
                icon: 'icon-file-excel-o',
                items: [
                    {
                        visible: this.canImportItemReceiptOther,
                        label: this.l('ItemReceiptOther') + " " + this.l('Other'),
                        icon: 'icon-Import-Item-Receipt--Import-Item-ReceiptExcel-',
                        command: (event) => { this.importExcel() },

                    },
                    {
                        icon: 'icon-Other--Import-Item-Receipt-Excel-',
                        visible: this.canImportItemReceiptAdjustment,
                        label: this.l('ItemReceiptAdjustment') + " " + this.l('Adjustment'),
                        command: (event) => { this.importExcelForAdjustment() },

                    },
                    {
                        icon: 'icon-Stock-Adjustment--Import-Item-Receipt-Excel-',
                        visible: this.canImportItemIssueAdjustment,
                        label: this.l('ItemIssueAdjustment') + " " + this.l('Adjustment'),
                        command: (event) => { this.importExcelForIssueAdjustment() },

                    },

                ]
            }

        ];
    }
    ngOnInit() {


        this.initSubManu();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new ListInventoryInput();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.entity = new EntityDtoOfGuid();
        // get check if has feature of item receipt 
        this.hasItemReceiptFeature = !this.appSession.tenant.autoPostBill;
        // get check if has item issue feature 
        this.hasItemIssueFeature = !this.appSession.tenant.autoPostInvoice;
        this.updateStatus = new UpdateStatus();

        this.initPaginatorFromCache();

        this.initPaginatorFromCache();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [10, 2, 6];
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
        this.filter.users = params.users;
        this.filter.customers = params.customerList;
        this.filter.lcoations = params.locations;
        this.journalTypes = params.journalType;
        this.filter.accounts = params.inventoryAccount;
        this.filter.vendors = params.vendorList;
        this.fromFilterSubmit = true;
        this.filter.propertyDics = params.properties;
        this.filter.journalTransactionTypeIds = params.journalTransactionTypeIds;
        this.filter.inventoryTypes = params.inventoryTypes;
        if (!this.filter.fromDate || (moment(this.filter.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD"))) {
            this.filter.fromDate = undefined;
        }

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
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
        this.getLockTransaction();
        this.autoClose = true;
        this.tabExcel = false;
        this.tabIssue = false;
        this.tabReceipt = false;
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.customers = cache.customerList;
        this.filter.vendors = cache.vendorList;
        this.filter.accounts = cache.inventoryAccount;
        this.status = cache.journalStatus;
        this.filter.items = cache.ItemList;
        this.journalTypes = cache.journalType;
        this.filter.propertyDics = cache.properties;
        this.filter.fromDate = moment(new Date(cache.fromDate));
        this.filter.toDate = moment(new Date(cache.toDate));
        this.selectDefaultDateName = cache.monthSelected ? _.camelCase(cache.monthSelected) : '';
        if (this.selectDefaultDateName == "asOfToday") {
            this.filterSaction.disableToDate = false;
        }

        if (!this.filter.fromDate || (moment(this.filter.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD"))) {
            this.filter.fromDate = undefined;
        }


        this.filter.lcoations = cache.locations;
        this.filter.journalTransactionTypeIds = cache.journalTransactionTypeIds;
        this.filter.inventoryTypes = cache.inventoryTypes;
        this.filterSaction.updateModel("locations", this.filter.lcoations);
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("journalStatus", this.status);
        this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("customerList", this.filter.customers);
        this.filterSaction.updateModel("vendorList", this.filter.vendors);
        this.filterSaction.updateModel("inventoryAccount", this.filter.accounts);
        this.filterSaction.updateModel("fromDate", new Date(cache.fromDate));
        this.filterSaction.updateModel("toDate", new Date(cache.toDate));
        this.filterSaction.updateModel("journalType", this.journalTypes);
        this.filterSaction.propertiesTemp = this.filter.propertyDics;
        this.filterSaction.updateModel("journalTransactionTypeIds", this.filter.journalTransactionTypeIds);      
        this.filterSaction.updateModel("inventoryTypes",this.filter.inventoryTypes);
        if (!this.fromFilterSubmit) {
            this.filterSaction.selectDate({ value: this.selectDefaultDateName });
        }

    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._itemInventoryTrasactionService.getListInventoryTransaction(this.filter).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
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


    private updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;

                    //item receipt 
                    if (params.type == 13) {
                        this._itemReceiptCustomerCreditService.updateStatusToDraft(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 1;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }

                    if (params.type == 12 || params.type == 11 || params.type == 10 || params.type == 3) {
                        this._itemReceiptService.updateStatusToDraft(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 1;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }

                    //item issue
                    if (params.type == 17) {
                        this._itemIssueVendorCreditService.updateStatusToDraft(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 1;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                    if (params.type == 7 || params.type == 16 || params.type == 15 || params.type == 14) {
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
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;

                    //item receipt 
                    if (params.type == 13) {
                        this._itemReceiptCustomerCreditService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 2;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }

                    if (params.type == 12 || params.type == 11 || params.type == 10 || params.type == 3) {
                        this._itemReceiptService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 2;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }

                    //item issue
                    if (params.type == 17) {
                        this._itemIssueVendorCreditService.updateStatusToPublish(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 2;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                    if (params.type == 7 || params.type == 16 || params.type == 15 || params.type == 14) {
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
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;

                    //item receipt 
                    if (params.type == 13) {
                        this._itemReceiptCustomerCreditService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 3;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }

                    if (params.type == 12 || params.type == 11 || params.type == 10 || params.type == 3) {
                        this._itemReceiptService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 3;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }

                    //item issue
                    if (params.type == 17) {
                        this._itemIssueVendorCreditService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 3;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                    if (params.type == 7 || params.type == 16 || params.type == 15 || params.type == 14) {
                        this._itemIssueService.updateStatusToVoid(this.entity).subscribe((result) => {
                            this.primengTableHelper.records[index].status = 3;
                            this.notify.info(this.l('SavedSuccessfully'));
                        });
                    }
                }
            }
        );
    }

    removeData() {
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        if (this.type == 13) {
            this._itemReceiptCustomerCreditService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                });
        }
        else if (this.type == 12 || this.type == 23 || this.type == 11 || this.type == 10 || this.type == 3) {
            this._itemReceiptService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                });
        }
        // item issue
        else if (this.type == 17) {
            this._itemIssueVendorCreditService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
                .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
                .subscribe((result) => {
                    this.primengTableHelper.records.splice(this.index, 1);
                    this.paginator.changePage(this.paginator.getPage());
                });
        }
        else if (this.type == 7 || this.type == 22 || this.type == 16 || this.type == 15 || this.type == 14) {
            this._itemIssueService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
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
    confirmPassword(event?: number) {
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];
        this.isConfirm = false;
    }


    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.journalNo;
        this.index = index;
        this.type = params.type;
        this.confirmModal.show(params);
    }

   

    // confirm() {
    //     this.entity.id = this.id;
    //     this.primengTableHelper.showLoadingIndicator();
    //     if (this.type == 13)
    //     {
    //         this._itemReceiptCustomerCreditService.delete(this.isConfirm,this.entity.id)
    //             .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
    //             .subscribe((result) => {
    //                 this.primengTableHelper.records.splice(this.index, 1);
    //                 this.paginator.changePage(this.paginator.getPage());
    //             });
    //     }
    //     else if (this.type == 12 || this.type == 23 || this.type == 11 || this.type == 10 || this.type == 3)
    //     {
    //         this._itemReceiptService.delete(this.isConfirm,this.entity.id)
    //             .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
    //             .subscribe((result) => {
    //                 this.primengTableHelper.records.splice(this.index, 1);
    //                 this.paginator.changePage(this.paginator.getPage());
    //             });
    //     }
    //     //item issue
    //     else if (this.type == 17)
    //     {
    //         this._itemIssueVendorCreditService.delete(this.isConfirm,this.entity.id)
    //             .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
    //             .subscribe((result) => {
    //                 this.primengTableHelper.records.splice(this.index, 1);
    //                 this.paginator.changePage(this.paginator.getPage());
    //             });
    //     }
    //     else if (this.type == 7 || this.type == 22 || this.type == 16 || this.type == 15 || this.type == 14)
    //     {
    //         this._itemIssueService.delete(this.isConfirm,this.entity.id)
    //             .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
    //             .subscribe((result) => {
    //                 this.primengTableHelper.records.splice(this.index, 1);
    //                 this.paginator.changePage(this.paginator.getPage());
    //             });
    //     }

    // }

    importExcel(): void {
        this.uploadModal.show();
        this.autoClose = true;
        this.tabExcel = false;
        this.tabIssue = false;
        this.tabReceipt = false;
    }
    exportExcel() {
        this.primengTableHelper.isLoading = true;
        this._itemReceiptOtherSevice.exportExcelTamplate()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    tabButtonClose(): void {
        this.autoClose = true;
        this.tabExcel = false;
        this.tabIssue = false;
        this.tabReceipt = false;
    }
    importExcelForAdjustment() {
        this.uploadModelForAdjustment.show();
        this.autoClose = true;
        this.tabExcel = false;
        this.tabIssue = false;
        this.tabReceipt = false;
    }
    exportExcelForAdjustment() {
        this.primengTableHelper.isLoading = true;
        this._itemReceiptAdjustmentService.exportExcelTamplate()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }


    importExcelForIssueAdjustment() {
        this.uploadModelForIssueAdjustment.show();
        this.autoClose = true;
        this.tabExcel = false;
        this.tabIssue = false;
        this.tabReceipt = false;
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

    showChangeDate(journalId: any, date :any): void {
        let modalRef = this.modalService.show(
            ChangeDateJournalModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md',
                initialState: {
                    journalId: journalId,
                    date : this.toLocalDate(date),
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
            this.getLists();
        });
    }

}
