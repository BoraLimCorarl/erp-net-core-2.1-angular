import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, GetItemListInput, EntityDtoOfGuid, ItemGetListOutput, VendorCreditServiceProxy, ReportOutput, CollumnOutput, GetItemTypeListInput, PropertyServiceProxy, PropertyOutput, TwoFactorLoginSettingsEditDto, ItemTypeDetailOutput, GetListPropertyFilter, ItemIssueVendorCreditServiceProxy, GetListItemReceiptInput, ItemReceiptServiceProxy, GetItemListInputFind, ItemIssueServiceProxy, ItemReceiptCustomerCreditServiceProxy } from '@shared/service-proxies/service-proxies';
import { FilterOption, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { strict } from 'assert';

@Component({
    selector: 'switch-view-item',
    templateUrl: './switch-view-item.component.html',
    styleUrls: ['./switch-view-item.component.css'],
    animations: [appModuleAnimation()]
})
    
export class SwitchViewItemComponent extends AppComponentBase implements OnInit {

    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() disableToDate: boolean = false;
    @Input() toDate: Date = new Date();
    @Input() fromDate: Date = new Date();
    @Input() disableFromDate: boolean = false;
    @Input() hideAsOfSelectDate: boolean = false;
    @Input() displayAsOfSelectDate: boolean = false;
    @Input() selectDefaultDateName: string;
    dateLists: Array<any>;
    itemLists: Array<any> = [];
    itemListsFromNone: Array<any> = [];
    itemListsReceiptIssues: Array<any> = [];
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;

   
   
    @Output() customerSelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() modalAdd: EventEmitter<any> = new EventEmitter<any>();
  
    properties: Array<any> = [];
    issueFilter: Array<any> = [];
    isItem: boolean = true;
    display: boolean = false;
    moreSetting: boolean = false;
    moreSettingIssue: boolean = false;
    filter: GetItemListInputFind;
    filterItemIssueReceiptCredit: GetListItemReceiptInput;
    entity: EntityDtoOfGuid;
    isDisabled: boolean = true;
    innerHeightListItem: number = 0;

    model: FilterOption;
    loading: boolean = false;
    indexPage: number = 0;
    IsCheck: boolean = false;
    sidebar: number;
    propertyValueId: any;
    itemTypeInput: GetItemTypeListInput;
    exceptId: string = "";
    selectedItems: any[] = [];
    selectedItemNones : any[] = [];
    AddFilter: string;
    AddFilterIssue: string;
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
    constructor(injector: Injector,
        private _itemService: ItemServiceProxy,
        private _itemPropertyService: PropertyServiceProxy) {
        super(injector);
    }
    AdvFlter(params: number) {
        if (params == 1) {
            this.AddFilter = "LessSettings"
        } else {
            this.AddFilter = "MoreSettings";
        }
        this.updateHeightContainer();
    }
    resetTable() {
        this.updateHeightContainer();
    }

    updateHeightContainer() {
        setTimeout(() => {
            this.setMinHeightTable();
            let HTMLElement = document.querySelector('.filter-container') as HTMLElement;
            if (HTMLElement && HTMLElement.offsetHeight) {
                let fullHeight = window.innerHeight - (this.defaultMaxHeightList + 30);
                  
                   let newHeight  = fullHeight - (HTMLElement.offsetHeight - 60);
                    this.innerHeightListItem = newHeight + 40;               

            }
        }, 100);
    }
    ngOnInit() {

        this.innerHeightListItem = (window.innerHeight - (this.defaultMaxHeightList + 80)) + 80;
        this.model = new FilterOption();
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetItemListInputFind();
        this.AddFilter = "LessSettings";
        this.AddFilterIssue = "LessSettingsIssue";
        //this.filter.itemTypes = ;
        this.getItemProperties();
       
     
    }

  
    @HostListener('window:resize', ['$event'])
    onResize(event?) {
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 180;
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

    public show() {
       
        this.innerHeightListItem = (window.innerHeight - (this.defaultMaxHeightList + 80)) + 60;
        this.selectedItemNones = []; 
        this.selectedItems = [];
        this.display = true;
        this.isDisabled = true;
        this.itemListsFromNone = [];
        this.getLists();
       
    }

    close(): void {
        this.display = false;
        this.itemListsFromNone = [];
        //this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 180;
    }
    save(): void {       
        this.modalAdd.emit(this.itemListsFromNone);    
        this.display = false;
       // this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 180;
    }

   
    getLists(event?: LazyLoadEvent): void {      
            this.primengTableHelper.showLoadingIndicator();
            this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
            this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.refreshList(event);     
    }


   

    private refreshList(event?: LazyLoadEvent) {
        this.setMinHeightTable();
        //this.updateHeightContainerMulti();
        this._itemService.find(this.filter)
            .subscribe((result) => {
                this.itemLists = [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
                result.items.map(x => {
                    let item = {
                        isCheck: this.selectedItemNones.length && this.selectedItemNones.indexOf(x.id) >= 0,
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

                    };
                    this.itemLists.push(item);
                });

                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();              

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
        this.getLists();

    }
    // Start for Item 
    private getItemProperties() {
        this.itemTypeInput = new GetItemTypeListInput();
        this.properties = [];
        this._itemPropertyService.find(this.itemTypeInput).subscribe((result) => {
            result.items.map(x => {
                this.properties.push({ isCheck: false, items: x });
            });

        });
    }

}



