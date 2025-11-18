import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { CAddress as Address, Currency, ItemReceiptCustomerCreditServiceProxy, ItemReceiptCustomerCreditDetailOutput, CustomerSummaryOutput
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'view-item-receipt-customer-credit-popup',
    templateUrl: './view-item-receipt-customer-credit-popup.component.html',
    animations: [appModuleAnimation()]
})
export class ViewItemReceiptCustomerCreditComponent extends AppComponentBase implements OnInit {

    @ViewChild('viewItemItemReceiptCustomerCreditModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    moreSetting: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    orderDate: Date;
    hNo = 50;
    hItem = 175;
    hDescription = 175;
    hQty = 100;
    hDiscount = 100;
    hTotal = 160;
    hUnitCost = 100;
    totalWidth: number;
    model: ItemReceiptCustomerCreditDetailOutput;
    constructor(injector: Injector, private _itemIssueVendorCreditService: ItemReceiptCustomerCreditServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new ItemReceiptCustomerCreditDetailOutput();
        this.model.customer = new CustomerSummaryOutput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.currency = new Currency();
        this.totalWidth = this.hDescription + this.hDiscount + this.hItem + this.hNo + this.hQty + this.hTotal + this.hUnitCost;
    }

    public show(id: string) {
        this.active = true;
        this.loading = true;
        this._itemIssueVendorCreditService.getItemIssueCustomerItems(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.items = x.items.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.orderDate = new Date(x.date.toString());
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
