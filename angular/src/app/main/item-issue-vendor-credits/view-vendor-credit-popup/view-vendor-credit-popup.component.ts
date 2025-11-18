import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    VendorCreditServiceProxy, VendorSummaryOutput,
    VendorCreditDetailOutput, CAddress as Address, Currency
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
@Component({
    selector: 'app-view-vendor-credit-popup',
    templateUrl: './view-vendor-credit-popup.component.html'
})
export class ViewVendorCreditPopupComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditAccount);

    @ViewChild('viewVendorCreditModal') modal: ModalDirective;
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
    model: VendorCreditDetailOutput;
    constructor(injector: Injector, private _vendorCreditService: VendorCreditServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new VendorCreditDetailOutput();
        this.model.vendor = new VendorSummaryOutput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.currency = new Currency();
        this.totalWidth = this.hDescription + this.hDiscount + this.hItem + this.hNo + this.hQty + this.hTax + this.hTotal + this.hUnitCost;
    }
    show(id: string) {
        this.active = true;
        this.loading = true;
        this._vendorCreditService.getVendorCreditItems(id, moment())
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
