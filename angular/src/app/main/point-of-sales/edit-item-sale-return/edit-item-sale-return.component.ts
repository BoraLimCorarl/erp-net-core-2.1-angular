import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, EntityDtoOfGuid, GetItemTypeListInput, GetItemListInputFind, PurchaseOrderItemDetailOut, ItemDetailOutput, CreateOrUpdateInvoiceItemInput, CustomerCreditDetailInput,  } from '@shared/service-proxies/service-proxies';
import { FilterOption } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { strict } from 'assert';
import { ModalDirective } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';

@Component({
    selector: 'edit-item-sale-return',
    templateUrl: './edit-item-sale-return.component.html',
    styleUrls: ['./edit-item-sale-return.component.css'],
    animations: [appModuleAnimation()]
})
    
export class EditPopupItemSaleReturnComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editItemSaleReturnModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    canSeePrint  : boolean = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: CustomerCreditDetailInput;
    sidebar: number;
    posCurrency : string;
    isSaleReturn : boolean = false;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new CustomerCreditDetailInput();
        this.posCurrency =  this.appSession.tenant != null ? this.appSession.tenant.posCurrency.code: null;
    }

    public show(params: CustomerCreditDetailInput, canSeePrice?) {
        this.canSeePrint = canSeePrice;
        this.active = true;
        this.model = params;
        this.model.accountId = params.accountId;
        this.model.account = params.account;
        this.model.itemId = params.itemId;
        this.model.itemIssueSaleItemId = params.itemIssueSaleItemId;
        this.model.itemReceiptCustomerCreditItemId = params.itemReceiptCustomerCreditItemId;
        this.model.itemReceiptCustomerCreditTotal = params.itemReceiptCustomerCreditTotal;
        this.model.lotDetail = params.lotDetail;
        this.model.lotId = params.lotId;
        this.model.multiCurrencyTotal = params.multiCurrencyTotal;
        this.model.multiCurrencyUnitCost = params.multiCurrencyUnitCost;
        this.model.oginalQtyFromSale = params.oginalQtyFromSale;
        this.model.qty = params.qty;
        this.model.salePrice = params.salePrice;
        this.model.tax = params.tax;
        this.model.taxId = params.taxId;
        this.model.total = params.total;
        this.model.unitCost = params.unitCost;
        this.model.description = params.description;
        this.modal.show();
    }

    public onShown(): void {
        //@todo for init form
    }

    close(form: NgForm): void {       
        this.active = false;
        this.modal.hide();
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.modalSave.emit(this.model);
            this.close(form);
        }

    }

}



