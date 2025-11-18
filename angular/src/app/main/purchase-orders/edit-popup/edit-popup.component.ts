import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { PurchaseOrderItemDetailOut } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-edit-popup',
    templateUrl: './edit-popup.component.html',
    styleUrls: ['./edit-popup.component.css'],
    animations: [appModuleAnimation()]
})
export class EditPopupComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editItemPurchaseModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    taxId: string;
    model: PurchaseOrderItemDetailOut;

    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.canSeePrice);
    IsCurrencyCode: boolean = false;
    multiCurrency: string;
    isMultiCurrency: boolean = false;
    useExchangeRate: boolean;

    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new PurchaseOrderItemDetailOut();
    }

    public show(params: PurchaseOrderItemDetailOut,multiCurrency?: string, isMultiCurrency?: boolean, useExchangeRate?: boolean) {

        if (this.currency == multiCurrency) {
            this.IsCurrencyCode = true;
        } else {
            this.IsCurrencyCode = false;
        }
        this.multiCurrency = multiCurrency;
        this.isMultiCurrency = isMultiCurrency;
        this.useExchangeRate = useExchangeRate;

        this.active = true;
        this.model.init(params);
        this.taxId = String(params.taxId);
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
            this.model.taxId = Number(this.taxId);

            if (this.IsCurrencyCode == true) {
                this.model.multiCurrencyTotal = this.model.total;
                this.model.multiCurrencyUnitCost = this.model.unitCost;
            }
            else {
                this.model.multiCurrencyTotal = this.model.multiCurrencyTotal;
                this.model.multiCurrencyUnitCost = this.model.multiCurrencyUnitCost;
            }
            this.modalSave.emit(this.model);
            this.close(form);
        }

    }

    /**
     * Functionality for calculate total of item when change value 
     * @param params
     */
    calculateTotalItem() {
        let subTotal = this.model.unit * this.model.unitCost;
        let Totaldiscount = (subTotal * this.model.discountRate) / 100;
        this.model.total = subTotal - Totaldiscount;
        let totalTax = this.model.total * this.model.taxRate;
        this.model.total = subTotal;
    }
    private calculateTotalItemByMultiCurrency() {
        let subTotal = this.model.unit * this.model.multiCurrencyUnitCost;
        let Totaldiscount = (subTotal * this.model.discountRate) / 100;
        this.model.multiCurrencyTotal = subTotal - Totaldiscount;
        let taxRate = this.model.tax ? this.model.tax.taxRate : 0;
        let totalTax = this.model.multiCurrencyTotal * taxRate;
        this.model.multiCurrencyTotal = this.model.multiCurrencyTotal + totalTax;
    }

    getDefaultSelectedTax(params): void {
        this.taxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
    }

    getSelectedItemChange(params) {
        //this.model.purchaseAccountId = params.obj.purchaseAccountId;
        this.taxId = String(params.obj.purchaseTaxId);
        this.model.description = params.obj.description;
        this.model.unitCost = params.obj.purchaseCost;
        this.model.taxRate = params.obj.purchaseTax ? params.obj.purchaseTax.taxRate : 0;
        this.calculateTotalItem();
        this.calculateTotalItemByMultiCurrency();
    }

    getTaxChange(params) {
        if (!params) return;
        this.model.taxRate = params.obj.taxRate;
        this.model.tax = params.obj;
    }

}
