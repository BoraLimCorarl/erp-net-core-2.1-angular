import { Component, OnInit, Output, EventEmitter, Injector, ChangeDetectorRef, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { PropertyDetailOutput, CreateOrUpdatePropertyFormulaInput, CreateOrUpdateItemCodeFormulaPropertyOutput, PropertyFormulaServiceProxy, CreateOrUpdateItemCodeFormulaItemTypeInput, TenantDetailOutput, CreateOrUpdateItemFormulaCustomInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { NgForm } from '@angular/forms';
import { release } from 'os';
@Component({
    selector: 'app-create-item-code-formula',
    templateUrl: './create-update-item-code-formula.component.html',
    styleUrls: ['./create-update-item-code-formula.component.css']
})
export class CreateOrUpdateItemCodeFormulaComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: CreateOrUpdatePropertyFormulaInput;
    propertyId: number;
    loading: boolean;
    property: PropertyDetailOutput;
    itemObj: any;
    itemTypeSelect: any = [];
    itemTypeSelected: CreateOrUpdateItemCodeFormulaItemTypeInput[] = [];
    itemList: CreateOrUpdateItemCodeFormulaPropertyOutput[] = [];
    @Input() id?: number;
    @Input() isUpdate: boolean;   
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private cdref: ChangeDetectorRef,
        private _itemPorpertyService: PropertyFormulaServiceProxy,

    ) {
        super(injector);
    }
    ngOnInit() {
        this.initVariable();       
    }


    numberOnly(event): boolean {
        const charCode = (event.which) ? event.which : event.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
          return false;
        }
        return true;
    
      }
    getSelectedPropertyChange(param) {
        this.itemObj = param;
    }
    private initVariable() {
        this.active = true;
        this.model = new CreateOrUpdatePropertyFormulaInput();
        this.model.itemFormulaCustoms = new CreateOrUpdateItemFormulaCustomInput();
        this.model.itemFormulaCustoms.prefix =  "ITM-";
        this.model.itemFormulaCustoms.itemCode =  "0001";
        this.model.useCustomGenerate = true;     
        this.property = new PropertyDetailOutput();
       this.getDetail(); 
        
    }
    close(form?: NgForm) {
        this.active = false;
        this.bsModalRef.hide();
        this.reset(form);
    }
    private reset(form: NgForm) {
        form.reset();
        if (!this.hasAccountingFeature) {
            this.initVariable();
            this.isSubmitted = false;
        }
        else {
            this.model = new CreateOrUpdatePropertyFormulaInput();
            this.isSubmitted = false;
        }
    }
    private save(form, bool: boolean): void {

        if(this.model.useManual){
            this.model.useCustomGenerate = false;
            this.model.useItemProperty = false;
            this.model.items = [];
            this.model.itemFormulaCustoms = undefined;
        }
        if((!form.valid  && this.model.useCustomGenerate ) || (this.itemList.length <= 0  && this.model.useItemProperty) || this.itemTypeSelect.length <=0 ){
            return;
        }
        this.saving = true;
        this.model.id = this.id;     
        this.model.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemCodeFormulaPropertyOutput.fromJS({
                id: x.id,
                propertyId: x.propertyId,
                propertyName: x.propertyName,
                sortOrder: x.sortOrder,
                separator: x.separator,
            });
            return obj;
        });
        this.model.itemCodeFormulaItemTypes = this.itemTypeSelected.map(i => {
            let obj = CreateOrUpdateItemCodeFormulaItemTypeInput.fromJS({
                id: i.id,
                itemTypeId: i.itemTypeId,
                itemTypeName: i.itemTypeName,
            });
            return obj;
        });    
        if (this.id == null && !this.isUpdate) {
            this._itemPorpertyService.create(this.model)
                .pipe(finalize(() => this.saving = false))
                .subscribe((result) => {
                    this.notify.info(this.l('SavedSuccessfully'));
                    this.modalSave.emit(result);
                    if (bool) {
                        this.reset(form);
                        this.itemList = [];
                    } else {
                        this.close(form);
                    }
                });

        } else {
            this._itemPorpertyService.update(this.model)
                .pipe(finalize(() => this.saving = false))
                .subscribe((result) => {
                    this.notify.info(this.l('SavedSuccessfully'));
                    this.modalSave.emit(result);
                    this.close(form);
                });
        }

    }
    public onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;     
            this.save(form, bool);      
    }
    deleteAllItem() {
        this.itemList = [];
    }

    deleteItem(index: number) {
        this.itemList.splice(index, 1);
    }
    addItem(params) {
        if (!params) return;
        var duplicate = this.itemList.find(t => t.propertyId == params.id);
        if (!duplicate) {
            let obj = CreateOrUpdateItemCodeFormulaPropertyOutput.fromJS({
                id: null,
                propertyId: params.id,
                propertyName: params.name,
                sortOrder : this.itemList.length > 0 ? Math.max.apply(Math, this.itemList.map(d=>{return d.sortOrder})) + 1 : 1,               
                separator : null,
            });       
            this.itemList.push(obj);
            this.propertyId = null;
        }
    }
    getDetail() {
        if (this.id != null) {
            this._itemPorpertyService.getDetail(this.id).subscribe((result) => {
                this.model.id = result.id;
                this.model.useCustomGenerate = result.useCustomGenerate;
                this.model.useItemProperty = result.useItemProperty; 
                this.model.useManual = result.useManual;
                if(result.itemFormulaCustoms && this.model.useCustomGenerate){
                    this.model.itemFormulaCustoms.id = result.itemFormulaCustoms.id;
                    this.model.itemFormulaCustoms.prefix = result.itemFormulaCustoms.prefix;
                    this.model.itemFormulaCustoms.itemCode  = result.itemFormulaCustoms.itemCode;     
                    this.model.itemFormulaCustoms.itemCodeFormulaId =result.itemFormulaCustoms.itemCodeFormulaId;      
                }                  
                this.itemList = result.itemCodeFormulaProperties.map(d => {
                    return d;
                });               
                this.itemTypeSelect = result.itemCodeFormulaItemTypes.map(i => {
                    return i.itemTypeId.toLocaleString();
                });
                this.itemTypeSelected = result.itemCodeFormulaItemTypes.map(i => {
                    let obj = CreateOrUpdateItemCodeFormulaItemTypeInput.fromJS({
                        id: i.id,
                        itemTypeId: i.itemTypeId,
                        itemTypeName: i.itemTypeName,
                    });
                    return obj;
                });
                this.loading = false;
            });
        }
    }

    getDefaultSelectedItemType(params: any) {
        this.itemTypeSelected = params.map(i => {
            let obj = CreateOrUpdateItemCodeFormulaItemTypeInput.fromJS({
                id: null,
                itemTypeId: i,
                itemTypeName: "",
            });
            return obj;
        });
        this.itemTypeSelect = params;
    }
}
