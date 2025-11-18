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
import { CreateShotCutItemComponent } from '../create-shot-cut-item/create-shot-cut-item.component';
import { POSCacheService } from '@app/main/shared/cache.service';
import { PrimengTableHelper } from '@shared/helpers/PrimengTableHelper';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'app-browse-item',
    templateUrl: './browse-item.component.html',
    styleUrls: ['../../point-of-sales/point-of-sale.component.css'],
})

export class BrowseItemComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isHasAccountId: boolean = false;
    @Input() locationId: any ;
    @Input() includeService: boolean = false;
    @Input() isPurchasePrice: boolean | undefined;
    @Input() vendorId: string | undefined;
    @Input() currencyId: number | undefined;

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
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.create);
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
        private _cacheService: POSCacheService,
        private modalService: BsModalService) {
        super(injector);
    }
    ngOnInit() {

        this.model = new FilterOption();
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetItemListInputFind();    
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
        this.onSelect.emit(this.itemListsFromNone);    
        this.display = false;
        this.close();
    }

    getListsItem(event?: LazyLoadEvent): void {    
        this.primengTableHelper.showLoadingIndicator();
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorFilterItem, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
      
        this.refreshListItem(event);       
    }
    private refreshListItem(event?: LazyLoadEvent) {

        this.filter.isHasAccountId = this.isHasAccountId;
        this.filter.includeService = this.includeService;
        this.filter.locations = [this.locationId];
        this.filter.currencyId = this.currencyId;
        this.filter.vendorId = this.vendorId;
        this.filter.isPurchasePrice = this.isPurchasePrice;

        this.setMinHeightTable();
        this.filter.isActive = true;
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

    createItem() {
        let modalRef = this.modalService.show(
            CreateShotCutItemComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                initialState: {
                  
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((x: any) => {       
            if (x != null) {                                         
                    this.onSelect.emit([x]);                 
            }
            this.filterSubmit(false);
        });        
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
        this.filter.isHasAccountId = this.isHasAccountId;
        this.filter.locations = [this.locationId];  
        this.filter.includeService = this.includeService;     
         this.refreshListItem();
        
    }
}




