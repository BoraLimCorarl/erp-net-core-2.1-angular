import { Component, OnInit, Injector, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { CreateAccountTypeModalComponent } from './create-account-type-modal.component';
import { EditAccountTypeModalComponent } from './edit-account-type-modal.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

import { AccountTypeServiceProxy, ChartAccountDetailOutput, EntityDtoOfInt64 } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { ImportExcelTypeOfAccountComponent } from '@app/admin/account-types/import-excel.component';

@Component({
    selector: 'app-account-types',
    templateUrl: './account-types.component.html',
    animations: [appModuleAnimation()]
})
export class AccountTypesComponent extends AppComponentBase{
    // account type component popup
    @ViewChild('uploadModal') uploadModal: ImportExcelTypeOfAccountComponent;
    @ViewChild('createAccountTypeModal') createAccountTypeModal: CreateAccountTypeModalComponent;
    @ViewChild('editAccountTypeModal') editAccountTypeModal: EditAccountTypeModalComponent;
    // primeng lib
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filterText: string = "";
    canCreate: boolean = this.permission.isGranted(PermissionName.host.client.accountType.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.host.client.accountType.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.host.client.accountType.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.host.client.accountType.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.host.client.accountType.enable);
    canExport: boolean = this.permission.isGranted(PermissionName.host.client.accountType.exportExcel);
    canImport: boolean = this.permission.isGranted(PermissionName.host.client.accountType.importExcel);
    indexSkipCount: number = 0;
    constructor(
        injector: Injector,
        private _accountTypeService: AccountTypeServiceProxy
    ) {
        super(injector);
    }

    // get list of account type
    getLists(event?: LazyLoadEvent): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.primengTableHelper.showLoadingIndicator();
        this._accountTypeService.getList(
            true,
            this.filterText,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.indexSkipCount
        ).subscribe((result) => {
            //console.log(result);
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();
        });
    }

    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    // create new popup
    createNewAccountType(): void {
        this.createAccountTypeModal.show();
    }

    editAccountType(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editAccountTypeModal.show(copyParams);
    }

    enableAccountType(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.accountTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._accountTypeService.enable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    disableAccountType(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.accountTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._accountTypeService.disable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    removeAccountType(params: any): void {
        this.message.confirm(
            this.l('DeleteWarningMessage', params.accountTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    this._accountTypeService.delete(params.id).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
        
    }

    exportExcel() {
        this.primengTableHelper.isLoading = true;
        this._accountTypeService.exportExcel()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }
    importExcel() {
        this.uploadModal.show();
    }

}
