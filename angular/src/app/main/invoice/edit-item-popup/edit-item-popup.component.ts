import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo } from './../../shared/chart-account-combo.component';
import { ItemSummaryOutput, TaxSummaryOutput, CreateOrUpdateInvoiceItemInput, ItemSummaryDetailOutput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'invoice-edit-item-popup',
    templateUrl: './edit-item-popup.component.html',
    styleUrls: ['./edit-item-popup.component.css']
})
export class InvoiceEditItemPopupComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean;// = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEditAccount: boolean;// = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('invoiceEditItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();



    IsCurrencyCode: boolean = false;
    isFromItem: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    disabled: boolean = false;
    disabledItem: boolean = false;
    isSubmitted: boolean = false;
    taxId: string;
    lotId: string;
    locationIds: any;
    multiCurrency: string;
    isMultiCurrency: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    model: CreateOrUpdateInvoiceItemInput;
    useExchangeRate: boolean;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new CreateOrUpdateInvoiceItemInput();
        this.chartOfAccountObj = new ChartAccountCombo();
    }
    lotSelectedChange(params) {
        this.lotId = params;
    }
    public show(params: CreateOrUpdateInvoiceItemInput,
           canSeePrice: boolean, canEditAccount: boolean,
        disable?: boolean, disableItem?: boolean,
        multiCurrency?: string, isMultiCurrency?: boolean, locationId?: number, useExchangeRate?: boolean) {
        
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
        this.multiCurrency = multiCurrency;
        this.isMultiCurrency = isMultiCurrency;
        this.active = true;
        this.disabled = disable;
        this.disabledItem = disableItem;
        this.useExchangeRate = useExchangeRate;
        this.model = params;
        this.model.deliveryNo = params.deliveryNo;
        this.model.deliveryReference = params.deliveryReference;
        this.chartOfAccountObj = {
            accountCode: params.account ? params.account.accountCode : "",
            accountName: params.account ? params.account.accountName : "",
            id: params.account ? params.account.id : "",
            item: params.account
        };
        this.lotId = params.lotId != null ? params.lotId.toString(): null;
        this.taxId = String(params.taxId);
        this.modal.show();
        this.canEditAccount = canEditAccount;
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
            this.model.lotId = Number(this.lotId);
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
    private calculateTotalItem() {
        let subTotal = this.model.qty * this.model.unitCost;
        let Totaldiscount = (subTotal * this.model.discountRate) / 100;
        this.model.total = subTotal - Totaldiscount;
        let taxRate = this.model.tax ? this.model.tax.taxRate : 0;
        let totalTax = this.model.total * taxRate;
        this.model.total = this.model.total + totalTax;
        this.calculateTotalItemByMultiCurrency();
    }

    private calculateTotalItemByMultiCurrency() {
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
        this.model.item = ItemSummaryDetailOutput.fromJS({
            id: params.obj.id,
            itemCode: params.obj.itemCode,
            itemName: params.obj.itemName,
            
            //salePrice: params.obj.salePrice;
            //inventoryAccountId: string | undefined;
            //inventoryAccount: ChartAccountDetailOutput | undefined;
            //purchaseAccountId: string | undefined;
            //purchaseAccount: ChartAccountDetailOutput | undefined;
            //saleAccountId: string | undefined;
            //saleAccount: ChartAccountDetailOutput | undefined;
            //saleTaxId: number | undefined;
            //saleTax: TaxDetailOutput | undefined;
            //averageCost: number | undefined;
            //qtyOnHand: number | undefined;
            //purchaseTaxId: number | undefined;
            //purchaseTax: TaxDetailOutput | undefined;
        });
        this.calculateTotalItem();
        //this.calculateTotalItemByMultiCurrency();
    }

    getTaxChange(params) {
        if (!params) return;
        //this.model.taxRate = params.obj.taxRate;
        this.model.tax = params.obj;
    }

}
