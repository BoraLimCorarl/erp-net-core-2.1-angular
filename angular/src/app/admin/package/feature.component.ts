import { Component, OnInit, Injector, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EntityDtoOfGuid, FeatureServiceProxy, FindFeatureInput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { CreateFeatureModalComponent } from './create-feature-modal.component';
import { EditFeatureModalComponent } from './edit-feature-modal.component';
import { BsModalService } from 'ngx-bootstrap';
import { ImportExcelFeatureComponent } from './import-excel.component';

@Component({
    selector: 'app-feature',
    templateUrl: './feature.component.html',
    animations: [appModuleAnimation()],
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class FeatureComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('uploadModal') uploadModal: ImportExcelFeatureComponent;
    filter: FindFeatureInput;
    indexSkipCount: number = 0;

    canCreate: boolean = this.permission.isGranted(PermissionName.host.client.package.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.host.client.package.update);
    canView: boolean = this.permission.isGranted(PermissionName.host.client.package.getDetail);
    canDelete: boolean = this.permission.isGranted(PermissionName.host.client.package.delete);
    canEnable: boolean = this.permission.isGranted(PermissionName.host.client.package.enable);
    canDisable: boolean = this.permission.isGranted(PermissionName.host.client.package.disable);
    canImport: boolean = this.permission.isGranted(PermissionName.host.client.package.create);

    constructor(injector: Injector,
        private modalService: BsModalService,
        private _service: FeatureServiceProxy) {
        super(injector);
    }


    ngOnInit() {
        this.filter = new FindFeatureInput();
    }

    getLists(event?: LazyLoadEvent): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.primengTableHelper.showLoadingIndicator();
        this._service.getList(
            this.filter.isActive,
            true,
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.indexSkipCount
        ).subscribe((result) => {
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.isLoading = false;
        });
    }

    // create new popup
    createNew(): void {
        let modalRef = this.modalService.show(
            CreateFeatureModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    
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
            EditFeatureModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: params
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
                    this._service.enable(data).subscribe((result) => {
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
                    this._service.disable(data).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );
    }

    remove(params: any): void {
        this.message.confirm(
            this.l('DeleteWarningMessage', params.name),
            (isConfirmed) => {
                if (isConfirmed) {
                    this._service.delete(params.id).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );

    }

    importExcel() {
        this.uploadModal.show();
    }

}
