import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    CustomerCreditServiceProxy, CustomerSummaryOutput,
    CustomerCreditDetailOutput, CAddress as Address, Currency
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
@Component({
    selector: 'app-view-customer-credit-popup',
    templateUrl: './view-customer-credit-popup.component.html'
})
export class ViewCustomerCreditPopupComponent extends AppComponentBase implements OnInit {

    @ViewChild('viewcustomerCreditModal') modal: ModalDirective;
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
    canSeePrice: boolean;// = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);

    model: CustomerCreditDetailOutput;
    constructor(injector: Injector, private _customerCreditService: CustomerCreditServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new CustomerCreditDetailOutput();
        this.model.customer = new CustomerSummaryOutput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.currency = new Currency();
        this.totalWidth = this.hDescription + this.hDiscount + this.hItem + this.hNo + this.hQty + this.hTax + this.hTotal + this.hUnitCost;
    }
    show(id: string, canSeePrice: boolean) {
        this.active = true;
        this.loading = true;
        this._customerCreditService.getCustomerCreditItems(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.itemDetail = x.itemDetail.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.currency = x.currency ? x.currency.code : this.currency;
            });
        this.modal.show();
        this.canSeePrice = canSeePrice;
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
