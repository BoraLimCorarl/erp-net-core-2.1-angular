import { Component, OnInit, Injector, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EntityDtoOfGuid, PromotionServiceProxy, GetPromotionListInput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { CreatePackagePromotionModalComponent } from './create-package-promotion-modal.component';
import { EditPackagePromotionModalComponent } from './edit-package-promotion-modal.component';
import { BsModalService } from 'ngx-bootstrap';

@Component({
    selector: 'app-package-promotion',
    templateUrl: './package-promotion.component.html',
    animations: [appModuleAnimation()],
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PackagePromotionComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filter: GetPromotionListInput;
    indexSkipCount: number = 0;

    canCreate: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.update);
    canView: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.getDetail);
    canDelete: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.delete);
    canEnable: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.enable);
    canDisable: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.disable);

    constructor(injector: Injector,
        private modalService: BsModalService,
        private _service: PromotionServiceProxy) {
        super(injector);
    }


    ngOnInit() {
        this.filter = new GetPromotionListInput();
        this.filter.isActive = true;
    }

    getLists(event?: LazyLoadEvent): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.primengTableHelper.showLoadingIndicator();
        this._service.getList(
            this.filter.isActive == null ? undefined : this.filter.isActive,
            this.filter.promotionType ? +this.filter.promotionType : undefined,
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
            CreatePackagePromotionModalComponent,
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
            EditPackagePromotionModalComponent,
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
            this.l('EnableWarningMessage', params.promotionName),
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
            this.l('DisableWarningMessage', params.promotionName),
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
            this.l('DeleteWarningMessage', params.promotionName),
            (isConfirmed) => {
                if (isConfirmed) {
                    this._service.delete(params.id).subscribe((result) => {
                        this.getLists();
                    });
                }
            }
        );

    }


}
