import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ApiClientServiceProxy, EntityDtoOfGuid } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { BsModalService } from '@node_modules/ngx-bootstrap';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CreateApiClientComponent } from './create-api-client.component';
import { UpdateApiClientComponent } from './update-api-client.component';

@Component({
    selector: 'api-client',
    templateUrl: './api-client.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})
export class ApiClientComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    canDelete: boolean = this.isGranted(PermissionName.host.tenantByHost.apiClient.delete);
    canEnable: boolean = this.isGranted(PermissionName.host.tenantByHost.apiClient.enable);
    canDisable: boolean = this.isGranted(PermissionName.host.tenantByHost.apiClient.disable);
    canEdit: boolean = this.isGranted(PermissionName.host.tenantByHost.apiClient.update);
    canView: boolean = this.isGranted(PermissionName.host.tenantByHost.apiClient.detail);
    canCreate: boolean = this.isGranted(PermissionName.host.tenantByHost.apiClient.create);
    listStatus: any[];
    status: number | undefined; 
    filters: {
        filterText: string;
        isActive: boolean      
    } = <any>{};

    constructor(
        injector: Injector,
        private _apiClientService: ApiClientServiceProxy,     
        private modalService: BsModalService,
    ) {
        super(injector);

    }

    ngOnInit(): void {
       
    }

    onStatusChange(event?: number) {     
        this.filters.isActive = event == 0 ? false : event == 1 ? true : undefined;                 
        this.getList();
    }


    getList(event?: LazyLoadEvent) {
        if (this.primengTableHelper.shouldResetPaging(event)) {
            this.paginator.changePage(0);

            return;
        }
        this.primengTableHelper.showLoadingIndicator();

        this._apiClientService.getList(
            this.filters.isActive,
            this.filters.filterText,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe(result => {
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.hideLoadingIndicator();
        });
    }



    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    delete(param: any): void {
        let data = new EntityDtoOfGuid({ id: param.id });
        this.message.confirm(
            this.l('DeleteWarningMessage', param.name),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._apiClientService.delete(param.id).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    disable(param: any): void {
        let data = new EntityDtoOfGuid({ id: param.id });
        this.message.confirm(
            this.l('DisableWarningMessage', param.name),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._apiClientService.disable(data).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    enable(param: any): void {
        let data = new EntityDtoOfGuid({ id: param.id });
        this.message.confirm(
            this.l('EnableWarningMessage', param.name),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._apiClientService.enable(data).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    create() {
        let modalRef = this.modalService.show(
            CreateApiClientComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    update(param: any) {
        let modalRef = this.modalService.show(
            UpdateApiClientComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    Id: param.id
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    viewCustomerRegister(param: any) {
        let modalRef = this.modalService.show(
            UpdateApiClientComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    Id: param.id,
                    isDetail: true
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    
}
