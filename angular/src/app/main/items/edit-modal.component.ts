import {
    Component, ViewChild, Injector, Output,
    EventEmitter, ElementRef, OnInit
} from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import {
    ItemServiceProxy, ItemDetailOutput, UpdateItemInput, GetItemTypeListInput,
    PropertyServiceProxy, CreateOrItemPropertyInput, PropertyOutput, GroupItems, UpdateItemInputMember, ItemLotDto, LotDetailOutput,
    CustomItemCodeInput
} from '@shared/service-proxies/service-proxies';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { ChartAccountCombo, ChartAccountComboComponent } from './../shared/chart-account-combo.component';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editItemModal',
    templateUrl: './edit-modal.component.html',
    styleUrls: ['./items.component.css'],
})
export class EditItemModalComponent extends GalleryComponentBase implements OnInit {
    activeTap = 1;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editItemModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: ItemDetailOutput;
    modelEdit: UpdateItemInput;
    itemTypeInput: GetItemTypeListInput;
    listChartOfAccountInventory: ChartAccountCombo;
    listChartOfAccountPurchase: ChartAccountCombo;
    listChartOfAccountSale: ChartAccountCombo;
    itemTypeDetailOutput: any;
    itemTypeSelect: string;
    itemTypeSelected: any;//declare for get select value in ng-select coz it model support array or string only
    hasCreateNewChartAccount: boolean = true;
    isCanCreateTax: boolean = true;
    isTrackOrderItem: boolean;
    isPurchase: boolean;
    isSale: boolean;
    properties: PropertyOutput[];
    displayProperties: Array<any>;
    loading: boolean = false;
    propertyObj: CreateOrItemPropertyInput;
    purchaseTaxId: string;
    parentItemId: string;
    saleTaxId: string;
    modelProperties: Array<any>;
    inventoryPlaceholder = this.l("SelectInventoryAccount");
    selectPurchasePlaceholder = this.l("SelectPurchaseAccount");
    selectSalePlaceholder = this.l("SelectSaleAccount");
    selectPurchaseTaxPlaceholder = this.l("SelectPurchaseTax");
    selectSaleTaxPlaceholder = this.l("SelectSaleTax");
    isRequireAccountPurchaseOrSale: boolean;
    userGroup: any;
    userMember: any;
    selectedLotId: any;
    selectedLot: LotDetailOutput;
    autoItemCode =false;
    useautoBacthNo = false;
    selectItemPlaceholder = this.l("SelectItem");
    isFomulaCode : boolean;
    locationId :any;
    locationIds :any;
    constructor(
        injector: Injector,
        private _itemService: ItemServiceProxy,
        private _itemProperty: PropertyServiceProxy
    ) {
        super(injector);
    }
    private checkAutoItemCode(){
        var input = CustomItemCodeInput.fromJS({
            itemTypeId : this.model.itemTypeId
        });
        this._itemService.customItemCode(input).subscribe((result) => {
            this.autoItemCode = result.customCode;
            this.isFomulaCode = result.formula;
        });
    }
    public ngOnInit() {
        this.model = new ItemDetailOutput();
        this.model.saleAccountId = "";
        this.model.purchaseAccountId = "";
        this.modelEdit = new UpdateItemInput();
        this.itemTypeInput = new GetItemTypeListInput();
        this.propertyObj = new CreateOrItemPropertyInput(); 
        this.useautoBacthNo = this.appSession.tenant.useBatchNo; 
        
    }

    public show(id: string) {
        this.modal.show();
        this.active = true;
        this.getItemProperty(id);
        this.listChartOfAccountInventory = new ChartAccountCombo();
        this.listChartOfAccountPurchase = new ChartAccountCombo();
        this.listChartOfAccountSale = new ChartAccountCombo();
      
    }

    public addUserGroups() {
        if (this.userMember) {
            let checkExist = this.checkIfExist(this.model.userGroups, "userGroupId", this.userMember.value);
            if (!checkExist.bool) {
                this.model.userGroups.push(new GroupItems({
                    id: null,
                    userGroupId: this.userMember.value,
                    userGroupName: this.userMember.label,
                }));
            }
        }
        this.userGroup = undefined;
        this.userMember = null;
    }

    public removeUserGroup(index: number) {
        this.model.userGroups.splice(index, 1);
    }

    public deleteAllUserGroups() {
        this.model.userGroups = [];
    }

    public selectedMember(params) {
        this.userMember = params;
        this.userGroup = params.value;
    }

    private getItemDetail(id: string) {
        this._itemService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
                this.listChartOfAccountInventory = {
                    accountCode: result.inventoryAccount ? result.inventoryAccount.accountCode : "",
                    accountName: result.inventoryAccount ? result.inventoryAccount.accountName : "",
                    id: result.inventoryAccount ? result.inventoryAccount.id : "",
                    item: result.inventoryAccount
                };

                this.listChartOfAccountSale = {
                    accountCode: result.saleAccount ? result.saleAccount.accountCode : "",
                    accountName: result.saleAccount ? result.saleAccount.accountName : "",
                    id: result.saleAccount ? result.saleAccount.id : "",
                    item: result.saleAccount
                };
                
                this.listChartOfAccountPurchase = {
                    accountCode: result.purchaseAccount ? result.purchaseAccount.accountCode : "",
                    accountName: result.purchaseAccount ? result.purchaseAccount.accountName : "",
                    id: result.purchaseAccount ? result.purchaseAccount.id : "",
                    item: result.purchaseAccount
                };

                this.model.saleAccountId = result.saleAccountId ? result.saleAccountId : "";
                this.model.purchaseAccountId = result.purchaseAccountId ? result.purchaseAccountId : "";               
                this.itemTypeSelect = result.itemType.id.toString();
                this.itemTypeSelected = result.itemType;
                if (result.reorderPoint > 0) {
                    this.isTrackOrderItem = true
                }
                if (result.purchaseAccountId) {
                    this.isPurchase = true;
                    this.purchaseTaxId = result.purchaseTax.id.toString();
                }
                if (result.saleAccountId) {
                    this.isSale = true;
                    this.saleTaxId = result.saleTax.id.toString();
                }

                this.modelProperties = [];
                let dict = {};
                this.model.properties.map(y => {
                    dict[y.propertyId] = { id: y.id, propertyValueId: y.propertyValueId };
                });
                this.modelEdit.properties = this.properties.map(x => {
                    let res = {
                        id: dict[x.id] ? dict[x.id].id : null,
                        propertyId: x.id,
                        propertyValueId: dict[x.id] ? dict[x.id].propertyValueId : null,
                    };
                    let obj = CreateOrItemPropertyInput.fromJS(res);
                    let temp = {
                        name: x.name,
                        values: x.value,
                        obj: obj,
                        isRequired : x.isRequired
                    };
                    this.modelProperties.push(temp);
                    return obj;
                });

                this.loadImage(this.model.imageId);
                this.model.itemTypeId = result.itemTypeId;
                this.checkAutoItemCode();
            });
    }

    loadImage(imageId: string) {
        let image = document.getElementById('editImage') as HTMLImageElement;
        if (!image) return;

        if (imageId) {
            this.download(imageId, "blob", result => {
                image.src = URL.createObjectURL(result);
            });
        }
        else {
            image.src = this.blankItemImageUrl;
        }
    }

    getDefaultSelectedItemType(params: any) {
        this.itemTypeSelect = params.value;
        this.itemTypeSelected = params.obj;
        this.setDefaultAccount();
    }
    setDefaultAccount (){
        this.model.saleAccountId = this.appSession.tenant.revenueAccountId;
        this.model.inventoryAccountId = this.appSession.tenant.inventoryAccountId;        
        this.model.purchaseAccountId = this.itemTypeSelected.displayInventoryAccount ? this.appSession.tenant.cogsAccountId : this.appSession.tenant.expenseAccountId;
        this.model.itemTypeId = this.itemTypeSelected.id;
        this.checkAutoItemCode();
    }

    // Functionality get single value
    getSelectItem() {
        //@todo
    }
    // Functionality get multiple Obj
    getSelectedItemChange(params: any, row: any) {
        row.cost = params.obj.purchaseCost ? params.obj.purchaseCost : 0;
        this.getTotal(row);
    }

    // Function get total of sub item 
    getTotal(params: any) {
        return params.total = params.cost * params.quantity;
    }
    private getItemProperty(itemId: string) {
        this.loading = true;
        this._itemProperty.find(this.itemTypeInput).subscribe((result) => {
            this.properties = result.items;
            this.getItemDetail(itemId);
        });
    }

    getDefaultSelectedSale(params) {
        this.model.saleAccountId = params.value;
        this.saleTaxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
    }

    getDefaultSelectedPurchase(params) {
        this.model.purchaseAccountId = params.value;
        this.purchaseTaxId = params.item ? (params.item.tax ? params.item.tax.id.toString() : null) : null;
    }

    getDefaultSelectedInventory(params) {
        this.model.inventoryAccountId = params ? (params.value ? params.value : params) : "";
    }
    

    public onShown() {
        
    }

    save(form, bool: boolean) {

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
            this.modelEdit.purchaseTaxId = Number(this.purchaseTaxId);
            this.modelEdit.purchaseAccountId = this.model.purchaseAccountId;
            this.modelEdit.purchaseCost = this.model.purchaseCost;
        } else {
            this.modelEdit.purchaseAccountId = null;
            this.modelEdit.purchaseCost = null;
            this.modelEdit.purchaseTaxId = null;
        }
        if (this.isSale) {
            this.modelEdit.saleTaxId = Number(this.saleTaxId);
            this.modelEdit.saleAccountId = this.model.saleAccountId;
            this.modelEdit.salePrice = this.model.salePrice;
        } else {
            this.modelEdit.saleAccountId = null;
            this.modelEdit.salePrice = null;
            this.modelEdit.saleTaxId = null;
        }

        if (!this.itemTypeSelected.displaySubItem) {
            this.modelEdit.showSubItems = false;
        }
        if (!this.itemTypeSelected.displayInventoryAccount) {
            this.model.inventoryAccountId = null;
        }
        this.modelEdit.barcodeSameAsItemCode = this.model.barcodeSameAsItemCode;
        this.modelEdit.min = this.model.min;
        this.modelEdit.max = this.model.max;
        this.modelEdit.id = this.model.id;
        this.modelEdit.member = this.model.member == 1 ? UpdateItemInputMember._1 : UpdateItemInputMember._2;
        this.modelEdit.itemCode = this.model.itemCode;
        this.modelEdit.itemName = this.model.itemName;
        this.modelEdit.itemTypeId = Number(this.itemTypeSelect);      
        this.modelEdit.inventoryAccountId = this.model.inventoryAccountId;
        this.modelEdit.trackExpiration = this.model.trackExpiration;
        this.modelEdit.trackSerial = this.model.trackSerial;
        // verify check true else empty result model
        this.modelEdit.reorderPoint = this.isTrackOrderItem ? this.model.reorderPoint : null;    
        this.modelEdit.barcode = this.model.barcode;
        this.modelEdit.imageId = this.model.imageId;
        this.modelEdit.useBatchNo = this.model.useBatchNo;
        this.modelEdit.autoBatchNo = this.model.autoBatchNo;
        this.modelEdit.batchNoFormulaId = this.model.batchNoFormulaId;

        this.modelEdit.description = this.model.description;
        this.modelEdit.userGroups = this.model.userGroups;
        this.modelEdit.showSubItems = this.model.showSubItems;
        this.modelEdit.defaultLots = this.model.defaultLots;
        this.modelProperties.map(x => {

            if (x.isRequired && x.obj.propertyValueId == null){
                  this.message.error(this.l('IsRequired',x.name));
                  this.saving = false;             
            }
          });

        if(this.saving){
            this.modelEdit.properties = this.modelProperties.map(x => {
                let res = {
                    id: x.obj.id,
                    propertyId: x.obj.propertyId,
                    propertyValueId: x.obj.propertyValueId
                };
                return CreateOrItemPropertyInput.fromJS(res);
            });
            this._itemService.updateAsync(this.modelEdit)
                .pipe(finalize(() => this.saving = false))
                .subscribe((result) => { 
                    this.notify.info(this.l('SavedSuccessfully'));
                    this.modalSave.emit(null);
                    if (bool) {
                        this.reset(form);
                    } else {
                        this.close(form);
                    }
                });
        }      
    }

    checkProperty(params: any): void {
        if (params) {
            params.propertyValueId = params.value[0].id;
            params.propertyId = params.id;
        }
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }
    
    onSubmit(form : NgForm,bool: boolean) {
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

    onSubmitSaveUpdateItemCode(form :NgForm,bool :boolean){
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
            this.saveUpdateItemCode(form, bool);
        }
    }

    saveUpdateItemCode(form, bool: boolean) {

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
            this.modelEdit.purchaseTaxId = Number(this.purchaseTaxId);
            this.modelEdit.purchaseAccountId = this.model.purchaseAccountId;
            this.modelEdit.purchaseCost = this.model.purchaseCost;
        } else {
            this.modelEdit.purchaseAccountId = null;
            this.modelEdit.purchaseCost = null;
            this.modelEdit.purchaseTaxId = null;
        }
        if (this.isSale) {
            this.modelEdit.saleTaxId = Number(this.saleTaxId);
            this.modelEdit.saleAccountId = this.model.saleAccountId;
            this.modelEdit.salePrice = this.model.salePrice;
        } else {
            this.modelEdit.saleAccountId = null;
            this.modelEdit.salePrice = null;
            this.modelEdit.saleTaxId = null;
        }

        if (!this.itemTypeSelected.displaySubItem) {
            this.modelEdit.showSubItems = false;
        }
        if (!this.itemTypeSelected.displayInventoryAccount) {
            this.model.inventoryAccountId = null;
        }
        this.modelEdit.barcodeSameAsItemCode = this.model.barcodeSameAsItemCode;
        this.modelEdit.min = this.model.min;
        this.modelEdit.max = this.model.max;
        this.modelEdit.id = this.model.id;
        this.modelEdit.member = this.model.member == 1 ? UpdateItemInputMember._1 : UpdateItemInputMember._2;
        this.modelEdit.itemCode = this.model.itemCode;
        this.modelEdit.itemName = this.model.itemName;
        this.modelEdit.itemTypeId = Number(this.itemTypeSelect);      
        this.modelEdit.inventoryAccountId = this.model.inventoryAccountId;
        this.modelEdit.trackExpiration = this.model.trackExpiration;
        this.modelEdit.trackSerial = this.model.trackSerial;
        // verify check true else empty result model
        this.modelEdit.reorderPoint = this.isTrackOrderItem ? this.model.reorderPoint : null;    
        this.modelEdit.barcode = this.model.barcode;
        this.modelEdit.imageId = this.model.imageId;
        this.modelEdit.useBatchNo = this.model.useBatchNo;
        this.modelEdit.autoBatchNo = this.model.autoBatchNo;
        this.modelEdit.batchNoFormulaId = this.model.batchNoFormulaId;

        this.modelEdit.description = this.model.description;
        this.modelEdit.userGroups = this.model.userGroups;
        this.modelEdit.showSubItems = this.model.showSubItems;
        this.modelEdit.defaultLots = this.model.defaultLots;
        this.modelProperties.map(x => {

            if (x.isRequired && x.obj.propertyValueId == null){
                  this.message.error(this.l('IsRequired',x.name));
                  this.saving = false;             
            }
          });

        if(this.saving){
            this.modelEdit.properties = this.modelProperties.map(x => {
                let res = {
                    id: x.obj.id,
                    propertyId: x.obj.propertyId,
                    propertyValueId: x.obj.propertyValueId
                };
                return CreateOrItemPropertyInput.fromJS(res);
            });
            this._itemService.updateAndResetItemCode(this.modelEdit)
                .pipe(finalize(() => this.saving = false))
                .subscribe((result) => { 
                    this.notify.info(this.l('SavedSuccessfully'));
                    this.modalSave.emit(null);
                    if (bool) {
                        this.reset(form);
                    } else {
                        this.close(form);
                    }
                });
        }      
    }


    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;   
    }

    onLotChange(lot: LotDetailOutput) {
        this.selectedLot = lot;
    }

    locationChange() {  
        this.selectedLotId = undefined;
        this.locationIds = this.locationId ? [this.locationId] : undefined;
    }
    addItemLot() {

        if (!this.selectedLot) return;
        let lot = this.selectedLot;

        let find = this.model.defaultLots.find(s => s.locationId == lot.locationId);
        if (find) {
            this.message.error(this.l("Duplicated", this.l("Location")));
            return;
        }

        var itemLot = new ItemLotDto();
        itemLot.id = lot.id;
        itemLot.lotName = lot.lotName;
        itemLot.locationId = lot.locationId;
        itemLot.locationName = lot.location.locationName;

        this.model.defaultLots.push(itemLot);
        this.selectedLot = undefined;
        this.selectedLotId = undefined;
        this.locationId = undefined;
        this.locationIds = undefined;
    }

    removeItemLot(index: number) {
        this.model.defaultLots.splice(index, 1);
    }

    deleteAllItemLots() {
        this.model.defaultLots = [];
    }

    fileChange(image: HTMLImageElement, event: Event) {
        let file = event.currentTarget as HTMLInputElement;
        if (file && file.files.length) {
            image.src = window.URL.createObjectURL(file.files[0]);

            this.upload(file.files[0], 2, (result) => {
                this.model.imageId = result.galleryId;
                this.notify.success(this.l("UploadSuccess"));
            })
        }
    }

    useBatchNoChange(event: boolean) {
        if (!event) {
            this.model.autoBatchNo = false;
            this.model.batchNoFormulaId = undefined;
        }
        else {
            this.model.trackSerial = false;
        }
    }

    autoBatchNoChange(event: boolean) {
        if (!event) this.model.batchNoFormulaId = undefined;
    }

    trackSerialChange(event: boolean) {
        if (event) {
            this.model.useBatchNo = false;
            this.model.autoBatchNo = false;
            this.model.batchNoFormulaId = undefined;
        }
    }

}

