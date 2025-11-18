import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { ChartAccountCombo } from './../../shared/chart-account-combo.component';
import { ItemReceiptItemDetailOutput, ItemSummaryOutput, TaxSummaryOutput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'production-item-edit-popup',
    templateUrl: './edit-popup.component.html',
    styleUrls: ['./edit-popup.component.css'],
    animations: [appModuleAnimation()]
})
export class ProductionOrderEditItemComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('productionOrderItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active: boolean = false;
    saving: boolean = false;
    disableItem: boolean = false;
    disabled: boolean;
    isSubmitted: boolean = false;
    //taxId: string;
    chartOfAccountObj: ChartAccountCombo;
    model: ItemReceiptItemDetailOutput;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.canSeePrice);
    canEditAccount: boolean = true;//this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.canEditAccount);

    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new ItemReceiptItemDetailOutput();
        this.chartOfAccountObj = new ChartAccountCombo();
    }

    public show(params: ItemReceiptItemDetailOutput, disable?: boolean, disableItem?: boolean) {
        this.active = true;
        this.disabled = disable;
        this.disableItem = disableItem;
        this.model = params;
        this.chartOfAccountObj = {
            accountCode: params.inventoryAccount ? params.inventoryAccount.accountCode : "",
            accountName: params.inventoryAccount ? params.inventoryAccount.accountName : "",
            id: params.inventoryAccount ? params.inventoryAccount.id : "",
            item: params.inventoryAccount
        };
        //this.taxId = String(params.taxId);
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
            //this.model.taxId = Number(this.taxId);
            this.modalSave.emit(this.model);
            this.close(form);
        }
    }

    /**
     * Functionality for calculate total of item when change value 
     * @param params
     */
    private calculateTotalItem() {
        this.model.total = this.model.qty * this.model.unitCost;
     
    }

}
