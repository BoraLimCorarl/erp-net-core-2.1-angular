import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { CreateOrUpdateSaleOrderItemInput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
@Component({
    selector: 'app-edit-item-popup',
    templateUrl: './edit-item-popup.component.html',
    styleUrls: ['./edit-item-popup.component.css']
})
export class EditItemPopupComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.canSeePrice);

    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    taxId: string;

    IsCurrencyCode: boolean = false;
    multiCurrency: string;
    isMultiCurrency: boolean = false;
    useExchangeRate: boolean;

    model: CreateOrUpdateSaleOrderItemInput;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new CreateOrUpdateSaleOrderItemInput();
    }

    public show(params: CreateOrUpdateSaleOrderItemInput, multiCurrency?: string, isMultiCurrency?: boolean, useExchangeRate?: boolean) {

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
            this.modalSave.emit(this.model);
            this.close(form);
        }
    }

    /**
     * Functionality for calculate total of item when change value 
     * @param params
     */
    calculateTotalItem() {
        let subTotal = this.model.qty * this.model.unitCost;
        let Totaldiscount = (subTotal * this.model.discountRate) / 100;
        this.model.total = subTotal - Totaldiscount;
        let totalTax = this.model.total * this.model.taxRate;
        this.model.total = subTotal;
    }
     calculateTotalItemByMultiCurrency() {
        let subTotal = this.model.qty * this.model.multiCurrencyUnitCost;
        let Totaldiscount = (subTotal * this.model.discountRate) / 100;
        this.model.multiCurrencyTotal = subTotal - Totaldiscount;
        let taxRate = this.model.tax ? this.model.tax.taxRate : 0;
        let totalTax = this.model.multiCurrencyTotal * taxRate;
        this.model.multiCurrencyTotal = this.model.multiCurrencyTotal + totalTax;
    }

    getDefaultSelectedTax(params): void {
       
        this.taxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
    }

   
    getTaxChange(params) {
        if (!params) return;
        this.model.taxRate = params.obj.taxRate;
        this.model.tax = params.obj;
    }

}
