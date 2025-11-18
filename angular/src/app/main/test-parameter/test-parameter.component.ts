import { AfterContentChecked, ChangeDetectorRef, Component, HostListener, Injector, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CacheService } from '@app/main/shared/cache.service';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheServiceProxy, CreateOrUpdateCache, EntityDtoOfInt64, GetLocationListInput, TestParameterServiceProxy } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { CreateTestParameterModalComponent } from './create-test-parameter-modal.component';
import { EditTestParameterModalComponent } from './edit-test-parameter-modal.component';



@Component({
    selector: 'app-test-parameter',
    templateUrl: './test-parameter.component.html',
    styleUrls: ['./test-parameter.component.css'],
  animations: [appModuleAnimation()]
})
export class TestParameterComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
   
    @ViewChild('createTestParameterModal') createTestParameterModal: CreateTestParameterModalComponent;
    @ViewChild('editTestParameterModal') editTestParameterModal: EditTestParameterModalComponent;

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    displayStatus: boolean = true;
    cacheName = 'testParameterCache';
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.qcTest.testParameters.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.qcTest.testParameters.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.qcTest.testParameters.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.qcTest.testParameters.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.qcTest.testParameters.enable);
    numberPageSize: number = 0;
    filter: GetLocationListInput;
    tableWidth = {
        no: '40px',
        name: '120px',
        testSource: '100px',
        limitReferenceNote: '120px',
        status: '80px',
        action: '50px'
    };
    sidebar: number;
    display: boolean;
    id: any;
    cache: any;

    constructor(injector: Injector,
        private _testParameterService: TestParameterServiceProxy,
        private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("TestParameter") + this.corarlApp);
    }
    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 40;
        this.setMinHeightTable();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 40;
        this.createOrUpdateCache = new CreateOrUpdateCache();
        this.filter = new GetLocationListInput();
        this.filter.isActive = true;

        this.filterSaction.loaded.subscribe(f => {
            this.filterSaction.model.isActive = this.filter.isActive;
        });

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
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
    }

    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();
        this._testParameterService.getList(
            this.filter.isActive,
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
    private createNew(): void {
        this.createTestParameterModal.show();
    }

    edit(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editTestParameterModal.show(copyParams);
    }

    enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.locationName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._testParameterService.enable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.locationName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._testParameterService.disable(data).subscribe((result) => {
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
        this._testParameterService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.getLists();
            });
    }

    filterSubmit(params: any): void {
        this.filter.filter = params.filter;
        this.filter.isActive = params.isActive;
        this.primengTableHelper.isLoading = true;

        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
       
        this.getLists();
    }
}
