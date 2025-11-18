import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CreateAccountModalComponent } from './create-account-modal.component';
import { EditAccountModalComponent } from './edit-account-modal.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import {
    ChartOfAccountServiceProxy, ChartAccountDetailOutput, EntityDtoOfGuid,
    GetChartAccountListInput, CacheServiceProxy, CreateOrUpdateCache
} from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';

import { Table } from 'primeng/components/table/table';
import { CacheService } from '@app/main/shared/cache.service';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { ImportExcelChartOfAccountComponent } from '@app/main/chart-of-account/import-excel.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';


@Component({
    selector: 'app-chart-of-account',
    templateUrl: './search.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})

export class ChartOfAccountComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    @ViewChild('uploadModal') uploadModal: ImportExcelChartOfAccountComponent;
    @ViewChild('createChartofAccountModal') createAccountModalComponent: CreateAccountModalComponent;
    @ViewChild('editChartofAccountModal') editAccountModalComponent: EditAccountModalComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    numberPageSize: number = 0;
    canCreateAccount: boolean = this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.create);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.update);
    canDeleteAccount: boolean = this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.delete);
    canDisableAccount: boolean = this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.disable);
    canEnableAccount: boolean = this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.enable);
    displayStatus: boolean = true;
    displayAccountType: boolean = true;
    model: ChartAccountDetailOutput[] = [];
    //Filters    
    filter: GetChartAccountListInput;
    isActive: boolean = true;
    accountTypeLists: any;
    selectedAll: any;
    canExport: boolean = this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.exportExcel);
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.importExcel);
    canImport: boolean = this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.importExcel);
    cacheName = 'chart-of-account';
    cache: any;

    tableWidth = {
        no: '40px',
        accountCode: '150px',
        accountName: '180px',
        accountType: '150px',
        isSubAccountOf: '180px',
        tax: '150px',
        description: '150px',
        balance: '150px',
        status: '100px',
        action: '60px'
    };
    id: any;
    sidebar: number;
    display: boolean;
    constructor(injector: Injector,
        private _chartOfAccountService: ChartOfAccountServiceProxy,
        private _cacheService: CacheService,
        private titleService: Title,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef
    ) { 
        super(injector);
        this.titleService.setTitle(this.l("ChartOfAccount") + this.corarlApp);
    }

    ngOnInit() {
        this.filter = new GetChartAccountListInput();
        this.createOrUpdateCache = new CreateOrUpdateCache();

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

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }


    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    getChartOfAccountList(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.refreshList(event, isLoadMore);
        } else {
            this.refreshList(event, isLoadMore);
        }
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.accountTypes = cache.accountTypes;
        this.filter.isActive = cache.isActive;

        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
        this.filterSaction.updateModel("accountTypes", this.filter.accountTypes);
    }


    private refreshList(event: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();
        this._chartOfAccountService.getList(
            this.filter.accountTypes,
            this.filter.isActive,
            this.filter.listChartOfAccounts,
            true,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe((result) => {
            this.numberPageSize = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.display = false;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.records = result.items;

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

    createNewChartOfAccount(): void {
        this.createAccountModalComponent.show();
    }

    delete(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._chartOfAccountService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.reloadPage();
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }


    edit(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editAccountModalComponent.show(copyParams);
    }

    enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.accountName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._chartOfAccountService.enable(data).subscribe((result) => {
                        this.reloadPage();
                    });
                }
            }
        );
    }

    disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.accountName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._chartOfAccountService.disable(data).subscribe((result) => {
                        this.reloadPage();
                    });
                }
            }
        );
    }
    
    filterSubmit(params: any): void {
        this.filter.isActive = params.isActive;
        this.filter.filter = params.filter;
        this.filter.accountTypes = params.accountTypes;
        this.primengTableHelper.isLoading = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getChartOfAccountList();
    }

    importExcel() {
        this.uploadModal.show();
    }

    exportExcel() {
        this.primengTableHelper.isLoading = true;
        this._chartOfAccountService.exportExcel()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    exportPdf() {
        this.primengTableHelper.isLoading = true;

        this._chartOfAccountService.exportPDF()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }
   
}

/**************************************************************
 * Master root of layout of chart of account
 * for view sub of like list, edit, create, delete and disable
 **************************************************************/
// @Component({
//     selector: 'app-chart-of-account-root',
//     template: '<router-outlet></router-outlet>',
// })
// export class ChartOfAccountRootComponent{}
