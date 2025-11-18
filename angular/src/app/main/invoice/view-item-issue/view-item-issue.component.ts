import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    ItemIssueServiceProxy, ItemIssueSummaryOutputForItemIssueItem,
    CustomerSummaryDetailOutput, CAddress as Address, Currency
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'view-item-issue-popup',
    templateUrl: './view-item-issue.component.html',
    styleUrls: ['./view-item-issue.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewItemIssueComponent extends AppComponentBase implements OnInit {

    @ViewChild('viewItemIssueModal') modal: ModalDirective;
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
    model: ItemIssueSummaryOutputForItemIssueItem;
    canSeePrice: boolean;// = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);

    constructor(injector: Injector, private _itemIssueService: ItemIssueServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new ItemIssueSummaryOutputForItemIssueItem();
        this.model.customer = new CustomerSummaryDetailOutput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.currency = new Currency();
        this.totalWidth = this.hDescription + this.hDiscount + this.hItem + this.hNo + this.hQty + this.hTotal + this.hUnitCost;
    }

    public show(id: string, canSeePrice: boolean) {
        this.active = true;
        this.loading = true;
        this._itemIssueService.getItemIssueItems(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.itemIssueItems = x.itemIssueItems.map(x => {
                    x.discountRate = x.discountRate * 100;
                    return x;
                });
                this.orderDate = new Date(x.date.toString());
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

    get hasOrder(): boolean {
        return this.model.itemIssueItems && this.model.itemIssueItems.find(s => s.saleOrderNumber != undefined && s.saleOrderNumber != '') != undefined;
    }

    get hasDelierySchedule(): boolean {
        return this.model.itemIssueItems && this.model.itemIssueItems.find(s => s.deliveryNo != undefined && s.deliveryNo != '') != undefined;
    }

}
