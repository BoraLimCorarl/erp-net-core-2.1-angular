import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemSummaryOutput, TaxSummaryOutput, LotSummaryOutput, BillItemDetailOutput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';

@Component({
    selector: 'bill-item-edit-popup',
    templateUrl: './bill-item-edit-popup.component.html',
    styleUrls: ['./bill-item-edit-popup.component.css'],
    animations: [appModuleAnimation()]
})
export class BillEditItemComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean;// = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);
    canEditAccount: boolean;// = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canViewAccount);
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('billEditItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('accountCombo') accountCombo: ChartAccountComboComponent;

    active: boolean = false;
    saving: boolean = false;
    disabled: boolean = false;
    disabledItem: boolean = false;
    isSubmitted: boolean = false;
    taxId: string;
    lotId: string;
    multiCurrency: string;
    IsCurrencyCode: boolean = false;
    isFromItem: boolean = false;
    isMultiCurrency: boolean = false;
    chartOfAccountObj: ChartAccountCombo;
    model: BillItemDetailOutput;
    locationIds: any;
    useExchangeRate: boolean;
   
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new BillItemDetailOutput();
        this.chartOfAccountObj = new ChartAccountCombo();
        
    }

    public show(params: BillItemDetailOutput, canSeePrice: boolean,
        canEditAccount: boolean,
        disable?: boolean,
        disableItem?: boolean,
        multiCurrency?: string,
        isMultiCurrency?: boolean,
        locationId?: number,
        useExchangeRate?: boolean
    ) {

        if (params.itemId != null) {

            this.isFromItem = true;
        } else
        {
            this.isFromItem = false;
        }

        if (this.currency == multiCurrency) {
            this.IsCurrencyCode = true;
        } else
        {
            this.IsCurrencyCode = false;
        }
        this.locationIds = [locationId];
        this.isMultiCurrency = isMultiCurrency;
        this.multiCurrency = multiCurrency;
        this.active = true;
        this.disabled = disable;
        this.disabledItem = disableItem;
        this.useExchangeRate = useExchangeRate;
        this.model = params;
        this.chartOfAccountObj = {
            accountCode: params.inventoryAccount ? params.inventoryAccount.accountCode : "",
            accountName: params.inventoryAccount ? params.inventoryAccount.accountName : "",
            id: params.inventoryAccount ? params.inventoryAccount.id : "",
            item: params.inventoryAccount
        };
        setTimeout(() => {
            this.accountCombo.addAccount(this.chartOfAccountObj);
        }, 10);
        this.taxId = String(params.taxId);
        this.lotId = params.lotId != null ? params.lotId.toString() : null;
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
            this.model.taxId = Number(this.taxId);
            //this.model.lotId = String(this.lotId);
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
        this.model.inventoryAccountId = params.value ? params.value : "";
    }

    lotSelectedChange(params): void {
        this.lotId = params.lotDetail ? (params.lotDetail ? params.lotDetail.id.toString() : null) : null;      
    }

    getSelectedItemChange(params) {
        this.model.inventoryAccountId = params.obj.inventoryAccountId;
        this.taxId = String(params.obj.purchaseTaxId);
        this.model.description = params.obj.description;
        this.model.unitCost = params.obj.purchaseCost;
        this.model.tax = TaxSummaryOutput.fromJS({
            id: params.obj.purchaseTax ? params.obj.purchaseTax.id : "",
            taxName: params.obj.purchaseTax ? params.obj.purchaseTax.taxName : "",
            taxRate: params.obj.purchaseTax ? params.obj.purchaseTax.taxRate : "",
        });
        this.model.lotDetail = LotSummaryOutput.fromJS({
            id: params.lotId ? params.lotId : "",
            lotName: params.lotDetail.lotName ? params.lotDetail.lotName : "",           
        }); 
        this.model.item = ItemSummaryOutput.fromJS({
            id: params.obj.id,
            itemCode: params.obj.itemCode,
            itemName: params.obj.itemName,
        });
        this.calculateTotalItem();
       // this.calculateTotalItemByMultiCurrency();
    }

    getTaxChange(params) {
        if (!params) return;
        //this.model.taxRate = params.obj.taxRate;
        this.model.tax = params.obj;
    }
}
