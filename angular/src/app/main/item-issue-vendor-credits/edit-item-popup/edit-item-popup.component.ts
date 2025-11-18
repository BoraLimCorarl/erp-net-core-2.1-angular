import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemSummaryOutput, TaxSummaryOutput } from '@shared/service-proxies/service-proxies';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'item-issue-vendor-credit-edit-popup',
    templateUrl: './edit-item-popup.component.html'
})
export class ItemIssueVendorCreditPopupComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('invoiceEditItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('chartOfPAccount') chartOfPAccount: ChartAccountComboComponent;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    active: boolean = false;
    saving: boolean = false;
    disabled: boolean = false;
    disabledItem: boolean = false;
    isSubmitted: boolean = false;
    taxId: string;
    fromLotId: number;
    locationIds: any;
    chartOfAccountObj: ChartAccountCombo;
    chartOfPAccountObj: ChartAccountCombo;
    model: ItemListDetailCustomDto;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new ItemListDetailCustomDto();
        this.chartOfAccountObj = new ChartAccountCombo();
    }

    public show(params: ItemListDetailCustomDto, disable?: boolean, disableItem?: boolean, locationId?: number) {
        this.locationIds = [locationId];
        this.modal.show();
        this.active = true;
        this.disabled = disable;
        this.disabledItem = disableItem;
        this.model = params;
        this.model.fromLotId = params.fromLotId;
        this.fromLotId = params.fromLotId;
        this.model.inventoryAccountId = params.inventoryAccountId;
        this.chartOfAccountObj = {
            accountCode: params.inventoryAccount ? params.inventoryAccount.accountCode : "",
            accountName: params.inventoryAccount ? params.inventoryAccount.accountName : "",
            id: params.inventoryAccountId,
            item: params.inventoryAccount
        };
        this.chartOfAccount.addAccount(this.chartOfAccountObj);


        this.model.purchaseAccountId = params.purchaseAccountId;
        this.chartOfPAccountObj = {
            accountCode: params.purchaseAccount ? params.purchaseAccount.accountCode : "",
            accountName: params.purchaseAccount ? params.purchaseAccount.accountName : "",
            id: params.purchaseAccountId,
            item: params.purchaseAccount
        };
        this.chartOfPAccount.addAccount(this.chartOfPAccountObj);           
        this.taxId = String(params.taxId);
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
            this.model.fromLotId = Number(this.fromLotId);
            this.model.taxId = Number(this.taxId);
            this.modalSave.emit(this.model);
            this.close(form);
        }
    }
    lotSelectedChange(params) {
        this.fromLotId = params.fromLotId;
    }
    /**
     * Functionality for calculate total of item when change value 
     * @param params
     */
    calculateTotalItem() {
        let subTotal = this.model.qty * this.model.unitCost;
        let Totaldiscount = (subTotal * this.model.discountRate) / 100;
        this.model.total = subTotal - Totaldiscount;
        let taxRate = this.model.tax ? this.model.tax.taxRate : 0;
        let totalTax = this.model.total * taxRate;
        this.model.total = this.model.total + totalTax;
    }

    getDefaultSelectedTax(params): void {
        this.taxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
        this.model.inventoryAccountId = params.value ? params.value : "";
    }

    getDefaultSelectedPTax(params): void {
        this.taxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
        this.model.purchaseAccountId = params.value ? params.value : "";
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
        //this.model.item = ItemSummaryOutput.fromJS({
        //    id: params.obj.id,
        //    itemCode: params.obj.itemCode,
        //    itemName: params.obj.itemName,
        //});
        this.calculateTotalItem();
    }

    getTaxChange(params) {
        if (!params) return;
        //this.model.taxRate = params.obj.taxRate;
        this.model.tax = params.obj;
    }

}
