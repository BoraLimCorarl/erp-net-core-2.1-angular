import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    ItemReceiptItemDetailOutput, SaleOrderServiceProxy,
    CustomerSummaryDetailOutput, CAddress as Address, Currency, GetListSaleOrderItemDetail,
    DeliveryScheduleServiceProxy,
    GetListDeliveryItemDetail
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
@Component({
    selector: 'app-view-delivery-schedule-popup',
    templateUrl: './view-delivery-schedule-popup.component.html',
    styleUrls: ['./view-delivery-schedule-popup.component.css']
})
export class ViewDeliverySchedulePopupComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.canSeePrice);

    @ViewChild('viewDeliverySchedulePopupItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    moreSetting: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    initialDeliveryDate: Date;
    finalDeliveryDate :Date;
    model: GetListDeliveryItemDetail;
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
    constructor(injector: Injector, private _saleOrderService: DeliveryScheduleServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new GetListDeliveryItemDetail();
        this.model.customer = new CustomerSummaryDetailOutput(); 
        this.totalWidth = this.hDescription + this.hDiscount + this.hItem + this.hNo + this.hQty + this.hRemain + this.hTax + this.hTotal + this.hUnitCost;
    }

    public showFromInvoice(id: string) {
        this.active = true;
        this.loading = true;
        this._saleOrderService.getDeliveryScheduleForView(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.initialDeliveryDate = new Date(x.initialDeliveryDate.toString());
                this.finalDeliveryDate = new Date(x.finalDeliveryDate.toString());
                
            });
        this.modal.show();
    }

    public showFromItemIssue(id: string, date: moment.Moment) {
        this.active = true;
        this.loading = true;
        this._saleOrderService.getDeliveryScheduleForView(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.items = x.items.map(x => {                
                    return x;
                });
                this.initialDeliveryDate = new Date(x.initialDeliveryDate.toString());
                this.finalDeliveryDate = new Date(x.finalDeliveryDate.toString());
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
