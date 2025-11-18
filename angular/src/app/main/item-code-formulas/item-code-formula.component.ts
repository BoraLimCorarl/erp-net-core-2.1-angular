import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { EntityDtoOfGuid, CreateOrUpdateCache, CacheServiceProxy, PropertyFormulaServiceProxy, EntityDtoOfInt64, GetListFomularPropertyInput, TenantDetailOutput, CreateOrUpdateAutoItemCodeInput } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { FilterSactionComponent, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { finalize } from 'rxjs/operators';
import { Title } from '@angular/platform-browser';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { BsModalService } from 'ngx-bootstrap';
import { CreateOrUpdateItemCodeFormulaComponent } from './create-update-item-code-formula.component';
import { ViewItemCodeFormulaComponent } from './view-item-code-formula.component';
import { NgForm } from '@angular/forms';



@Component({
    selector: 'item-code-formula',
    templateUrl: './item-code-formula.component.html',
    styleUrls: ['./item-code-formula.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemCodeFormulaComponent extends AppComponentBase implements OnInit, AfterContentChecked {


    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "item-formula-list";
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemFormulas.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemFormulas.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemFormulas.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemFormulas.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemFormulas.enable);
    canDetail: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemFormulas.detail);
    filter: GetListFomularPropertyInput;
    entity: EntityDtoOfGuid;
    indexPage: number = 0;
    radio: number = 1;
    radioSelected :number= 1;
   
    saving: boolean = false;
    isLoading: boolean = false;
    modelTenant = new CreateOrUpdateAutoItemCodeInput();
    tableWidth = {
        no: '40px',
        name: '160px',
        status: '100px',
        action: '60px',
        itemType : "200px"
    };
    id: any;
    sidebar: number;
    display: boolean;
    cache: any;
    constructor(injector: Injector,
        private _itemCodeFormulaService: PropertyFormulaServiceProxy,
        private _cacheService: CacheService,
        private titleService: Title,
        private cdref: ChangeDetectorRef,
        private modalService: BsModalService) {
        super(injector);
        this.titleService.setTitle(this.l("ItemCodeFormula") + this.corarlApp);
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetListFomularPropertyInput();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 160;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.modelTenant.prefix = "ITM";
        this.modelTenant.itemCode = "0001";
        this.getDetail();
        this.initPaginatorFromCache();
        this.saving = false;
        this.isLoading = false;
        
    }

    handleChange(param: any) {
        let message = "";
        if (param == 0) {
            message = "ChangeToCustomItemCode";
        } else if (param == 1) {
            message = "ChangeToFormulaItemCode";
        }

        this.message.confirm(
            this.l(message),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = CreateOrUpdateAutoItemCodeInput.fromJS({
                        itemCodeSetting: param
                    });
                    this._itemCodeFormulaService.updateItemCodeSetting(data).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));      
                        this.radioSelected = param; 
                        if (this.radioSelected == 1) {
                            this.refreshList();
                        }             
                    });                               
                }
                else{
                    this.radio = this.radioSelected;
                }
               
            }
            
        );
        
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
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 160;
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
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
    }

    private refreshList(event?: LazyLoadEvent, isLoadMore = false) {
        this.setMinHeightTable();
        this._itemCodeFormulaService.getList(this.filter.isActive, this.filter.filter, this.filter.sorting, this.filter.maxResultCount, this.filter.skipCount).subscribe((result) => {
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

    disable(params: any, index: number): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.name),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._itemCodeFormulaService.disable(data).subscribe((result) => {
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
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._itemCodeFormulaService.enable(data).subscribe((result) => {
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
        this._itemCodeFormulaService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.paginator.changePage(this.paginator.getPage());
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }


    filterSubmit(params?: IOptionFilter): void {
        this.filter.isActive = params.isActive;
        this.filter.filter = params.filter;
        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        this.getLists();
    }

    createOrUpdateItem(isUpdate: boolean, id?: number) {
        let modalRef = this.modalService.show(
            CreateOrUpdateItemCodeFormulaComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    id: id,
                    isUpdate: isUpdate,
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((x: any) => {
            if (x != null) {
                this.onSelect.emit([x]);
            }
            this.getLists();
        });
    }

    viewItemCodeFormula(id?: number) {
        let modalRef = this.modalService.show(
            ViewItemCodeFormulaComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    id: id,
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((x: any) => {
            if (x != null) {
                this.onSelect.emit([x]);
            }
            this.getLists();
        });
    }
    save(form: NgForm) {
        this.saving = true;
        this.isLoading = true;
        if (form.valid) {
            this._itemCodeFormulaService.updateAutoItemCode(this.modelTenant)
                .pipe(finalize(() => this.isLoading = false))
                .subscribe((result) => {
                    this.notify.info(this.l('SavedSuccessfully'));
                    this.saving = false;
                });
        }
        this.saving = false;
    }

    getDetail() {
        this._itemCodeFormulaService.getTenantDefaultItemCode()
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.modelTenant = result;
                this.radio = result.itemCodeSetting;       
                this.radioSelected = result.itemCodeSetting;  
                if (this.radio == 1) {
                    this.refreshList();
                }
            });

    }

}
