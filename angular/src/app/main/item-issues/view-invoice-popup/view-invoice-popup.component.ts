import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    InvoiceSaleServiceProxy, InvoiceSummaryOutputForGetInvoiceItem,
    CustomerDetailOutput, CAddress as Address, Currency
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
@Component({
    selector: 'app-view-invoice-popup',
    templateUrl: './view-invoice-popup.component.html',
    styleUrls: ['./view-invoice-popup.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewInvoicePopupComponent extends AppComponentBase implements OnInit {

    @ViewChild('viewInvoiceItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    moreSetting: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    orderDate: Date;
    hNo = 50;
    hItem = 150;
    hDescription = 150;
    hTax = 110;
    hQty = 90;
    hDiscount = 90;
    hTotal = 150;
    hUnitCost = 100;
    totalWidth: number;
    canSeePrice: boolean;// = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);

    model: InvoiceSummaryOutputForGetInvoiceItem;
    constructor(injector: Injector, private _invoiceService: InvoiceSaleServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new InvoiceSummaryOutputForGetInvoiceItem();
        this.model.customer = new CustomerDetailOutput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.currency = new Currency();
        this.totalWidth = this.hDescription + this.hDiscount + this.hItem + this.hNo + this.hQty + this.hTax + this.hTotal + this.hUnitCost;
    }
    show(id: string, date: moment.Moment, canSeePrice: boolean) {
        this.active = true;
        this.canSeePrice = canSeePrice;
        this.loading = true;
        this._invoiceService.getInvoiceItems(id, date, undefined)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.invoiceItems = x.invoiceItems.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.orderDate = new Date(x.date.toString());
                this.currency = x.currency ? x.currency.code : this.currency;
            });
        this.modal.show();
    }

    onShown(): void {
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
