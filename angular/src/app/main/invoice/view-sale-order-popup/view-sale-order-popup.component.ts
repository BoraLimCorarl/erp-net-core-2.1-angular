import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    ItemReceiptItemDetailOutput, SaleOrderServiceProxy,
    CustomerSummaryDetailOutput, CAddress as Address, Currency, GetListSaleOrderItemDetail
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
@Component({
    selector: 'app-view-sale-order-popup',
    templateUrl: './view-sale-order-popup.component.html',
    styleUrls: ['./view-sale-order-popup.component.css']
})
export class ViewSaleOrderPopupComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.canSeePrice);

    @ViewChild('viewOrderPopupItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    moreSetting: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    orderDate: Date;
    model: GetListSaleOrderItemDetail;
    hNo = 50;
    hItem = 150;
    hDescription = 150;
    hTax = 110;
    hQty = 90;
    hRemain = 90;
    hDiscount = 90;
    hTotal = 150;
    hUnitCost = 100;
    totalWidth: number;
    constructor(injector: Injector, private _saleOrderService: SaleOrderServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new GetListSaleOrderItemDetail();
        this.model.customer = new CustomerSummaryDetailOutput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.currency = new Currency();
        this.totalWidth = this.hDescription + this.hDiscount + this.hItem + this.hNo + this.hQty + this.hRemain + this.hTax + this.hTotal + this.hUnitCost;
    }

    public showFromInvoice(id: string) {
        this.active = true;
        this.loading = true;
        this._saleOrderService.getSaleOrderItemsForView(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.saleOrderItems = x.saleOrderItems.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.orderDate = new Date(x.orderDate.toString());
                this.currency = x.currency ? x.currency.code : this.currency;
            });
        this.modal.show();
    }

    public showFromItemIssue(id: string, date: moment.Moment) {
        this.active = true;
        this.loading = true;
        this._saleOrderService.getSaleOrderItemsForView(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.saleOrderItems = x.saleOrderItems.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.orderDate = new Date(x.orderDate.toString());
                this.currency = x.currency ? x.currency.code : this.currency;
            });
        this.modal.show();
    }

    public showFromItemDelivery(id: string) {
        this.active = true;
        this.loading = true;
        this._saleOrderService.getSaleOrderItemsForView(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.saleOrderItems = x.saleOrderItems.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.orderDate = new Date(x.orderDate.toString());
                this.currency = x.currency ? x.currency.code : this.currency;
            });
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
