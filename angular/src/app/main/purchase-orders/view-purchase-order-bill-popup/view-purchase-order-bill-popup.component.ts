import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { AppComponentBase } from '../../../../shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { PurchaseOrderServiceProxy, PurchaseOrderBillDetailDto } from '../../../../shared/service-proxies/service-proxies';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-view-purchase-order-bill-popup',
    templateUrl: './view-purchase-order-bill-popup.component.html',
    styleUrls: ['./view-purchase-order-bill-popup.component.css']
})
export class ViewPurchaseOrderBillPopupComponent extends AppComponentBase implements OnInit {

    itemList: PurchaseOrderBillDetailDto[] = [];
    id: string;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.canSeePrice);
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: PurchaseOrderServiceProxy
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
        this._service.getBillDetailForOrder(this.id)
            .subscribe((result) => {
                this.itemList = result.items;

                this.primengTableHelper.totalRecordsCount = result.items.length;
                this.primengTableHelper.hideLoadingIndicator();

            });
    }
}
