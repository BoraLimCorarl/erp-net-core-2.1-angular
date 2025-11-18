import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    ItemReceiptItemDetailOutput, PurchaseOrderServiceProxy, 
    VendorSummaryDetailOutput, CAddress as Address, Currency, GetlistPuchaseOrderItemDetail
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'view-order-popup',
    templateUrl: './view-order-popup.component.html',
    animations: [appModuleAnimation()]
})
export class ViewOrderItemComponent extends AppComponentBase implements OnInit {

    @ViewChild('viewOrderPopupItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    moreSetting: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    orderDate: Date;
    model: GetlistPuchaseOrderItemDetail;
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

    canSeePrice: boolean;//= this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.canSeePrice);

    constructor(injector: Injector, private _purchaseOrderService: PurchaseOrderServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new GetlistPuchaseOrderItemDetail();
        this.model.vendor = new VendorSummaryDetailOutput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.currency = new Currency();
        this.totalWidth = this.hDescription + this.hDiscount + this.hItem + this.hNo + this.hQty + this.hRemain + this.hTax + this.hTotal + this.hUnitCost;
    }

    public showFromBill(id: string, canSeePrice: boolean) {
        this.active = true;
        this.loading = true;
        this._purchaseOrderService.getItemPuchaseOrders(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.purchaseOrderItems = x.purchaseOrderItems.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.orderDate = new Date(x.orderDate.toString());
                this.currency = x.currency ? x.currency.code : this.currency;
            });
        this.modal.show();
    }

    public showFromItemReceipt(id: string, canSeePrice: boolean) {
        this.active = true;
        this.loading = true;
        this._purchaseOrderService.getItemPuchaseOrders(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.purchaseOrderItems = x.purchaseOrderItems.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.orderDate = new Date(x.orderDate.toString());
                this.currency = x.currency ? x.currency.code : this.currency;
            });
        this.modal.show();
        this.canSeePrice = canSeePrice;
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
