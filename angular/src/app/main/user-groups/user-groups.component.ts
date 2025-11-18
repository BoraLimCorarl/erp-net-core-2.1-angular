import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { UserGroupServiceProxy, GetListUserGroupInput, EntityDtoOfInt64, CreateOrUpdateCache, CacheServiceProxy, EntityDtoOfGuid } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';
import { Title } from '@angular/platform-browser';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { CacheService } from '@app/main/shared/cache.service';
import { Table } from 'primeng/table';
import { CreateUserGroupsModalComponent } from '@app/main/user-groups/create-user-groups-modal/create-user-groups-modal.component';
import { EditUserGroupsModalComponent } from '@app/main/user-groups/edit-user-groups-modal/edit-user-groups-modal.component';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';

@Component({
    selector: 'app-user-groups',
    templateUrl: './user-groups.component.html',
    styleUrls: ['./user-groups.component.css'],
    animations: [appModuleAnimation()]
})
export class UserGroupsComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = 'userGroup';
    numberPageSize: number = 0;
    @ViewChild('createUserGroupModal') createUserGroupModal: CreateUserGroupsModalComponent;
    @ViewChild('editUserGroupModal') editUserGroupModal: EditUserGroupsModalComponent;

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.administrator.userGroups.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.administrator.userGroups.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.administrator.userGroups.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.administrator.userGroups.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.administrator.userGroups.enable);

    filter: GetListUserGroupInput;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    id: any;
    sidebar: number;
    display: boolean;
    constructor(injector: Injector,
        private _usrGroupService: UserGroupServiceProxy,
        private titleService: Title, private _cacheService: CacheService,
        private _cacheServiceAPI: CacheServiceProxy,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("UserGroup") + this.corarlApp);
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
        this.filter = new GetListUserGroupInput();
    }

    getLists(event?: LazyLoadEvent): void {
        this.primengTableHelper.showLoadingIndicator();
        let cache = this._cacheService.getCache(this.cacheName);
        if (cache) {
            this.setDefaultValue(cache.filter, true);
            this.initList(event);
        } else {
            this.initList(event);
        }
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.isActive = cache.isActive;
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        this.filterSaction.updateModel("isActive", this.filter.isActive);
    }

    private initList(event) {
        this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();
        this._usrGroupService.getList(
            this.filter.isActive,
            true,
            false,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe(result => {
            this.numberPageSize = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();
            this.display = false;
        });
    }


    private reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    // create new popup
    private createNew(): void {
        this.createUserGroupModal.show();
    }

    private edit(params: any): void {
        this.editUserGroupModal.show(params.id);
    }

    private enable(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.name),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._usrGroupService.enable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    private disable(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.name),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfGuid({ id: params.id });
                    this._usrGroupService.disable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }


    remove(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._usrGroupService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.getLists();
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }


    filterSubmit(params: any): void {
        this.filter.filter = params.filter;
        this.filter.isActive = params.isActive;
        this.primengTableHelper.isLoading = true;
        this._cacheService.setCache(this.cacheName, { filter: params });
        
        this.getLists();
    }

}
