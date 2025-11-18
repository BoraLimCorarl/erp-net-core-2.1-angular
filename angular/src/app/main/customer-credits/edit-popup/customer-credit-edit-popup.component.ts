import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemSummaryOutput, TaxSummaryOutput, CustomerCreditDetailInput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'customer-credit-edit-popup',
    templateUrl: './customer-credit-edit-popup.component.html',
    styleUrls: ['./customer-credit-edit-popup.component.css'],
    animations: [appModuleAnimation()]
})
export class CustomerCreditEditPopupComponent extends AppComponentBase implements OnInit {
    
    @ViewChild('chartAccount') chartAccountCombo: ChartAccountComboComponent;
    @ViewChild('customerCreditEditItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    active: boolean = false;
    saving: boolean = false;
    disabled: boolean = false;
    disabledItem: boolean = false;
    isSubmitted: boolean = false;
    taxId: string;
    lotId: string;
    IsCurrencyCode: boolean = false;
    isFromItem: boolean = false;
    locationIds: any;
    multiCurrency: string;
    isMultiCurrency: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    model: CustomerCreditDetailInput;
    useExchangeRate: boolean;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new CustomerCreditDetailInput();
        this.chartOfAccountObj = new ChartAccountCombo();
    }

    public show(params: CustomerCreditDetailInput, disable?: boolean, disableItem?: boolean, multiCurrency?: string, isMultiCurrency?: boolean, locationId?: number, isCustomerCredit?: boolean, useExchangeRate?: boolean) {

       

        if (params.itemId != null) {

            this.isFromItem = true;
        } else {
            this.isFromItem = false;
        }

        if (this.currency == multiCurrency) {
            this.IsCurrencyCode = true;
        } else {
            this.IsCurrencyCode = false;
        }

        this.locationIds = [locationId];
        this.active = true;
        this.multiCurrency = multiCurrency;
        this.isMultiCurrency = isMultiCurrency;
        this.disabled = disable;
        this.useExchangeRate = useExchangeRate;

        if (isCustomerCredit == true) {
            this.disabled = true;
        } else {
            this.disabled = false;
        }
        this.disabledItem = disableItem;
        this.model = params;
        this.chartOfAccountObj = {
            accountCode: params.account ? params.account.accountCode : "",
            accountName: params.account ? params.account.accountName : "",
            id: params.account ? params.account.id : "",
            item: params.account
        };
        this.model.accountId = params.accountId;
        setTimeout(() => {
            this.chartAccountCombo.addAccount(this.chartOfAccountObj);
        }, 10);

        this.lotId = params.lotId != null ? String(params.lotId) : null;
        this.taxId = String(params.taxId);
        this.modal.show();        
    }
    lotSelectedChange(params) {

        this.lotId = params;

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
            this.model.lotId = Number(this.lotId);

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
    private calculateTotalItem() {
        let subTotal = this.model.qty * this.model.unitCost;
        let Totaldiscount = (subTotal * this.model.discountRate) / 100;
        this.model.total = subTotal - Totaldiscount;
        let taxRate = this.model.tax ? this.model.tax.taxRate : 0;
        let totalTax = this.model.total * taxRate;
        this.model.total = this.model.total + totalTax;
        this.calculateMultiCurrencyTotalItem();
    }

    private calculateMultiCurrencyTotalItem() {
        let subTotal = this.model.qty * this.model.multiCurrencyUnitCost;
        let Totaldiscount = (subTotal * this.model.discountRate) / 100;
        this.model.multiCurrencyTotal = subTotal - Totaldiscount;
        let taxRate = this.model.tax ? this.model.tax.taxRate : 0;
        let totalTax = this.model.multiCurrencyTotal * taxRate;
        this.model.multiCurrencyTotal = this.model.multiCurrencyTotal + totalTax;

    }

    getDefaultSelectedTax(params): void {
        this.taxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
        this.model.accountId = params.value ? params.value : "";
        this.model.account = params.item;
        this.model.tax = params.item.tax ? params.item.tax : this.model.tax;
    }

    getSelectedTaxValue(params) {
        this.model.tax.taxName = params.label;
    }

    getSelectedItemChange(params) {
        this.model.accountId = params.obj.inventoryAccountId;
        this.taxId = String(params.obj.purchaseTaxId);
        this.model.description = params.obj.description;
        this.model.unitCost = params.obj.purchaseCost;
        this.model.tax = TaxSummaryOutput.fromJS({
            id: params.obj.purchaseTax ? params.obj.purchaseTax.id : "",
            taxName: params.obj.purchaseTax ? params.obj.purchaseTax.taxName : "",
            taxRate: params.obj.purchaseTax ? params.obj.purchaseTax.taxRate : "",
        }); 
        this.model.item = ItemSummaryOutput.fromJS({
            id: params.obj.id,
            itemCode: params.obj.itemCode,
            itemName: params.obj.itemName,
        });
        this.calculateTotalItem();
        //this.calculateMultiCurrencyTotalItem();
    }

}
