import {
    Component, ViewChild, Injector, Output,
    EventEmitter, ElementRef, OnInit, Input
} from '@angular/core';
import { BsModalService, ModalDirective } from 'ngx-bootstrap';

import {
    ItemTypeServiceProxy, ItemServiceProxy,
    CreateItemInput, GetItemTypeListInput,
    ItemTypeDetailOutput, PropertyServiceProxy, PropertyOutput,
    CreateOrItemPropertyInput, GroupItems, ItemLotDto, LotDetailOutput,
    CustomItemCodeInput
} from '@shared/service-proxies/service-proxies';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import {  NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { L } from '@angular/core/src/render3';
import { MessageConfirmComponent } from '../locations/message-confirm/message-confirm.component';
import { unchangedTextChangeRange } from '../../../../node_modules/typescript';


@Component({
    selector: 'createItemModal',
    templateUrl: './create-modal.component.html',
    styleUrls: ['./items.component.css'],
})
export class CreateItemModalComponent extends GalleryComponentBase implements OnInit{
    activeTap = 1;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    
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
    hasCreateNewChartAccount : boolean = true;
    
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

    selectedLotId: any;
    selectedLot: LotDetailOutput;
    autoItemCode =false;
    useautoBacthNo = false;
    modelProperties: Array<any>;
    locationId : any;
    locationIds :any;
    constructor(
        injector: Injector,
        private _itemTypeService: ItemTypeServiceProxy,
        private _itemService: ItemServiceProxy,
        private _itemProperty: PropertyServiceProxy,
        private modalService: BsModalService
    ) {
        super(injector);
    }

    public ngOnInit() {
        //@todo what u want to impletement here.
    }

    private checkAutoItemCode(){
        var input = CustomItemCodeInput.fromJS({
            itemTypeId : this.model.itemTypeId
        });
        this._itemService.customItemCode(input).subscribe((result) => {
            this.autoItemCode = result.customCode;
        });
    }
    private initVariable() {
        this.model = new CreateItemInput();
        this.model.member = 1;
        this.model.userGroups = [];     
        this.useautoBacthNo = this.appSession.tenant.useBatchNo; 
        this.purchaseTaxId = String(this.appSession.tenant.taxId);
        this.saleTaxId =  String(this.appSession.tenant.taxId);           
        if(!this.model.properties){
            this.model.properties = Array<CreateOrItemPropertyInput>();
        }
        this.model.defaultLots = [];
        this.modelProperties = [];      
        this.itemTypeInput = new GetItemTypeListInput();
        this.itemTypeSelected = new ItemTypeDetailOutput();
       
        this.getItemProperty();
        this.getItemType();   
          this.isSale = true;
          this.model.salePrice = 0;
          this.isPurchase = true;
          this.model.purchaseCost = 0;        
        
    }
    setDefaultAccount (){
        this.model.saleAccountId = this.appSession.tenant.revenueAccountId;
        this.model.inventoryAccountId = this.appSession.tenant.inventoryAccountId;        
        this.model.purchaseAccountId = this.itemTypeSelected.displayInventoryAccount ? this.appSession.tenant.cogsAccountId : this.appSession.tenant.expenseAccountId;
        this.model.itemTypeId = this.itemTypeSelected.id;
        this.checkAutoItemCode();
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

    private getItemType(): void {
        this._itemTypeService.find(this.itemTypeInput).subscribe((result) => {
            this.itemTypeDetailOutput = result.items;

            let find = result.items.find(s => s.name == "Item");
            this.itemTypeSelected = find ? find : result.items.length ? result.items[0] : undefined; // init default value for selected item
            this.model.itemTypeId = find.id;
            this.setDefaultAccount();
            this.checkAutoItemCode();
        });
    }

    private getItemProperty(): void {
        this.loading = true;
        this._itemProperty.find(this.itemTypeInput)
            .pipe(finalize(() => this.loading = false)).subscribe((result) => {
            this.properties = result.items;//get for display in ui for select 
            this.addDefaultValue(result.items);
        });
    }


    public addDefaultValue (params){
        this.modelProperties = [];                 
              this.model.properties = params.map(x => {
                    let isDefault =  x.value.filter(d=>d.isDefault).length;
                    let res = {
                        id: null,
                        propertyId: x.id,
                        propertyValueId : isDefault > 0 ? x.value.find(d=>d.isDefault).id : null,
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
    
    public show() {
        this.active = true;
        this.modal.show();
        this.initVariable();
       
    }

    // Functionality get single value
    private getSelectItem() {
        //@todo
    }
    // Functionality get multiple Obj
    public getSelectedItemChange(params: any, row: any) {
        row.cost = params.obj.purchaseCost ? params.obj.purchaseCost : 0;
        this.getTotal(row);
    }

    public getTotal(params: any) {
        return params.total = params.cost * params.quantity;
    }

    public onShown(): void {
        
    }


    checkValidation(count : any) {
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

          if (x.isRequired && x.obj.propertyValueId == null){
                this.message.error(this.l('IsRequired',x.name));
                this.saving = false;             
          }
        });
       if(this.saving){
        this.model.properties = this.modelProperties.map(x => {
            let res = {
                id: x.obj.id,
                propertyId: x.obj.propertyId,
                propertyValueId: x.obj.propertyValueId
            };
            return CreateOrItemPropertyInput.fromJS(res);
        });
        this._itemService.checkMaxItemCount()
        .pipe(finalize(() => this.saving = false))
        .subscribe((result) => {
            if (result.maxCount > 0 && result.maxCount <= result.maxCurrentCount) {
                this.checkValidation(result.maxCount);
            }
            else
            {
                this._itemService.create(this.model)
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
        });
      
       }
    }

    public checkProperty(params: any): void {
        if (params) {
            params.propertyValueId = params.value[0].id;
            params.propertyId = params.id;
        }
    }


    public close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }
    
    public onSubmit(form : NgForm,bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            if (this.itemTypeSelected.displayInventoryAccount){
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

    private reset(form: NgForm) {
        form.reset();
        if(!this.hasAccountingFeature){
           this.initVariable();
           this.isSubmitted =false; 
        }else{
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
            this.saleTaxId = undefined;
            this.purchaseTaxId = undefined;
        }
       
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

    
    fileChange(image: HTMLImageElement ,event: Event) {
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

