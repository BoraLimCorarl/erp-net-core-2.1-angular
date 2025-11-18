import { Component, Injector, Input, ViewChild, HostListener, OnInit, Output, EventEmitter } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { EntityDtoOfGuid, GetItemTypeListInput, PropertyServiceProxy, GetListPropertyFilter, BOMServiceProxy, GetListItemForBOMInput } from '@shared/service-proxies/service-proxies';
import { FilterOption } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { BsModalRef } from 'ngx-bootstrap';
import { POSCacheService } from '@app/main/shared/cache.service';
import { PrimengTableHelper } from '@shared/helpers/PrimengTableHelper';

@Component({
    selector: 'app-browse-item-bom',
    templateUrl: './browse-item-bom.component.html',
    styleUrls: ['../../point-of-sales/point-of-sale.component.css'],
})

export class BrowseItemForBomComponent extends GalleryComponentBase implements OnInit {
    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    itemLists: Array<any> = [];
    itemListsFromNone: Array<any> = [];
    @Input() onlyItemType: false;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('paginatorFilterItem') paginatorFilterItem: Paginator;
    @ViewChild('dataTableFilterItem') dataTableFilterItem: Table; 
    properties: Array<any> = [];
    display: boolean = false;
    filter: GetListItemForBOMInput;
    entity: EntityDtoOfGuid;
    isDisabled: boolean = true;
    innerHeightListItem: number = 0;
    innerHeightListNoneItem: number = 0;
    model: FilterOption;
    indexPage: number = 0;
    IsCheck: boolean = false;  
    propertyValueId: any;
    itemTypeInput: GetItemTypeListInput; 
    itemListHeight: number;
    innerHeightCardItem: number = 0;
    selectedItemNones: any[] = [];
    selectedItemFilterIssueReceipt: any[] = [];
  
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
    cacheName: string = "brows-cache-bom";
    constructor(injector: Injector,
        private bsModalRef: BsModalRef,     
        private _itemService: BOMServiceProxy,
        private _itemPropertyService: PropertyServiceProxy,
        private _cacheService: POSCacheService) {
        super(injector);
    }
    ngOnInit() {

        this.model = new FilterOption();
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetListItemForBOMInput();    
        this.primengTableHelper = new PrimengTableHelper();
        //Set view height
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList + 80) + 80;
        this.innerHeightListItem = window.innerHeight + 30 - (this.defaultMaxHeightList);      
        this.getItemProperties();       
        this.updateHeightContainer();
        this.loadCache();

    }

    resetTable() {
        this.updateHeightContainer();
    }
    
    updateHeightContainer() {
        setTimeout(() => {
            this.setMinHeightTable();
            let HTMLElement = document.querySelector('.filter-container') as HTMLElement;
            if (HTMLElement && HTMLElement.offsetHeight) {
                let fullHeight = window.innerHeight - (this.defaultMaxHeightList + 100);             
                    this.innerHeight = fullHeight - (HTMLElement.offsetHeight - 60);
                    this.innerHeightListItem = this.innerHeight;              
            }
        }, 100);
    }

    @HostListener('window:resize', ['$event'])
    onResize(event?) {
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList + 100) ;
        this.setMinHeightTable();      
        this.updateHeightContainer();
    }
    addItemFromNone(params: any) {

        if(!this.onlyItemType){
            if (params.isCheck) {
                if(this.itemListsFromNone.length ==0){
                    this.itemListsFromNone.push(params);
                    this.selectedItemNones.push(params.id);
                }
                else if(params.isCheck && this.itemListsFromNone.length > 0){
                    this.itemLists.find(s=>s.id ==  this.selectedItemNones[0]).isCheck = false;
                    this.itemListsFromNone = [];
                    this.selectedItemNones = [];                 
                    this.itemListsFromNone.push(params);
                    this.selectedItemNones.push(params.id);
                }
                if (this.itemListsFromNone.length != 0) {
                    this.isDisabled = false;
                } else {
                    this.isDisabled = true;
                }
                
            } 
           
        }
        else{
            if (params.isCheck) {
                this.itemListsFromNone.push(params);
                this.selectedItemNones.push(params.id);
            } else {
                var index = this.itemListsFromNone.findIndex(t => t.id == params.id);
                if (index != -1) {
                    this.itemListsFromNone.splice(index, 1);
                }
                var index2 = this.selectedItemNones.findIndex(t => t == params.id);
                if (index2 != -1) {
                    this.selectedItemNones.splice(index, 1);
                }
            }
            if (this.itemListsFromNone.length != 0) {
                this.isDisabled = false;
            } else {
                this.isDisabled = true;
            }
        }    
    }
    close(): void {
        this.display = false;
        this.bsModalRef.hide();
    }
    save(): void {   
        if(!this.onlyItemType && this.itemListsFromNone.length > 1) {
                  this.message.error(this.l("CannotSelectMultiMainItem"));
        }  
        else{
            this.onSelect.emit(this.itemListsFromNone);    
            this.display = false;
            this.close();
        }

       
    }

    getListsItem(event?: LazyLoadEvent): void {    
        this.primengTableHelper.showLoadingIndicator();
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorFilterItem, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);     
        this.filter.locations = undefined;
        this.refreshListItem(event);       
    }
    private refreshListItem(event?: LazyLoadEvent) {
        this.setMinHeightTable();
        
        if(this.onlyItemType){
            this._itemService.findItemTypeItem(this.filter)
            .subscribe((result) => {
                this.itemLists = [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
                result.items.map(x => {
                    let item = {
                        isCheck: this.selectedItemFilterIssueReceipt.length && this.selectedItemFilterIssueReceipt.indexOf(x.id) >= 0,
                        id: x.id,                     
                        itemCode: x.itemCode,
                        itemName: x.itemName,                                         
                        imageId: x.imageId,
                        imageUrl: this.blankItemImageUrl,
                        barcode :x.barcode
                      
                    };
                    if (item.imageId) this.loadImage(item);
                    this.itemLists.push(item);
                });

                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();           
                this.primengTableHelper.isLoading = false;
            });
        }else{
            this._itemService.findItemForBOM(this.filter)
            .subscribe((result) => {
                this.itemLists = [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
                result.items.map(x => {
                    let item = {
                        isCheck: this.selectedItemFilterIssueReceipt.length && this.selectedItemFilterIssueReceipt.indexOf(x.id) >= 0,
                        id: x.id,                     
                        itemCode: x.itemCode,
                        itemName: x.itemName,                                         
                        imageId: x.imageId,
                        imageUrl: this.blankItemImageUrl,
                        barcode :x.barcode
                      
                    };
                    if (item.imageId) this.loadImage(item);
                    this.itemLists.push(item);
                });

                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();           
                this.primengTableHelper.isLoading = false;
            });
        }
        
    }

    filterSubmit(fromClick: boolean): void {      
        this.model.isClickSubmit = fromClick;       
        if (this.properties && this.properties.length > 0) {
            this.model.properties = [];
            this.properties.map(x => {
                if (x.propertyValueIds && x.propertyValueIds instanceof Array && x.propertyValueIds.length > 0) {
                    let properties = GetListPropertyFilter.fromJS({
                        propertyId: x.items.id,
                        propertyValueIds: x.propertyValueIds
                    });
                    this.model.properties = this.model.properties.concat(properties);
                }
            });
        }
        this.submitChange.emit(this.model);
        this.primengTableHelper.isLoading = true;
        this.filter.filter = this.model.filter;
        this.filter.propertyDics = this.model.properties;        
        this.getListsItem();              

    }
    loadImage(model: any) {
        //download image
        if (model.imageId) {
            this.download(model.imageId, "blob", ds => {
                model.imageUrl = URL.createObjectURL(ds);
            });
        }
    }
    // Start for Item 
    private getItemProperties() {
        this.itemTypeInput = new GetItemTypeListInput();
        this.properties = [];
        this._itemPropertyService.find(this.itemTypeInput).subscribe((result) => {
            result.items.map(x => {
                this.properties.push({ isCheck: true, items: x });
            });

        });
    }    
    // filter date
    setCache() {
        this._cacheService.setCache(this.cacheName, this.card);
        this.resetTable();
    }
    loadCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.card = cache == undefined || cache == true;    
        this.filter.locations = undefined;      
         this.refreshListItem();
        
    }
}




