import { Component, OnInit, Injector, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EntityDtoOfGuid, PromotionCampaignServiceProxy } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { BsModalService } from 'ngx-bootstrap';
import { CreatePromotionCampainModalComponent } from './create-promotion-campain-modal.component';
import { EditPromotionCampainModalComponent } from './edit-promotion-campain-modal.component';
import { ViewPromotionCampainModalComponent } from './view-promotion-campain-modal.component';
import * as moment from 'moment';

@Component({
    selector: 'app-promotion-campaign',
    templateUrl: './promotion-campaign.component.html',
    animations: [appModuleAnimation()],
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PromotionCampaignComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filter: any;
    indexSkipCount: number = 0;
    toDate: Date = new Date() ;
    fromDate: Date = new Date();
    canCreate: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.update);
    canView: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.getDetail);
    canDelete: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.delete);
    canEnable: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.enable);
    canDisable: boolean = this.permission.isGranted(PermissionName.host.client.packagePromotion.disable);

    constructor(injector: Injector,
        private modalService: BsModalService,
        private _service: PromotionCampaignServiceProxy) {
        super(injector);
    }


    ngOnInit() {
        this.filter = {};
        this.filter.isActive = true;

        let date = new Date();
        this.fromDate = new Date(date.getFullYear(), date.getMonth(), 1);
        this.toDate = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    }

    getLists(event?: LazyLoadEvent): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.primengTableHelper.showLoadingIndicator();
        this.filter.fromDate = moment(this.fromDate);
        this.filter.toDate =  moment(this.toDate);
        this._service.getList(
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.isActive == null ? undefined : this.filter.isActive,        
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
            CreatePromotionCampainModalComponent,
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

    viewDetail(params: any): void {
        let modalRef = this.modalService.show(
            ViewPromotionCampainModalComponent,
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
    }

    edit(params: any): void {
        let modalRef = this.modalService.show(
            EditPromotionCampainModalComponent,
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
