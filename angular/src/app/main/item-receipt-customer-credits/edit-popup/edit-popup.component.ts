import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemReceiptItemDetailOutput, ItemSummaryOutput, TaxSummaryOutput, LotSummaryOutput, CreateOrUpdateItemReceiptCustomerCreditItemInput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'item-receipt-customer-credit-edit-popup',
    templateUrl: './edit-popup.component.html',
    styleUrls: ['./edit-popup.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemReceiptCustomerCreditEditItemComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountCombo') accountCombo: ChartAccountComboComponent;
    @ViewChild('itemReceiptCustomerCreditEditItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    lotId: string;
    isCutomerCredit: boolean;
    active: boolean = false;
    saving: boolean = false;
    disableItem: boolean = false;
    disabled: boolean;
    isSubmitted: boolean = false;
    locationIds: any;
    //taxId: string;
    chartOfAccountObj: ChartAccountCombo;
    clearanceAccountObj: ChartAccountCombo;
    model: CreateOrUpdateItemReceiptCustomerCreditItemInput;
    canSeePrice: boolean;// = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canEditAccount: boolean;// = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);

    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new CreateOrUpdateItemReceiptCustomerCreditItemInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.clearanceAccountObj = new ChartAccountCombo();
    }

    public show(params: CreateOrUpdateItemReceiptCustomerCreditItemInput, canSeePrice: boolean, canEditAccount: boolean, disable?: boolean, disableItem?: boolean, locationId?: number, isCutomerCredit?: boolean) {
        this.locationIds = [locationId];
        this.active = true;
        this.disabled = disable;
        this.disableItem = disableItem;
        this.model = params;
        this.isCutomerCredit = isCutomerCredit;
        this.chartOfAccountObj = {
            accountCode: params.inventoryAccount ? params.inventoryAccount.accountCode : "",
            accountName: params.inventoryAccount ? params.inventoryAccount.accountName : "",
            id: params.inventoryAccount ? params.inventoryAccount.id : "",
            item: params.inventoryAccount
        };
        this.clearanceAccountObj = {
            accountCode: params.clearanceAccount ? params.clearanceAccount.accountCode : "",
            accountName: params.clearanceAccount ? params.clearanceAccount.accountName : "",
            id: params.clearanceAccount ? params.clearanceAccount.id : "",
            item: params.clearanceAccount
        };
        setTimeout(() => {
            this.accountCombo.addAccount(this.chartOfAccountObj);
            this.accountCombo.addAccount(this.clearanceAccountObj);
        }, 10);
        this.lotId = params.lotId != null ? params.lotId.toString() : null;
        this.modal.show();
        this.canSeePrice = canSeePrice;
        this.canEditAccount = canEditAccount;
    }

    lotSelectedChange(params): void {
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
            this.model.lotId = Number(this.lotId);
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
        //let taxRate = this.model.tax ? this.model.tax.taxRate : 0;
        //let totalTax = this.model.total * taxRate;
        //this.model.total = this.model.total + totalTax;
    }

    getDefaultSelectedTax(params): void {
        //this.taxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
        this.model.inventoryAccountId = params.value ? params.value : "";
        this.model.lotId = params.value ? params.value : "";
    }

    getDefaultSelectedTaxClearance(params): void {
        //this.taxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
        this.model.clearanceAccountId = params.value ? params.value : "";
        this.model.lotId = params.value ? params.value : "";
    }

    getSelectedItemChange(params) {
        this.model.inventoryAccountId = params.obj.inventoryAccountId;
        //this.taxId = String(params.obj.purchaseTaxId);
        this.model.description = params.obj.description;
        this.model.unitCost = params.obj.purchaseCost;
        //this.model.tax = TaxSummaryOutput.fromJS({
        //    id: params.obj.purchaseTax ? params.obj.purchaseTax.id : "",
        //    taxName: params.obj.purchaseTax ? params.obj.purchaseTax.taxName : "",
        //    taxRate: params.obj.purchaseTax ? params.obj.purchaseTax.taxRate : "",
        //}); 
        this.model.item = ItemSummaryOutput.fromJS({
            id: params.obj.id,
            itemCode: params.obj.itemCode,
            itemName: params.obj.itemName,
        });
        this.model.lotDetail = LotSummaryOutput.fromJS({
            id: params.obj.id,
            lotName: params.obj.lotname,         
        });
        this.calculateTotalItem();
    }

}
