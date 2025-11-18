import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

import { BatchNoFormulaServiceProxy, EntityDtoOfInt64 } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { CreateBatchnoFormulaComponent } from './create-batchno-formula/create-batchno-formula.component';
import { EditBatchnoFormulaComponent } from './edit-batchno-formula/edit-batchno-formula.component';

@Component({
    selector: 'app-batchno-formula',
    templateUrl: './batchno-formula.component.html',
    styleUrls: ['./batchno-formula.component.css'],
    animations: [appModuleAnimation()]
})
export class BatchnoFormulaComponent extends AppComponentBase {
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;

    @ViewChild('createBatchNoFormulaModal') createBatchNoFormulaModal: CreateBatchnoFormulaComponent;
    @ViewChild('editBatchNoFormulaModal') editBatchNoFormulaModal: EditBatchnoFormulaComponent;

    filterText: string = "";
    canCreate: boolean = this.permission.isGranted(PermissionName.host.client.batchNoFormula.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.host.client.batchNoFormula.edit);
    canDelete: boolean = this.permission.isGranted(PermissionName.host.client.batchNoFormula.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.host.client.batchNoFormula.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.host.client.batchNoFormula.enable);

    indexSkipCount: number = 0;
    constructor(
        injector: Injector,
        private _batchNoFormulaService: BatchNoFormulaServiceProxy
    ) {
        super(injector);
    }

    // get list of account type
    getLists(event?: LazyLoadEvent): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.primengTableHelper.showLoadingIndicator();
        this._batchNoFormulaService.getList(
            [],
            this.filterText,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.indexSkipCount
            )
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator() ))
            .subscribe((result) => {
                //console.log(result);
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
            },
            ex => {
                this.primengTableHelper.hideLoadingIndicator();
                this.message.error(ex.message);
            });
    }

    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    // create new popup
    createNewFormula(): void {
        this.createBatchNoFormulaModal.show();
    }

    editFormula(params: any): void {
        this.editBatchNoFormulaModal.show(params);
    }

    enableFormula(params: any): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.accountTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._batchNoFormulaService.enable(data).subscribe(() => {
                        this.getLists();
                    });
                }
            }
        );
    }

    disableFormula(params: any): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.accountTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._batchNoFormulaService.disable(data).subscribe(() => {
                        this.getLists();
                    });
                }
            }
        );
    }

    removeFormula(params: any): void {
        this.message.confirm(
            this.l('DeleteWarningMessage', params.accountTypeName),
            (isConfirmed) => {
                if (isConfirmed) {
                    this._batchNoFormulaService.delete(params.id).subscribe(() => {
                        this.getLists();
                    });
                }
            }
        );

    }

}
