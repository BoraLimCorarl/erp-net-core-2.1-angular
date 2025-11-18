import {
    Component, ViewChild, Injector, Output,
    EventEmitter, ElementRef, OnInit, HostListener
} from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import {
     ItemPriceServiceProxy, CreateItemPriceItemInput, ItemSummaryDetailOutput, ItemGetListOutput, UpdateItemPirceInput, GetDetailItemPriceOutput, GetDetailItemPriceItemOutput, GetItemPriceDetail, GetItemListInputFind, ItemServiceProxy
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
import { ActivatedRoute } from '@angular/router';
import { SwitchViewItemComponent } from './switch-view -item/switch-view-item.component';
import { ThrowStmt } from '@angular/compiler';

@Component({
    selector: 'editItemPriceModal',
    templateUrl: './edit-price-modal.component.html',
    styleUrls: ['./item-price.component.css'],
    animations: [appModuleAnimation()]
})
export class EditItemPriceModalComponent extends AppComponentBase implements OnInit{
    activeTap = 1;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: GetDetailItemPriceOutput;
    modelEdit: UpdateItemPirceInput;
    locationIds : string ;
    loading: boolean;
    currencyIds : Array<number> = [];
    itemObj: any;
    itemId : string;
    id : string;
    locations : any;
    sidebar: number;
    ListItemPrice : UpdateItemPirceInput[];
    priceIndex : Array<number> = [];
    priceItems : GetItemPriceDetail[] = [];
    @ViewChild('switchViewItemComponent') switchViewItemComponent: SwitchViewItemComponent;
    filter: GetItemListInputFind;
    constructor(
        injector: Injector,
        private _itemPriceService: ItemPriceServiceProxy,
        private _itemService : ItemServiceProxy,
        private _route: ActivatedRoute, 
     
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.id  =  this._route.snapshot.params['id'];
        this.initVariable();
        this.getDetail();
        this.active = true;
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
        this.model = new GetDetailItemPriceOutput();
        this.modelEdit =  new UpdateItemPirceInput();
        this.model.itemPriceItems = [];
        this.currencyIds =[];
        this.modelEdit.itemPriceItems = [];
        this.filter = new GetItemListInputFind();
        this.priceItems = [];
     
    }

    locationChange(params){

        this.locationIds = params.id;
    }
    getDetail (){
        this.loading = true;
        this.currencyIds = null;
        this._itemPriceService.getDetail(this.id)
        .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
            this.model = x;       
            this.model.saleTypeId = x.saleTypeId;
            this.model.locationId = x.locationId;  
            this.locationIds = String(x.locationId);            
            for(let i of x.itemPriceItems){
                     i.getPriceDetail.map(a=>{   
                        this.currencyIds = [...this.currencyIds, a.currencyId]; 
                     });
                     break;
            }
            this.model.itemPriceItems = x.itemPriceItems.map(g => {            
                let obj = GetDetailItemPriceItemOutput.fromJS({
                    itemId : g.itemId,
                    itemName: g.itemName,
                    itemCode : g.itemCode,
                    getPriceDetail : g.getPriceDetail.map(t=> {  
                     this.priceItems = g.getPriceDetail;                  
                     let pdobj = GetItemPriceDetail .fromJS({
                         currencyCode : t.currencyCode,
                         currencyId : t.currencyId,
                         price : t.price,
                         id: t.id,
                     });   
                       return pdobj;   
                    
                    }),
                });   
               
                return obj;
            });       
        });
       
       
    }


    curencyChange(params) {
      let newPrices = [];


     this.model.itemPriceItems.map(t => {
        t.getPriceDetail = t.getPriceDetail == undefined ? [] : t.getPriceDetail;
        this.priceItems =[];
        let priceItem = GetItemPriceDetail.fromJS({
            currencyId : params.value,
            currencyCode :params.label,
            price: 0
          
        });
        t.getPriceDetail.push(priceItem);
        newPrices =  t.getPriceDetail;  
        newPrices.map(t=>{
           let obj = GetItemPriceDetail.fromJS({
              currencyId : t.currencyId,
              currencyCode : t.currencyCode,
              price : 0,
           });
           this.priceItems.push(obj);
         });
     });
    
   
      if(this.model.itemPriceItems.length == 0){   
            let obj = GetItemPriceDetail.fromJS({
                currencyCode : params.label,
                currencyId  : params.value,
                price : 0,
            });
            this.priceItems.push(obj);      
        } 
    
   
    }

    onRemmveCurrency(params){
        
        this.model.itemPriceItems = this.model.itemPriceItems.map(t => {
            let index = t.getPriceDetail.findIndex(t=> t.currencyId == params.value.value);
            t.getPriceDetail.splice(index, 1);
            return t;
            
         });

         if(this.model.itemPriceItems.length == 0){
            let index =  this.priceItems.findIndex(t=>t.currencyId == params.value.value);
             this.priceItems.splice(index,1);
          }else{
            this.model.itemPriceItems.map(t=>{this.priceItems = t.getPriceDetail});
          }

        
    }
    addItem(params: ItemGetListOutput) {
        if (!params) return;
        let priceItems = Object.assign([], this.priceItems.map(t=>{
            t.price = 0;
            t.id = null;
            return t;
         }));

        let obj = GetDetailItemPriceItemOutput.fromJS({
            id: null,
            itemId: params.id,
            getPriceDetail: priceItems,
            itemName : params.itemName,
            itemCode : params.itemCode,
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


   deleteItem(item: GetDetailItemPriceItemOutput) {
    let index = this.model.itemPriceItems.indexOf(item);
    this.model.itemPriceItems.splice(index, 1);
    if(this.filter.filter) this.filterSubmit(this.filter.filter);
    }

    switchViewReceipt() {
        this.switchViewItemComponent.show();       
    }

    deleteAllItem() {
        this.model.itemPriceItems = [];
        this.tempItems = [];
        this.filter.filter = undefined;
       
    }
    tempItems : GetDetailItemPriceItemOutput[];
    filterSubmit(keyword: string): void {

        if(keyword != undefined && keyword != ""){
            this.tempItems = this.model.itemPriceItems.filter(s => s.itemName.toLowerCase().indexOf(keyword.toLowerCase()) >= 0 || s.itemCode.toLowerCase().indexOf(keyword.toLowerCase()) >= 0);
        }
        else{
            this.tempItems = this.model.itemPriceItems;
        }
    }
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }
   

    public onShown(): void {
        
    }

    customerSelectedTypeChange(id) {
        this.model.customerTypeId = id;
    }


    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.id = this.id;
        this.modelEdit.locationId = this.model.locationId;
        this.modelEdit.saleTypeId = this.model.saleTypeId;
        this.modelEdit.customerTypeId = this.model.customerTypeId;
        this.model.itemPriceItems.map(t=>{
         let obj = CreateItemPriceItemInput.fromJS({
            prices : t.getPriceDetail,
            itemId: t.itemId,
            itemName : t.itemName,
         });
         this.modelEdit.itemPriceItems.push(obj);
        });        
        this._itemPriceService.update(this.modelEdit)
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
        this.active = false;
        this.model.saleTypeId = null;
        this.currencyIds = null;
        this.model.locationId = null;
        this.priceItems = [];
        this.reset(form);
        this.backToPrevious();
    }
    
    public onSubmit(form : NgForm,bool: boolean) {
        this.isSubmitted = true;
        if (form.valid && this.model.itemPriceItems.length > 0 && this.currencyIds.length > 0) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new GetDetailItemPriceOutput();
        this.modelEdit.itemPriceItems = Array<CreateItemPriceItemInput>();     
        this.isSubmitted = false;
        
      
    }

   
    
}
