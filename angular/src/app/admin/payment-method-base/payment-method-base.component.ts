import { Component, OnInit, Injector, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PaymentMethodBaseServiceProxy, GetPaymentMethodListInput, EntityDtoOfGuid } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { CreatePaymentMethodBaseModalComponent } from './create-payment-method-base-modal.component';
import { EditPaymentMethodBaseModalComponent } from './edit-payment-method-base-modal.component';

@Component({
    selector: 'app-payment-method-base',
    templateUrl: './payment-method-base.component.html',
    animations: [appModuleAnimation()],
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PaymentMethodBaseComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('createPaymentMethodBaseModal') createPaymentMehtodBaseModal: CreatePaymentMethodBaseModalComponent;
    @ViewChild('editPaymentMethodBaseModal') editPaymentMethodBaseModal: EditPaymentMethodBaseModalComponent;
    filterText: GetPaymentMethodListInput;
    indexSkipCount: number = 0;

    canCreate: boolean = this.permission.isGranted(PermissionName.host.client.paymentMethod.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.host.client.paymentMethod.update);
    canView: boolean = this.permission.isGranted(PermissionName.host.client.paymentMethod.getDetail);
    canDelete: boolean = this.permission.isGranted(PermissionName.host.client.paymentMethod.delete);
    canEnable: boolean = this.permission.isGranted(PermissionName.host.client.paymentMethod.enable);
    canDisable: boolean = this.permission.isGranted(PermissionName.host.client.paymentMethod.disable);

   
    constructor(injector: Injector, private _service: PaymentMethodBaseServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.filterText = new GetPaymentMethodListInput();
    }

    getLists(event?: LazyLoadEvent): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.primengTableHelper.showLoadingIndicator();
        this._service.getList(    
          
            this.filterText.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.indexSkipCount,
           this.filterText.isActive,        
          
        ).subscribe((result) => {
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.isLoading = false;
        });
    }

    // create new popup
    createNew(): void {
        this.createPaymentMehtodBaseModal.show();
    }

    edit(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editPaymentMethodBaseModal.show(copyParams);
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


}
