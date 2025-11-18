import {
    Component, ViewChild, Injector, Output,
    EventEmitter, ElementRef, OnInit, HostListener
} from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import {
    CreateItemPriceInput, ItemPriceServiceProxy, CreateItemPriceItemInput, ItemSummaryDetailOutput, ItemGetListOutput, CurrencyDetailOutput, ItemPriceDetail, CurrencyDto, ItemDetailOutput, GetItemListInputFind, ItemServiceProxy
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {  NgForm } from '@angular/forms';
import { CustomValidators } from 'ng2-validation';
import { finalize } from 'rxjs/operators';
import { Table } from 'primeng/components/table/table';
import { Paginator } from 'primeng/components/paginator/paginator';
import { pipe } from 'rxjs';
import { AnyTxtRecord } from 'dns';
import { t } from '@angular/core/src/render3';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { SwitchViewReceiptComponent } from '../customer-credits/switch-view -receipt-customer-credit/switch-view-receipt.component';
import { SwitchViewItemComponent } from './switch-view -item/switch-view-item.component';

@Component({
    selector: 'createItemPriceModal',
    templateUrl: './create-price-modal.component.html',
    styleUrls: ['./item-price.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateItemPriceModalComponent extends AppComponentBase implements OnInit{
    activeTap = 1;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;

    @ViewChild('switchViewItemComponent') switchViewItemComponent: SwitchViewItemComponent;
    
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: CreateItemPriceInput;
    locationIds : string ;
    loading: boolean;
    currencyIds : Array<number> = [];
    itemObj: any;
    itemId : string;
    filter: GetItemListInputFind;
    locations : any;
    sidebar: number;
    ListItemPrice : CreateItemPriceItemInput[];
    priceItems : ItemPriceDetail[] = [];
    constructor(
        injector: Injector,
        private _itemPriceService: ItemPriceServiceProxy,
        private _itemService : ItemServiceProxy,
     
    ) {
        super(injector);
    }


    switchViewReceipt() {
        this.switchViewItemComponent.show();       
    }

    public ngOnInit() {
        //@todo what u want to impletement here.
        this.active = true;
        this.initVariable();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 180;
        this.setMinHeightTable();
    }

    transactionsaleSelectedTypeChange(id) {
        this.model.saleTypeId = id;
    }
    private initVariable() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 180;
        this.model = new CreateItemPriceInput();
        this.model.locationId = this.appSession.tenant.locationId;
        this.locationIds = String(this.model.locationId);
      
        this.locations = [this.locationIds];
       
        this.currencyIds= [this.appSession.tenant.currency.id];
        this.priceItems = [];
        let obj =  ItemPriceDetail.fromJS({
              currencyId : this.appSession.tenant.currency.id,
              price : 0,
              currencyCode :this.appSession.tenant.currency.code,
         }); 
         this.priceItems.push(obj);
         this.model.itemPriceItems = [];  
         this.filter = new  GetItemListInputFind(); 
         
    }

    public deleteSubItem(index: number) {
        this.model.itemPriceItems.splice(index, 1);
    }

    curencyChange(params) {
      let newPrices = [];


     this.model.itemPriceItems.map(t => {
        t.prices = t.prices == undefined ? [] : t.prices;
        this.priceItems =[];
        let priceItem = ItemPriceDetail.fromJS({
            currencyId : params.value,
            currencyCode :params.label,
            price: 0
          
        });
        t.prices.push(priceItem);
        newPrices =  t.prices;  
        newPrices.map(t=>{
           let obj = ItemPriceDetail.fromJS({
              currencyId : t.currencyId,
              currencyCode : t.currencyCode,
              price : 0,
           });
           this.priceItems.push(obj);
         });
     });
    
   
      if(this.model.itemPriceItems.length == 0){   
            let obj = ItemPriceDetail.fromJS({
                currencyCode : params.label,
                currencyId  : params.value,
                price : 0,
            });
            this.priceItems.push(obj);      
        } 
    
   
    }

    onRemmveCurrency(params){
        
        this.model.itemPriceItems = this.model.itemPriceItems.map(t => {
            let index = t.prices.findIndex(t=> t.currencyId == params.value.value);
            t.prices.splice(index, 1);
           // this.priceItems = t.prices;
            return t;
            
         });
         if(this.model.itemPriceItems.length == 0){
           let index =  this.priceItems.findIndex(t=>t.currencyId == params.value.value);
            this.priceItems.splice(index,1);
         }else{
            this.model.itemPriceItems.map(t=>{this.priceItems = t.prices});
         }
        
    }
    addItem(params: ItemGetListOutput) {
        if (!params) return;
        let priceItems = Object.assign([], this.priceItems.map(t=>{
            t.price = 0;
            return t;
         }));

        let obj = CreateItemPriceItemInput.fromJS({
            id: null,
            itemId: params.id,
            prices: priceItems,
            itemName : params.itemCode + "-" + params.itemName,
            item: ItemSummaryDetailOutput.fromJS({  
                id: params.id,
                itemName: params.itemName,
                itemCode: params.itemCode,
            }),
           
        });
       let existing = this.checkIfExist(this.model.itemPriceItems, "itemId", params.id);
        if (!existing.bool) {
           this.model.itemPriceItems.push(obj);
        }
        this.itemId = null;
        this.itemObj = null;
    }

   addAllItem(){
        this.filter.maxResultCount = 1000;
        this._itemService.find(this.filter)
            .subscribe((result) => {
                result.items.map(x => {
                    let item = ItemGetListOutput.fromJS({
                        id: x.id,                    
                        itemCode: x.itemCode,
                        itemName: x.itemName,
                     });
                    this.addItem(item);
                });

            });
   }

   addItemSwitch(params : ItemGetListOutput[]) {
        if (!params || params.length == 0) {
            return;
        }
        for (var i of params) {
            let obj = ItemGetListOutput.fromJS({
                id: i.id,                    
                itemCode: i.itemCode,
                itemName: i.itemName,
            });
            this.addItem(obj);
        } 
   }

    deleteItem(item: CreateItemPriceItemInput) {
        let index = this.model.itemPriceItems.indexOf(item);
        this.model.itemPriceItems.splice(index, 1);
        if(this.filter.filter) this.filterSubmit(this.filter.filter);
    }
    deleteAllItem() {
        this.model.itemPriceItems = [];
        this.tempItems = [];
        this.filter.filter = undefined;
        //this.priceItems = [];
       
    }
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }
  

    // Functionality get single value
    private getSelectItem() {
        //@todo
    }
   

    public getTotal(params: any) {
        return params.total = params.cost * params.quantity;
    }

    public onShown(): void {
        
    }


    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.locationId = Number(this.locationIds);
                 
        this._itemPriceService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => { 
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                  
                }
            });
    }

    public checkProperty(params: any): void {
        if (params) {
            params.propertyValueId = params.value[0].id;
            params.propertyId = params.id;
        }
    }


    public close(form: NgForm): void {
       
        this.model.saleTypeId = null;
        this.currencyIds = null;
        this.model.locationId = null;
        this.priceItems = [];
        this.reset(form);
        this.backToPrevious();
      
        
    }

    customerSelectedTypeChange(id) {
        this.model.customerTypeId = id;
    }

    tempItems : CreateItemPriceItemInput[];
    filterSubmit(keyword: string): void {

        if(keyword != undefined && keyword != ""){
            this.tempItems = this.model.itemPriceItems.filter(s => s.itemName.toLowerCase().indexOf(keyword.toLowerCase()) >= 0);
        }
        else{
            this.tempItems = this.model.itemPriceItems;
        }
    }

    public onSubmit(form : NgForm,bool: boolean) {
        this.isSubmitted = true;
        if (form.valid && this.model.itemPriceItems.length > 0 && this.currencyIds.length > 0) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateItemPriceInput();
        this.model.itemPriceItems = Array<CreateItemPriceItemInput>();     
        this.isSubmitted = false;
        
      
    }

   
    
}
