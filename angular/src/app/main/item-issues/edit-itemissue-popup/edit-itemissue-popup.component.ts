import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import { ItemIssueItemDetailOutput, ItemSummaryDetailOutput, TaxSummaryOutput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
  selector: 'app-edit-itemissue-popup',
  templateUrl: './edit-itemissue-popup.component.html',
  styleUrls: ['./edit-itemissue-popup.component.css'],
  animations: [appModuleAnimation()]
})
export class EditItemissuePopupComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean;// = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    canEditAccount: boolean;// = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount) || this.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('itemIssueEditItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('chartOfAccountCOGS') chartOfAccountCOGS: ChartAccountComboComponent;
    @ViewChild('chartOfAccountInv') chartOfAccountInv: ChartAccountComboComponent;
    active: boolean = false;
    saving: boolean = false;
    disableItem: boolean = false;
    disabled: boolean;
    lotId: any;
    locationIds: any;
    isSubmitted: boolean = false;
    //taxId: string;
    chartOfAccountObj: ChartAccountCombo;
    chartOfAccountObjCOGS: ChartAccountCombo;
    model: ItemIssueItemDetailOutput;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new ItemIssueItemDetailOutput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.chartOfAccountObjCOGS = new ChartAccountCombo();
    }
    lotSelectedChange(params) {
        this.lotId = params;
    }
    public show(params: ItemIssueItemDetailOutput, canSeePrice: boolean, canEditAccount: boolean, disable?: boolean, disableItem?: boolean, locationId?: number) {
        this.modal.show();
        this.locationIds = [locationId];
        this.active = true;
        this.disabled = disable;
        this.disableItem = disableItem;
        this.model = params;
        this.lotId = params.fromLotId;
        this.canEditAccount = canEditAccount;
        this.canSeePrice = canSeePrice;
        this.chartOfAccountObj = {
            accountCode: params.inventoryAccount ? params.inventoryAccount.accountCode : "",
            accountName: params.inventoryAccount ? params.inventoryAccount.accountName : "",
            id: params.inventoryAccount ? params.inventoryAccount.id : "",
            item: params.inventoryAccount
        };
        this.chartOfAccountInv.addAccount(this.chartOfAccountObj);
        this.chartOfAccountObjCOGS = {
            accountCode: params.purchaseAccount ? params.purchaseAccount.accountCode : "",
            accountName: params.purchaseAccount ? params.purchaseAccount.accountName : "",
            id: params.purchaseAccount ? params.purchaseAccount.id : "",
            item: params.purchaseAccount
        };
        this.chartOfAccountCOGS.addAccount(this.chartOfAccountObjCOGS);
    }

    public onShown(): void {       
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.model.fromLotId = Number(this.lotId);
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
       
    }
    getDefaultSelectedTaxByCOGS(params): void{
        this.model.purchaseAccountId = params.value ? params.value : "";
    }
    getDefaultSelectedTax(params): void {     
        this.model.inventoryAccountId = params.value ? params.value : "";
    }

    getSelectedItemChange(params) {
        this.model.inventoryAccountId = params.obj.inventoryAccountId;
        this.model.purchaseAccountId = params.obj.purchaseAccountId; 
        this.model.description = params.obj.description;
        this.model.unitCost = params.obj.purchaseCost;
       
        this.model.item = ItemSummaryDetailOutput.fromJS({
            id: params.obj.id,
            itemCode: params.obj.itemCode,
            itemName: params.obj.itemName,
        });
        this.calculateTotalItem();
    }

}
