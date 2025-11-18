import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener, ChangeDetectorRef } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { CreateItemInput, ItemTypeDetailOutput, GetItemTypeListInput, PropertyOutput, LotDetailOutput, CreateOrItemPropertyInput, ItemTypeServiceProxy, ItemServiceProxy, PropertyServiceProxy, GroupItems, PropertyDetailOutput, FindPropertyValueDetailOutput, CustomItemCodeInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { CreateItemPropertyModalComponent } from '@app/main/item-properties/create-modal.component';
import { NgForm } from '@angular/forms';
import { MessageConfirmComponent } from '@app/main/locations/message-confirm/message-confirm.component';
import { BsModalService, ModalDirective } from 'ngx-bootstrap';
@Component({
    selector: 'app-create-shot-cut-item',
    templateUrl: './create-shot-cut-item.component.html',
    styleUrls: ['./create-shot-cut-item.component.css']
})
export class CreateShotCutItemComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    autoItemCode = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: CreateItemInput;
    itemTypeInput: GetItemTypeListInput;
    itemTypeDetailOutput: any;
    itemTypeSelected: ItemTypeDetailOutput;
    isCanCreateTax: boolean = true;
    isTrackOrderItem: boolean;
    isPurchase: boolean;
    isSale: boolean;
    properties = Array<PropertyOutput>();
    modelProperties: Array<any>;
    purchaseTaxId: string;
    saleTaxId: string;
    selectItemPlaceholder = this.l("SelectItem");
    inventoryPlaceholder = this.l("SelectInventoryAccount");
    selectPurchasePlaceholder = this.l("SelectPurchaseAccount");
    selectSalePlaceholder = this.l("SelectSaleAccount");
    selectPurchaseTaxPlaceholder = this.l("SelectPurchaseTax");
    selectSaleTaxPlaceholder = this.l("SelectSaleTax");
    loading: boolean;
    isRequireAccountPurchaseOrSale: boolean;
    userMember: any;
    userGroup: any;
    activeTap = 6;
    selectedLotId: any;
    selectedLot: LotDetailOutput;
    property: PropertyDetailOutput;
    hasCreateNewChartAccount = false;
    @ViewChild('createModal') createModal: CreateItemPropertyModalComponent;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private cdref: ChangeDetectorRef,
        private _itemTypeService: ItemTypeServiceProxy,
        private _itemService: ItemServiceProxy,
        private _itemProperty: PropertyServiceProxy,
        private modalService: BsModalService

    ) {
        super(injector);
    }

    ngOnInit() {
        this.initVariable();

    }
    public getSelectedItemChange(params: any, row: any) {
        row.cost = params.obj.purchaseCost ? params.obj.purchaseCost : 0;
        this.getTotal(row);
    }

    public getTotal(params: any) {
        return params.total = params.cost * params.quantity;
    }
    private getSelectItem() {
        //@todo
    }

    private initVariable() {
        this.active = true;
        this.activeTap = 1;
        this.model = new CreateItemInput();
        this.model.member = 1;
        this.model.userGroups = [];
        this.property = new PropertyDetailOutput();
        this.autoItemCode = this.appSession.tenant.autoItemCode;
        this.purchaseTaxId = String(this.appSession.tenant.taxId);
        this.saleTaxId = String(this.appSession.tenant.taxId);     
        if (!this.model.properties) {
            this.model.properties = Array<CreateOrItemPropertyInput>();
        }
        this.model.defaultLots = [];
        this.modelProperties = [];     
        this.itemTypeInput = new GetItemTypeListInput();
        this.itemTypeSelected = new ItemTypeDetailOutput();
        this.getItemType();
        this.getItemProperty();
        this.model.saleAccountId = this.appSession.tenant.revenueAccountId;
        this.model.inventoryAccountId = this.appSession.tenant.inventoryAccountId;
        this.model.purchaseAccountId = this.itemTypeSelected.displayInventoryAccount ? this.appSession.tenant.cogsAccountId : this.appSession.tenant.expenseAccountId;
        if (!this.hasAccountingFeature) {
            this.isSale = true;
            this.model.salePrice = 0;
            this.isPurchase = true;
            this.model.purchaseCost = 0;
        }
    }
    private checkAutoItemCode(){
        var input = CustomItemCodeInput.fromJS({
            itemTypeId : this.model.itemTypeId
        });
        this._itemService.customItemCode(input).subscribe((result) => {
            this.autoItemCode = result.customCode;
        });
    }
    private getItemType(): void {
        this._itemTypeService.find(this.itemTypeInput).subscribe((result) => {
            this.itemTypeDetailOutput = result.items;

            let find = result.items.find(s => s.name == "Item");
            this.itemTypeSelected = find ? find : result.items.length ? result.items[0] : undefined; // init default value for selected item
            this.setDefaultAccount();
            this.model.itemTypeId = find.id;
            this.checkAutoItemCode();
        });
    }

    getItemProperty(): void {
        this.loading = true;
        this.properties = [];
        this.modelProperties = [];
        this._itemProperty.find(this.itemTypeInput)
            .pipe(finalize(() => this.loading = false)).subscribe((result) => {
                this.properties = result.items;//get for display in ui for select 
                this.addDefaultValue(result.items);
            });
    }

    public addDefaultValue(properties: PropertyOutput[]) {

        properties.map(x => {
            let defaultValue = x.value.find(d => d.isDefault);
            let temp = {
                name: x.name,
                values: x.value,
                obj: defaultValue ? defaultValue : new FindPropertyValueDetailOutput(),
                isRequired: x.isRequired,
                id: x.id
            };
            this.modelProperties.push(temp);
        });

    }

    public getDefaultSelectedSale(params): void {
        if (!params) return;
        this.model.saleAccountId = params.value;
        this.saleTaxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
    }

    public getDefaultSelectedPurchase(params): void {
        if (!params) return;
        this.model.purchaseAccountId = params.value;
        this.purchaseTaxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
    }

    public getDefaultSelectedInventory(params): void {
        this.model.inventoryAccountId = params ? (params.value ? params.value : params) : "";
    }
    public checkProperty(params: any): void {
        if (params) {
            params.propertyValueId = params.values[0].id;
            params.propertyId = params.obj.id;
        }
    }
    addValue(params: any) {

        this.createModal.show(true, params);
    }

    close(form?: NgForm) {
        this.active = false;
        this.bsModalRef.hide();
        this.reset(form);
    }
    createNewItem(): void {
        this.createModal.show();
    };
    private reset(form: NgForm) {
        form.reset();
        if (!this.hasAccountingFeature) {
            this.initVariable();
            this.isSubmitted = false;
        }
        else {
            this.model = new CreateItemInput();
            this.model.inventoryAccountId = undefined;
            this.model.member = 1;
            this.activeTap = 1;
            this.model.userGroups = [];
            this.model.saleAccountId = undefined;
            this.model.purchaseAccountId = undefined;         
            this.model.defaultLots = [];
            this.model.properties = this.properties.map(x => {
                let res = {
                    id: null,
                    propertyId: x.id,
                    propertyValueId: null
                };
                return CreateOrItemPropertyInput.fromJS(res);
            });
            this.itemTypeSelected = this.itemTypeDetailOutput[2];
            this.getItemType();
            this.getItemProperty();
            this.isSubmitted = false;        
        }

    }

    checkValidation(count: any) {
        let modalRef = this.modalService.show(
            MessageConfirmComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md modal-dialog-centered',
                initialState: {
                    headerTitle: this.l('MaximumItemCount_Error_Detail_Header', count),
                    bodyTilte: this.l("MaximumItemCount_Error_Detail_Body"),
                },
                ignoreBackdropClick: true,
            }
        );
    }
    setDefaultAccount (){
        this.model.saleAccountId = this.appSession.tenant.revenueAccountId;
        this.model.inventoryAccountId = this.appSession.tenant.inventoryAccountId;        
        this.model.purchaseAccountId = this.itemTypeSelected.displayInventoryAccount ? this.appSession.tenant.cogsAccountId : this.appSession.tenant.expenseAccountId;
        this.model.itemTypeId = this.itemTypeSelected.id;
        this.checkAutoItemCode();
    }
    private save(form, bool: boolean): void {
        if (!this.hasAccountingFeature) {
            if (this.isSale) this.model.saleAccountId = this.appSession.tenant.revenueAccountId;
            if (this.itemTypeSelected.displayInventoryAccount) this.model.inventoryAccountId = this.appSession.tenant.inventoryAccountId;
            if (this.isPurchase) {
                this.model.purchaseAccountId = this.itemTypeSelected.displayInventoryAccount ?
                    this.appSession.tenant.cogsAccountId : this.appSession.tenant.expenseAccountId;
            }
        }

        this.saving = true;
        if (this.isPurchase) {
            this.model.purchaseTaxId = Number(this.purchaseTaxId);
        } else {
            this.model.purchaseAccountId = null;
            this.model.purchaseCost = null;
            this.model.purchaseTaxId = null;
        }
        if (this.isSale) {
            this.model.saleTaxId = Number(this.saleTaxId);
        } else {
            this.model.saleAccountId = null;
            this.model.salePrice = null;
            this.model.saleTaxId = null;
        }
        if (!this.itemTypeSelected.displayInventoryAccount) {
            this.model.inventoryAccountId = null;
        }
        if (!this.itemTypeSelected.displaySubItem) {
            this.model.showSubItems = false;
        }
        this.model.saleCurrenyId = this.appSession.tenant.currencyId;
        this.model.purchaseCurrencyId = this.appSession.tenant.currencyId;
        this.model.itemTypeId = this.itemTypeSelected.id;

        this.modelProperties.map(x => {

            if (x.isRequired && x.obj.propertyValueId == null) {
                this.message.error(this.l('IsRequired', x.name));
                this.saving = false;
            }
        });
        if (this.saving) {
            this.model.properties = this.modelProperties.map(x => {
                let res = {
                    id: null,
                    propertyId: x.id,
                    propertyValueId: x.obj.propertyValueId == undefined ? null : x.obj.propertyValueId
                };
                return CreateOrItemPropertyInput.fromJS(res);
            });

            this._itemService.checkMaxItemCount()
                .pipe(finalize(() => this.saving = false))
                .subscribe((result) => {
                    if (result.maxCount > 0 && result.maxCount <= result.maxCurrentCount) {
                        this.checkValidation(result.maxCount);
                    }
                    else {
                        this._itemService.create(this.model)
                            .pipe(finalize(() => this.saving = false))
                            .subscribe((result) => {
                                this.notify.info(this.l('SavedSuccessfully'));
                                this.modalSave.emit(result);
                                if (bool) {
                                    this.reset(form);
                                } else {
                                    this.close(form);
                                }
                            });
                    }
                });
        }
    }

    public onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            if (this.itemTypeSelected.displayInventoryAccount) {
                if (!this.model.inventoryAccountId) return;
            }
            if (this.isSale) {
                if (!this.model.saleAccountId && !this.saleTaxId) return;
            }
            if (this.isPurchase) {
                if (!this.model.purchaseAccountId && !this.purchaseTaxId) return;
            }
            this.isRequireAccountPurchaseOrSale = false;
            if (!this.isPurchase && !this.isSale) {
                this.isRequireAccountPurchaseOrSale = true;
                return;
            }
            this.save(form, bool);
        }
    }
}
