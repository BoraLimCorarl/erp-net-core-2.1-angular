import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemServiceProxy, EntityDtoOfGuid, CreateOrUpdateCache, CacheServiceProxy, GetItemListInput, GetListPropertyFilter } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { CreateItemModalComponent } from './create-modal.component';
import { ViewItemModalComponent } from './view-modal.component';
import { EditItemModalComponent } from './edit-modal.component';
import { FilterSactionComponent, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { ImportExcelItemComponent } from '@app/main/items/import-excel.component';
import { Title } from '@angular/platform-browser';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ImportExcelItemEditComponent } from './import-excel-edit.component';
import { PrintBarcodeComponent } from './print-barcode/print-barcode.component';
import { ImportExcelItemEditPropertyComponent } from './import-excel-edit-property.component';


@Component({
    selector: 'app-items',
    templateUrl: './items.component.html',
    styleUrls: ['./items.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemsComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('uploadModal') uploadModal: ImportExcelItemComponent;
    @ViewChild('uploadEditModal') uploadEditModal: ImportExcelItemEditComponent;
    @ViewChild('uploadEditPropertyModal') uploadEditPropertyModal: ImportExcelItemEditPropertyComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('createModal') createModal: CreateItemModalComponent;
    @ViewChild('editModal') editModal: EditItemModalComponent;
    @ViewChild('viewModal') viewModal: ViewItemModalComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "item-list";

    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.exportPdf);
    canExport: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.exportExcel);
    canImport: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.importExcel);
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.enable);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.canSeePrice);
    canFIlterAccount: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.canFilterAccount);
    canViewPropertyItem: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.get);
    canView : boolean = this.permission.isGranted(PermissionName.tenant.setup.items.detail);
    filter: GetItemListInput;
    entity: EntityDtoOfGuid;
    displayStatus: boolean = true;
    displayItemTypeFilter: boolean = true;
    displayPurchaseAccountFilter: boolean = true;
    displaySaleAccountFilter: boolean = true;
    displayInventoryAccountFilter: boolean = true;
    displayPropertyFilter: boolean = true;
    indexPage: number = 0;

    tableWidth = {
        no: '40px',
        itemCode: '160px',
        itemName: '200px',
        itemType: '150px',
        costPrice: '160px',
        salePrice: '160px',
        status: '100px',
        action: '60px'
    };
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;

    @ViewChild('printBarcodeComponent') printBarcodeComponent: PrintBarcodeComponent;
    constructor(injector: Injector,
        private _itemService: ItemServiceProxy,
        private _cacheServiceAPI: CacheServiceProxy,
        private _cacheService: CacheService,
        private titleService: Title,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("Item") + this.corarlApp);
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetItemListInput();
        this.filter.propertyDics = new  Array<GetListPropertyFilter>();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 50;
        this.filter.usePagination = true;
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
        this.filter.inventoryAccount = cache.inventoryAccount;
        this.filter.isActive = cache.isActive;
        this.filter.saleAccount = cache.saleAccount;
        this.filter.purchaseAccount = cache.purchaseAccount;
        this.filter.itemTypes = cache.itemTypes;
        this.filter.propertyDics = cache.properties;

        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
        this.filterSaction.updateModel("inventoryAccount", this.filter.inventoryAccount);
        this.filterSaction.updateModel("saleAccount", this.filter.saleAccount);
        this.filterSaction.updateModel("purchaseAccount", this.filter.purchaseAccount);
        this.filterSaction.updateModel("itemTypes", this.filter.itemTypes);
        this.filterSaction.propertiesTemp = this.filter.propertyDics;
    }

    private refreshList(event?: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();
        this._itemService.getList(this.filter).subscribe((result) => {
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

    createNewItem(): void {
        this.createModal.show();
    }

    edit(params: any): void {
        this.editModal.show(params.id);
    }

    view(params: any): void {
        this.viewModal.show(params.id);
    }

    disable(params: any, index: number): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.itemName),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._itemService.disable(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].isActive = false;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    enable(params: any, index: number): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.itemName),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._itemService.enable(this.entity).subscribe((result) => {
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
        this._itemService.delete(this.id)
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
        //this.filter.properties = params.properties;
        this.filter.itemTypes = params.itemTypes;
        this.filter.purchaseAccount = params.purchaseAccount;
        this.filter.saleAccount = params.saleAccount;
        this.filter.inventoryAccount = params.inventoryAccount;
        this.primengTableHelper.isLoading = true;
        this.filter.propertyDics = params.properties;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
               
        this.getLists();
    }
    exportExcel() {
        this.primengTableHelper.isLoading = true;

        if(this.hasAccountingFeature){
            this._itemService.exportExcel(this.filter)
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
        }
        else{
            this._itemService.exportExcelHasDefaultAccount(this.filter)
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
        }
        
    }
    exportPdf() {
        this.primengTableHelper.isLoading = true;
        this._itemService.exportPDF()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    importExcelUpdate() {
        this.uploadEditModal.show(this.filter);
    }

    importExcelUpdateProperty() {
        this.uploadEditPropertyModal.show(this.filter);
    }

    importExcel() {
        this.uploadModal.show(this.filter);
    }

    printBarcode() {        
        this.printBarcodeComponent.show();
    }
}
