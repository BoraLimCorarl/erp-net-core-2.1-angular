import { Component, OnInit, Injector, ViewChild, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CreateOrUpdateCache, JournalTransactionTypeAppserviceServiceProxy, EntityDtoOfGuid, GetListJournalTransactionTypeInput, InventoryTransactionType } from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';


import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import { FilterSactionComponent, FilterOption } from '@app/main/shared/filter-saction.component';
import { Table } from 'primeng/table';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { finalize } from 'rxjs/operators';
import { BsModalService } from 'ngx-bootstrap';
import { CreateJounalTransactionTypeModalComponent } from './create-jounal-transaction-type-modal.component';
import { UpdateJounalTransactionTypeModalComponent } from './update-jounal-transaction-type-modal.component';
@Component({
  selector: 'jounal-transaction-type',
  templateUrl: './journal-transaction-type.component.html',
  styleUrls: ['./journal-transaction-type.component.css'],
  animations: [appModuleAnimation()]
})
export class JounalTransactionTypeComponent extends AppComponentBase implements OnInit {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;  
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    cacheName = 'TransactionType';
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.inventory.journalTransactionType.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.inventory.journalTransactionType.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.inventory.journalTransactionType.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.inventory.journalTransactionType.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.inventory.journalTransactionType.enable);
   
    numberPageSize: number = 0;
    filter: GetListJournalTransactionTypeInput;
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;
    inventoryTransactionType : any[];
    constructor(injector: Injector,
        private _lotService: JournalTransactionTypeAppserviceServiceProxy,
        private _cacheService: CacheService,   
        private modalService: BsModalService,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("JournalTransactionType") + this.corarlApp);
    }
   

    ngOnInit() {
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetListJournalTransactionTypeInput();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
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
        this.filter.inventoryTransactionType = cache.transactionTypeIds;
        this.inventoryTransactionType = cache.transactionTypeIds;    
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
        this.filterSaction.updateModel("transactionTypeIds", this.inventoryTransactionType);
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
       // this.filter.inventoryTransactionType = this.inventoryTransactionType;
        this.primengTableHelper.showLoadingIndicator();
        this._lotService.getList(
            this.filter.isActive,
            null,
            this.inventoryTransactionType,     
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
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

    // create new popup
    createNew(isIssue : boolean): void {
        let modalRef = this.modalService.show(
            CreateJounalTransactionTypeModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    isIssue : isIssue,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
           this.getLists();
        });
    }

    edit(params: any): void {
        let modalRef = this.modalService.show(
            UpdateJounalTransactionTypeModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    isIssue : params.isIssue,
                    id : params.id
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
           this.getLists();
        });
    }

    enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.name),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._lotService.enable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.name),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._lotService.disable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    remove(params: any): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._lotService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.getLists();
                this.paginator.changePage(this.paginator.getPage());
            });
    }


    filterSubmit(params: FilterOption): void {
        this.filter.filter = params.filter;
        this.filter.isActive = params.isActive;
        this.inventoryTransactionType =params.transactionTypeIds;
        this.primengTableHelper.isLoading = true;
        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getLists();
    }
}
