import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { AppComponentBase } from '../../../../shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { SaleOrderServiceProxy, SaleOrderInvoiceDetailDto } from '../../../../shared/service-proxies/service-proxies';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-view-sale-order-invoice-popup',
    templateUrl: './view-sale-order-invoice-popup.component.html',
    styleUrls: ['./view-sale-order-invoice-popup.component.css']
})
export class ViewSaleOrderInvoicePopupComponent extends AppComponentBase implements OnInit {

    itemList: SaleOrderInvoiceDetailDto[] = [];
    id: string;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.canSeePrice);
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: SaleOrderServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
    }

    close() {
        this.bsModalRef.hide();
    }

    getListsItem(event?: LazyLoadEvent): void {
        this.primengTableHelper.showLoadingIndicator();      
        this.refreshListItem(event);
    }

    private refreshListItem(event?: LazyLoadEvent) {
        this._service.getInvoiceDetailForOrder(this.id)
            .subscribe((result) => {
                this.itemList = result.items;

                this.primengTableHelper.totalRecordsCount = result.items.length;
                this.primengTableHelper.hideLoadingIndicator();

            });
    }
}
