import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, GetItemListInput, EntityDtoOfGuid, ItemGetListOutput, VendorCreditServiceProxy, ReportOutput, CollumnOutput, GetItemTypeListInput, PropertyServiceProxy, PropertyOutput, TwoFactorLoginSettingsEditDto, ItemTypeDetailOutput, GetListPropertyFilter, ItemIssueVendorCreditServiceProxy, GetListItemReceiptInput, ItemReceiptServiceProxy, GetItemListInputFind, ItemIssueServiceProxy, ItemReceiptCustomerCreditServiceProxy, CustomerCreditServiceProxy, FilterType2, FilterType, BatchNoItemOutput } from '@shared/service-proxies/service-proxies';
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
    selector: 'app-browse-item-for-issue',
    templateUrl: './browse-item-for-issue.component.html',
    styleUrls: ['../../point-of-sales/point-of-sale.component.css'],
})

export class BrowseItemForIssueComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any> = new EventEmitter<any>();  
    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isHasAccountId: boolean = false;
    @Input() locationId: any ;
    @Input() date: Date ;
    @Input() includeService: boolean = false ;
    @Input() isFilterAverageCost :boolean = true;
    itemLists: Array<any> = [];
    itemListsFromNone: Array<any> = [];
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('paginatorFilterItem') paginatorFilterItem: Paginator;
    @ViewChild('dataTableFilterItem') dataTableFilterItem: Table; 
    properties: Array<any> = [];
    listcounts: number;
    display: boolean = false;
    filter: GetItemListInputFind;
    entity: EntityDtoOfGuid;
    isDisabled: boolean = true;
    innerHeightListItem: number = 0;
    innerHeightListNoneItem: number = 0;
    model: FilterOption;
    indexPage: number = 0;
    IsCheck: boolean = false;  
    propertyValueId: any;
    itemTypeInput: GetItemTypeListInput; 
    exceptId: string = "";
    itemListHeight: number;
    innerHeightCardItem: number = 0;
    selectedItemNones: any[] = [];
    selectedItemFilterIssueReceipt: any[] = [];
    exceptIds: any[];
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
        private _itemService: ItemServiceProxy,
        private _itemPropertyService: PropertyServiceProxy,
        private _cacheService: POSCacheService) {
        super(injector);
    }
    ngOnInit() {

        this.model = new FilterOption();
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetItemListInputFind();    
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
    close(): void {
        this.display = false;
        this.bsModalRef.hide();
    }
    save(): void {      
        var objs = {locationId : this.locationId , items : this.itemListsFromNone}
        this.onSelect.emit(objs);

        this.onSelect.emit(this.itemListsFromNone);    
        this.display = false;
        this.close();
    }

    getListsItem(event?: LazyLoadEvent): void {    
            
            this.primengTableHelper.showLoadingIndicator();
            this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorFilterItem, event);
            this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
            this.filter.isHasAccountId = this.isHasAccountId; 
            this.filter.includeService = this.includeService;        
            this.refreshListItem(event);       
    }
    private refreshListItem(event?: LazyLoadEvent) {
        this.setMinHeightTable();
        this.filter.locations = [this.locationId];
        this.filter.date = moment(this.date);
        this.filter.isFilterAverageCost = this.isFilterAverageCost;
        this.filter.updateItemIssueIds = this.exceptIds;
        this.filter.includeService = this.includeService;
        this._itemService.find(this.filter)
            .subscribe((result) => {
                this.itemLists = [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
                result.items.map(x => {
                    let item = {
                        isCheck: this.selectedItemFilterIssueReceipt.length && this.selectedItemFilterIssueReceipt.indexOf(x.id) >= 0,
                        id: x.id,
                        averageCost: x.averageCost,
                        description: x.description,
                        inventoryAccount: x.inventoryAccount,
                        inventoryAccountId: x.inventoryAccountId,
                        isActive: x.isActive,
                        itemCode: x.itemCode,
                        itemName: x.itemName,
                        itemType: x.itemType,
                        lotId: x.lotId,
                        lotName: x.lotName,
                        property: x.property,
                        purchaseAccount: x.purchaseAccount,
                        purchaseAccountId: x.purchaseAccountId,
                        purchaseCost: x.purchaseCost,
                        purchaseTax: x.purchaseTax,
                        purchaseTaxId: x.purchaseTaxId,
                        qtyOnHand: x.qtyOnHand,
                        reorderPoint: x.reorderPoint,
                        saleAccount: x.saleAccount,
                        saleAccountId: x.saleAccountId,
                        salePrice: x.salePrice,
                        saleTax: x.saleTax,
                        saleTaxId: x.saleTaxId,
                        trackSerial: x.trackSerial,
                        LotName: x.lotName,
                        LotId: x.lotId,
                        QtyOnHand: x.qtyOnHand,
                        imageId: x.imageId,
                        imageUrl: this.blankItemImageUrl,
                        useBatchNo: x.useBatchNo,
                        barcode : x.barcode,
                        autoBatchNo: x.autoBatchNo,
                        trackExpiration: x.trackExpiration,
                        showSubItems : x.showSubItems
                    };
                    if (item.imageId) this.loadImage(item);
                    this.itemLists.push(item);
                });

                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();           
                this.primengTableHelper.isLoading = false;
            });
    }
    loadImage(model: any) {
        //download image
        if (model.imageId) {
            this.download(model.imageId, "blob", ds => {
                model.imageUrl = URL.createObjectURL(ds);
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
        this.filter.includeService = this.includeService;      
        this.getListsItem();              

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
         this.refreshListItem();
        
    }
    locationChange(event){
        this.refreshListItem();
    }
}




