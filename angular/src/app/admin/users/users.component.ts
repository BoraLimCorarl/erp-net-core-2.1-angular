import { NotifyService } from '@abp/notify/notify.service';
import { Component, Injector, ViewChild, ViewEncapsulation } from '@angular/core';
import { Http } from '@angular/http';
import { ActivatedRoute } from '@angular/router';
import { AppConsts } from '@shared/AppConsts';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EntityDtoOfInt64, TokenAuthServiceProxy, UserListDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { CreateOrEditUserModalComponent } from './create-or-edit-user-modal.component';
import { EditUserPermissionsModalComponent } from './edit-user-permissions-modal.component';
import { ImpersonationService } from './impersonation.service';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmDeativatePopupComponent } from '@app/shared/common/custom/confirm-deativate-popup.component';
@Component({
    templateUrl: './users.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})
export class UsersComponent extends AppComponentBase {

    @ViewChild('createOrEditUserModal') createOrEditUserModal: CreateOrEditUserModalComponent;
    @ViewChild('editUserPermissionsModal') editUserPermissionsModal: EditUserPermissionsModalComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmDeativatePopupModal') confirmDeativatePopupModal: ConfirmDeativatePopupComponent;

    //Filters
    advancedFiltersAreShown = false;
    filterText = '';
    selectedPermission = '';
    role: number = undefined;
    onlyLockedUsers = false;
    id: any;
    userName: string;
    isActive : boolean = null;
    deactivate : boolean = null;
    isHasTenant : boolean =false;
    constructor(
        injector: Injector,
        public _impersonationService: ImpersonationService,
        private _http: Http,
        private _userServiceProxy: UserServiceProxy,
        private _notifyService: NotifyService,
        private _fileDownloadService: FileDownloadService,
        private _tokenAuth: TokenAuthServiceProxy,
        private _activatedRoute: ActivatedRoute
    ) {
        super(injector);
        this.filterText = this._activatedRoute.snapshot.queryParams['filterText'] || '';
    }

    getUsers(event?: LazyLoadEvent) {
        this.isHasTenant = this.appSession.tenantId != undefined ? true : false;
        if (this.primengTableHelper.shouldResetPaging(event)) {
            this.paginator.changePage(0);

            return;
        }

        this.primengTableHelper.showLoadingIndicator();

        this._userServiceProxy.getUsers(
            this.filterText,
            this.permission ? this.selectedPermission : undefined,
            this.isActive != null ? this.isActive : undefined,
            this.deactivate != null ? this.deactivate : undefined,
            this.role,
            this.onlyLockedUsers,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe(result => {
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.records = result.items;
        });
    }

    filters = function (arg, deactivate = false) {
           
        if (deactivate) {
            this.isActive = null;
            this.deactivate = true;
        } else {
            this.deactivate = null;
            this.isActive = arg;
        }      
        this.getUsers();
    };

    unlockUser(record): void {
        this._userServiceProxy.unlockUser(new EntityDtoOfInt64({ id: record.id })).subscribe(() => {
            this.notify.success(this.l('UnlockedTheUser', record.userName));
        });
    }

    getRolesAsString(roles): string {
        let roleNames = '';

        for (let j = 0; j < roles.length; j++) {
            if (roleNames.length) {
                roleNames = roleNames + ', ';
            }

            roleNames = roleNames + roles[j].roleName;
        }

        return roleNames;
    }

    getLocationAsString(LocationName :any = []): string {
        let LocationNames = '';

        for (let j = 0; j < LocationName.length; j++) {
            if (LocationNames.length) {
                LocationNames = LocationNames + ', ';
            }

            LocationNames = LocationNames + LocationName[j];
        }     
        return LocationNames;
    }

    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    exportToExcel(): void {
        this._userServiceProxy.getUsersToExcel()
            .subscribe(result => {
                this._fileDownloadService.downloadTempFile(result);
            });
    }

    createUser(): void {
        this.createOrEditUserModal.show();
    }

   
    confirm() {
        if (this.userName === AppConsts.userManagement.defaultAdminUserName) {
            this.message.warn(this.l('{0}UserCannotBeDeleted', AppConsts.userManagement.defaultAdminUserName));
            return;
        }
        this.primengTableHelper.showLoadingIndicator();
        this._userServiceProxy.deleteUser(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.reloadPage();
                this.notify.success(this.l('SuccessfullyDeleted'));
            });
    }


    deleteUser(user: UserListDto): void {
        this.id = user.id;
        this.userName = user.userName;
        this.confirmModal.show();
    }

    deactivateUser(user: UserListDto): void {
        this.id = user.id;
        this.userName = user.userName;
        this.confirmDeativatePopupModal.show();
    }


    confirmDeativate() {     
        if (this.userName === AppConsts.userManagement.defaultAdminUserName) {
            this.message.warn(this.l('{0}UserCannotBeDeativated', AppConsts.userManagement.defaultAdminUserName));
            return;
        }
        this.primengTableHelper.showLoadingIndicator();
        this._userServiceProxy.deactivateUser(new EntityDtoOfInt64({ id: this.id }))
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.reloadPage();
                this.notify.success(this.l('SuccessfullyDeativated'));
            });
    }

    //deleteUser(user: UserListDto): void {
    //    if (user.userName === AppConsts.userManagement.defaultAdminUserName) {
    //        this.message.warn(this.l('{0}UserCannotBeDeleted', AppConsts.userManagement.defaultAdminUserName));
    //        return;
    //    }

    //    this.message.confirm(
    //        this.l('UserDeleteWarningMessage', user.userName),
    //        this.l('AreYouSure'),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this._userServiceProxy.deleteUser(user.id)
    //                    .subscribe(() => {
    //                        this.reloadPage();
    //                        this.notify.success(this.l('SuccessfullyDeleted'));
    //                    });
    //            }
    //        }
    //    );
    //}
}
