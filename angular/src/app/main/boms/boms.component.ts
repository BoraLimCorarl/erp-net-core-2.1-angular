import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ItemServiceProxy, EntityDtoOfGuid, CreateOrUpdateCache, GetItemListInput, GetListPropertyFilter, BOMServiceProxy, GetListBomInput, GetListBomExcelInput } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterSactionComponent, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { Title } from '@angular/platform-browser';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { finalize } from 'rxjs/operators';
import { CreateBomComponent } from './create-bom.component';
import { BsModalService } from 'ngx-bootstrap';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { UpdateBomComponent } from './update-bom.component';
import { ViewBOMComponent } from './view-bom.component';
import { ImportExcelBOMComponent } from './import-excel/import-excel.component';



@Component({
    selector: 'app-boms',
    templateUrl: './boms.component.html',
    styleUrls: ['./boms.component.css'],
    animations: [appModuleAnimation()]
})
export class BomsComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "boms-list";
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    filter: GetListBomInput;
    entity: EntityDtoOfGuid;
    displayStatus: boolean = true;
    displayItemTypeFilter: boolean = true;
    displayPurchaseAccountFilter: boolean = true;
    displaySaleAccountFilter: boolean = true;
    displayInventoryAccountFilter: boolean = true;
    displayPropertyFilter: boolean = true;
    indexPage: number = 0;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.boms.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.boms.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.boms.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.setup.boms.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.setup.boms.enable);
    canDetail: boolean = this.permission.isGranted(PermissionName.tenant.setup.boms.detail);
    canImport :  boolean = this.permission.isGranted(PermissionName.tenant.setup.boms.import);
    canExport :  boolean = this.permission.isGranted(PermissionName.tenant.setup.boms.export);
    @ViewChild('uploadModal') uploadModal: ImportExcelBOMComponent;
    tableWidth = {
        no: '100px',
        BOMName: '260px',
        mainItem: '400px',
        qty: '100px',
        default: '100px',
        status: '150px',
        action: '150px'
    };
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;

    constructor(injector: Injector,
        private _bomService: BOMServiceProxy,
        private _cacheService: CacheService,
        private titleService: Title,
        private modalService: BsModalService,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("BOM") + this.corarlApp);
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetListBomInput();   
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.createOrUpdateCache = new CreateOrUpdateCache();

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

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.setMinHeightTable();
    }

    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.refreshList(event, isLoadMore);
        } else {
            this.refreshList(event, isLoadMore);
        }
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";     
        this.filter.isActive = cache.isActive;  
        this.filter.itemIds = cache.ItemList;  
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
        this.filterSaction.updateModel("ItemList",this.filter.itemIds);
       
    }

    private refreshList(event?: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();
        this._bomService.getList(this.filter).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();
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

    create() {
        let modalRef = this.modalService.show(
            CreateBomComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                initialState: {                   
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((x: any) => {                
                this.getLists();       
        });
    }

    update(param: any, index : number) {
        let modalRef = this.modalService.show(
            UpdateBomComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                initialState: {   
                    id: param.id,                
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((x: any) => {
            if (x != null) {
                this.onSelect.emit([x]);
            }
            setTimeout(() => {
                this.getLists();
            }, 10);
        });
    }

    view(param: any, index : number) {
        let modalRef = this.modalService.show(
            ViewBOMComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {   
                    id: param.id,                
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((x: any) => {
            if (x != null) {
                this.onSelect.emit([x]);
            }
            setTimeout(() => {
                this.getLists();
            }, 10);
        });
    }


    importExcel() {
        var fiter = GetListBomExcelInput.fromJS({                    
                filter  : this.filter.filter,
                isActive : this.filter.isActive, 
                itemIds : this.filter.itemIds,                          
        });
        this.uploadModal.show(fiter);
    }
    disable(params: any, index: number): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.name),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._bomService.disable(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].isActive = false;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    enable(params: any, index: number): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.name),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._bomService.enable(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].isActive = true;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }
    delete(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._bomService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.paginator.changePage(this.paginator.getPage());
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

    filterSubmit(params: IOptionFilter): void {
        console.log(params);
        this.filter.isActive = params.isActive;
        this.filter.filter = params.filter;     
        this.filter.itemIds = params.ItemList;
        this.primengTableHelper.isLoading = true;     
        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
               
        this.getLists();
    }
    
}
