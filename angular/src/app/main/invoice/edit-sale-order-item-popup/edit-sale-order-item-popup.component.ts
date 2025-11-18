import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { GetSaleOrderItemInput, SaleOrderItemFroInvoiceDto, SaleOrderServiceProxy, ItemSummaryDetailOutput } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'app-edit-sale-order-item-popup',
    templateUrl: './edit-sale-order-item-popup.component.html',
    styleUrls: ['./edit-sale-order-item-popup.component.css']
})
export class EditSaleOrderItemPopupComponent extends AppComponentBase implements OnInit {

    filter: GetSaleOrderItemInput = new GetSaleOrderItemInput();
    itemList: SaleOrderItemFroInvoiceDto[] = [];
    customerId: string;
    customerName: string;
    itemId: string;
    item: ItemSummaryDetailOutput;
    locationIds: number[]=[];
    currencyIds: number[]=[];
    exceptId: string;
    selectedItem: SaleOrderItemFroInvoiceDto;
    @Output() onSaved: EventEmitter<SaleOrderItemFroInvoiceDto> = new EventEmitter<SaleOrderItemFroInvoiceDto>();
    isMultiCurrency: boolean;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: SaleOrderServiceProxy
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
        this.filter.customers = this.customerId ? [this.customerId] : [];
        this.filter.multiCurrencys = this.currencyIds;
        this.filter.exceptId = this.exceptId;
        this.filter.maxResultCount = 100;
        this.filter.skipCount = 0;

        this._service.getSaleOrderItemsForInvoice(this.filter)
            .subscribe((result) => {
                this.itemList = result.items;

                this.primengTableHelper.totalRecordsCount = result.items.length;
                this.primengTableHelper.hideLoadingIndicator();

            });
    }

    selectItem(selected: SaleOrderItemFroInvoiceDto) {
        this.selectedItem = selected;
    }
}
