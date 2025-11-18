import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { AppComponentBase } from '../../../../shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { GetPurchaseOrderItemInput, PurchaseOrderItemFroBillDto, PurchaseOrderServiceProxy } from '../../../../shared/service-proxies/service-proxies';

@Component({
    selector: 'app-edit-purchase-order-item-popup',
    templateUrl: './edit-purchase-order-item-popup.component.html',
    styleUrls: ['./edit-purchase-order-item-popup.component.css']
})
export class EditPurchaseOrderItemPopupComponent extends AppComponentBase implements OnInit {

    filter: GetPurchaseOrderItemInput = new GetPurchaseOrderItemInput();
    itemList: PurchaseOrderItemFroBillDto[] = [];
    vendorId: string;
    vendorName: string;
    itemId: string;
    locationIds: number[] = [];
    currencyIds: number[] = [];
    exceptId: string;
    selectedItem: PurchaseOrderItemFroBillDto;
    @Output() onSaved: EventEmitter<PurchaseOrderItemFroBillDto> = new EventEmitter<PurchaseOrderItemFroBillDto>();
    isMultiCurrency: boolean;


    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: PurchaseOrderServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
        this.isMultiCurrency = this.appSession.tenant.isMultiCurrency;
    }

    save() {
        this.onSaved.emit(this.selectedItem);
        this.close();
    }

    close() {
        this.bsModalRef.hide();
    }

    getListsItem(event?: LazyLoadEvent): void {
        this.primengTableHelper.showLoadingIndicator();
        this.filter.locationIds = this.locationIds;
        this.filter.itemIds = this.itemId ? [this.itemId] : [];
        this.filter.vendors = this.vendorId ? [this.vendorId] : [];
        this.filter.multiCurrencys = this.currencyIds;
        this.filter.exceptId = this.exceptId;
        this.filter.maxResultCount = 100;
        this.filter.skipCount = 0;
        this.refreshListItem(event);
    }

    private refreshListItem(event?: LazyLoadEvent) {
        this._service.getPuchaseOrderItemsForBill(this.filter)
            .subscribe((result) => {
                this.itemList = result.items;

                this.primengTableHelper.totalRecordsCount = result.items.length;
                this.primengTableHelper.hideLoadingIndicator();

            });
    }

    selectItem(selected: PurchaseOrderItemFroBillDto) {
        this.selectedItem = selected;
    }
}
