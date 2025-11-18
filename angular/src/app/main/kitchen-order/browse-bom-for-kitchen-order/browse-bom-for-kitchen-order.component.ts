import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, GetItemListInput, EntityDtoOfGuid, ItemGetListOutput, VendorCreditServiceProxy, ReportOutput, CollumnOutput, GetItemTypeListInput, PropertyServiceProxy, PropertyOutput, TwoFactorLoginSettingsEditDto, ItemTypeDetailOutput, GetListPropertyFilter, ItemIssueVendorCreditServiceProxy, GetListItemReceiptInput, ItemReceiptServiceProxy, GetItemListInputFind, ItemIssueServiceProxy, ItemReceiptCustomerCreditServiceProxy, CustomerCreditServiceProxy, FilterType2, FilterType, BatchNoItemOutput, BOMServiceProxy, GetListItemForBOMInput, GetListBomInput, CreateKitchenOrderInput, CreateOrUpdateKitchenOrderItemInput, CreateKitchenOrderItemAndBOMItemInput, BomItemInput, GetBomItemDetail, ItemSummaryOutput } from '@shared/service-proxies/service-proxies';
import { FilterOption, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { strict } from 'assert';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { POSCacheService } from '@app/main/shared/cache.service';

@Component({
    selector: 'app-browse-bom-for-kitchen-order',
    templateUrl: './browse-bom-for-kitchen-order.component.html',
    styleUrls: ['./browse-bom-for-kitchen-order.component.css'],
})

export class BrowseBomForKitchenOrderComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any> = new EventEmitter<any>();  
    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    itemLists: Array<any> = []; 
    display: boolean = false;
    filter: GetListItemForBOMInput;
    entity: EntityDtoOfGuid;
    isDisabled: boolean = true;
    innerHeightListItem: number = 0;
    innerHeightListNoneItem: number = 0;
    bomId : string;
    itemIds : any = [];
    modelFiter : GetListBomInput = new GetListBomInput();
    orderItem:CreateOrUpdateKitchenOrderItemInput; 
    bomName : string;
    indexPage: number = 0;
    isSubmitted : boolean = false;
    locationIds: any;
    loading = false;
    isView = false;
    subItems : Array<any> = new  Array<any>();
    tableWidth = {
        no: '40px',
        itemCode: '160px',
        itemName: '200px',
        itemType: '150px',
        costPrice: '160px',
        salePrice: '160px',
        status: '100px',
        action: '100px',
    };
    background_color = "#ffffff";
    card : boolean;
    cacheName: string = "brows-cache";
    constructor(injector: Injector,
        private bsModalRef: BsModalRef,     
        private _bomService: BOMServiceProxy) {
        super(injector);
    }
    ngOnInit() {
        this.display = true;     
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetListItemForBOMInput();  
        this.modelFiter.itemIds = this.itemIds;          
        if(this.bomId && this.orderItem){
            let items = Object.assign([], this.orderItem.kitchenOrderItemAndBOMItem.map(i=>{                 
                let objSubItem = CreateKitchenOrderItemAndBOMItemInput.fromJS({                 
                    id  : i.id,
                    qty  : i.qty,
                    totalQty: this.orderItem ? this.orderItem.qty * i.qty : i.qty,
                    itemId  : i.itemId,        
                    bomItemId : i.bomItemId,
                    kitchenOrderItemId : null,     
                    lotId : i.lotId,
                    taxId  :i.taxId,        
                    taxRate : 0,
                    bomItem : GetBomItemDetail.fromJS({
                    bomId : this.bomId,
                    qty  : this.orderItem ? this.orderItem.qty * i.qty : 1}),
                    item : ItemSummaryOutput.fromJS({
                        id : i.itemId,
                        itemName : i.item.itemName,                 
                        itemCode : i.item.itemCode,
                    })
                });
                this.subItems.push(objSubItem) ;
             }));
       
        }
     
    }
    close(): void {
        this.display = false;
         this.loading = false;
        this.bsModalRef.hide();
    }
    getSelectedItemChange(param :any){
        this.loading = true;
        if(!param){
            return;
        }
        let input = new BomItemInput();    
        input.bomId = param.obj.id;
        input.locations = this.locationIds;
        let obj = new Array<CreateKitchenOrderItemAndBOMItemInput>();
        this._bomService.getBomItemByBomId(input)
        .subscribe(x => {          
           x.map(i=>{
            let objSubItem = CreateKitchenOrderItemAndBOMItemInput.fromJS({
                 
                id  : null,
                qty  : i.qty,
                totalQty: this.orderItem ? this.orderItem.qty * i.qty : i.qty,
                itemId  : i.itemId,        
                bomItemId : i.id,
                kitchenOrderItemId : null,     
                lotId : i.lotId,
                taxId  :i.saleTaxId,        
                taxRate : 0,
                bomItem : GetBomItemDetail.fromJS({
                bomId : param.id,
                qty  : this.orderItem ? this.orderItem.qty * i.qty : 1}),
                item : ItemSummaryOutput.fromJS({
                    id : i.itemId,
                    itemName : i.itemName,                 
                    itemCode : i.itemCode,
                })
            });
                obj.push(objSubItem);
           });
           this.loading = false;    
        });  
        this.subItems = obj;    
    }


    save(): void {      
        this.loading = true;
        this.orderItem.bomId = this.bomId;
        this.orderItem.kitchenOrderItemAndBOMItem = this.subItems;
        this.onSelect.emit(this.orderItem);
        this.display = false;
        this.close();
    }
  
}




