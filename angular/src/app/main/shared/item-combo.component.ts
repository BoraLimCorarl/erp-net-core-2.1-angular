import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, OnChanges, SimpleChanges
} from '@angular/core';
import { ItemServiceProxy, GetItemListInputFind, FilterType, GetItemListInputFindFilterType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as moment from 'moment';
import { finalize, debounceTime } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { NgSelectComponent } from '@ng-select/ng-select';
@Component({
    selector: 'item-combo',
    template: `
        <ng-select [items]="itemLists"
            [(ngModel)]="selectedItem"
            [ngClass]="{'select-error': isValidate}"
            (change)="selectChange($event)"
            (keydown.enter)="filterSubmit();"
            (search)="changed($event)"         
            [disabled]="isDisabled"
            [placeholder]="placeholder"
            [loading]="loading"
            [clearable]="clearable"        
            bindLabel="label"
            bindValue="value"
            [virtualScroll]="true"
            #ngSelect
            (scrollToEnd)="onScrollToEnd()">
            <ng-template ng-option-tmp
                let-item="item"
                let-index="index">
                <span title="{{item.obj?.itemCode}} - {{item.obj?.itemName}}">
                    {{item.obj?.itemCode}} - {{item.obj?.itemName}}
                </span>
                <span *ngIf="item.obj?.itemType.name != 'Service'" style="font-size: 12px; color: #333333;float: right;">
                    <span *ngIf="isShowAvg" style="font-size: 12px; color: #333333">
                        {{item.obj?.lotName}} =
                        {{item.obj?.qtyOnHand | number}}
                    </span>                   
                </span>
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemComboComponent extends AppComponentBase implements OnInit, OnChanges {

    @ViewChild('accountTypeCombobox') accountTypeComboboxElement: ElementRef;
    @ViewChild("ngSelect") ngSelectComponent: NgSelectComponent;
    searchable: boolean = true;
    itemLists: Array<any> = [];
    filter: GetItemListInputFind;
    @Input() clearable: boolean = false;
    @Input() isHasBalance: boolean = false;
    @Input() isActive: boolean = true;
    @Input() isDisabled: boolean = false;
    @Input() isShowAvg: boolean = false;
    @Input() selectedItem: any;
    @Input() isFilterAverageCost: boolean = false;
    @Input() date: Date = new Date();
    @Input() placeholder: string = this.l("SelectItem");
    @Input() isValidate: boolean = false;
    @Input() isFilterItemType: boolean;
    @Input() includeService: boolean;
    @Input() isHasPurchaseAccountId: boolean = false;
    @Input() isHasAccountId: boolean = false;
    @Input() isHasSaleAccountId: boolean = false;
    @Input() locations: Array<number>;
    @Input() updateItemIssueIds: Array<string>;
    @Input() isTransfer: boolean = false;
    @Input() isProduction: boolean = false;
    @Input() filterType: GetItemListInputFindFilterType;
    @Output() selectedItemChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() ngChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getSelectedItemChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() resultFetch: EventEmitter<any[]> = new EventEmitter<any[]>();

    @Input() isPurchasePrice: boolean | undefined;
    @Input() vendorId: string | undefined;
    @Input() currencyId: number | undefined;

    loading: boolean;
    totalCount: number;
    loaded: boolean;
    modelChanged: Subject<string> = new Subject<string>();
    filterValue : string;
    constructor(
        private _itemService: ItemServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            //distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterItem(res));
    }

    changed(text: string) {
        this.filterValue = text;
        if(this.filterType == 3) return;
        this.modelChanged.next(text);
         
    }

    

    ngOnInit(): void {
        this.filter = new GetItemListInputFind();
        this.filterItem();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (this.isPurchasePrice) {

            if (changes['locations'] && !changes['locations'].firstChange) {
                this.itemLists = [];
                this.filterItem();
            }
            else if (changes['vendorId'] && !changes['vendorId'].firstChange) {
                this.itemLists = [];
                this.filterItem();
            }
            else if (changes['currencyId'] && !changes['currencyId'].firstChange) {
                this.itemLists = [];
                this.filterItem();
            }
        }
    }


    onScrollToEnd() {
        //console.log('fetch');
        if (this.itemLists.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.itemLists.length;
        this.filterItem();
    }
    filterSubmit() {
        this.filterItem(this.filterValue);     
    }

    filterItem(value?: string, date?: Date, locations?: Array<number>, refreshList?: boolean): void {
        if (value != undefined || value == "") this.filter.skipCount = 0;
        this.filter.isActive = this.isActive;
        this.filter.maxResultCount = this.maxResultCount;
        if (refreshList == true) {
            this.itemLists = [];
        }
        this.filter.filter = value;
        this.loading = true;
        this.filter.includeService = this.includeService;
        this.filter.isFilterService = this.isFilterItemType;
        this.filter.isHasPurchaseAccountId = this.isHasPurchaseAccountId;
        this.filter.isHasSaleAccountId = this.isHasSaleAccountId;
        this.filter.isHasAccountId = this.isHasAccountId;
        this.filter.isHasBalance = this.isHasBalance;
        this.filter.locations = locations != null && locations.length > 0 ? locations : this.locations;
        this.filter.date = date != null ? moment(date) : moment(this.date);
        this.filter.isFilterAverageCost = this.isFilterAverageCost;
        this.filter.updateItemIssueIds = this.updateItemIssueIds;
        this.filter.isTransfer = this.isTransfer;
        this.filter.isProduction = this.isProduction;
        this.filter.selectedItemIds = this.selectedItem ? [this.selectedItem] : [];
        this.filter.filterType = this.filterType;
        this.filter.isPurchasePrice = this.isPurchasePrice;
        this.filter.vendorId = this.vendorId;
        this.filter.currencyId = this.currencyId;

        this._itemService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            this.totalCount = result.totalCount;
            if (value != undefined || value == "") this.itemLists = [];
            let arrayList = [];
            result.items.map(item => {
                let concat = this.isShowAvg ? "-" + item.lotId : "";
                let id = item.id + concat;
                arrayList.push({
                    label: item.itemCode + " - " + item.itemName,
                    value: id,
                    obj: item
                });
            });
            var list = this.mergeArrayNoneDuplicate(this.itemLists, arrayList, "value", "value");
            this.itemLists = list;

            if (this.filterType == 3 && this.loaded && (this.filter.filter != "" && this.filter.filter != undefined && this.filter.filter != null)) {
                this.resultFetch.emit(this.itemLists); 
                this.filter.filter = null; 
                this.ngSelectComponent.handleClearClick();                                          
            }
            this.loaded = true;
        });
    }


    selectChange(option: any) {
        //console.log(option);
       
        this.selectedItemChange.emit(this.selectedItem);
        this.getSelectedItemChange.emit(option);
        this.ngChange.emit();
    }

}

