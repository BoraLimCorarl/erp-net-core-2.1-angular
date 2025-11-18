import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, SimpleChanges, SimpleChange
} from '@angular/core';
import { ItemServiceProxy, ItemGetListOutput, GetItemListInputFind, GetListPropertyFilter } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'item-multi-select-combo',
    template: `
        <ng-select [items]="itemLists"
                   [multiple]="true"
                   [closeOnSelect]="closeOnSelect"
                   (change)="updateSelected($event)"
                   [loading]="loading"
                   (search)="changed($event)"
                   placeholder="{{placeholder}}"
                   bindLabel="label"
                   bindValue="value"
                   [(ngModel)]="selectedItem"
                   [virtualScroll]="true"  
                   (scrollToEnd)="onScrollToEnd()">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemMultiSelectComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountTypeCombobox') accountTypeComboboxElement: ElementRef;
    loading: boolean;
    searchable: boolean = true;
    itemLists: Array<any> = [];
    filter: GetItemListInputFind;
    @Input() closeOnSelect: boolean = false;
    @Input() selectedItem: any;
    @Input() isActive: boolean = true;
    @Input() placeholder: string = this.l("SelectItem");
    @Input() isValidate: boolean = false;
    @Input() isHasAccountId: boolean = false; 
    @Input() isHasPurchaseAccountId: boolean = false;
    @Output() selectedItemChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() propertyList: GetListPropertyFilter[] = [];
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();
    constructor(
        private _itemService: ItemServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            //distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res =>
            this.filterItem(res)
        );
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetItemListInputFind();
        self.filter.maxResultCount = this.maxResultCount;
        //this.filterItem();
    } 

    ngOnChanges(changes: SimpleChanges) {
        this.filter = new GetItemListInputFind();
        //console.log(changes);
        const property: SimpleChange = changes.propertyList;
        if (property && (property.currentValue != property.previousValue)) {
            this.propertyList = property.currentValue;
            this.itemLists = [];
            this.filterItem();
        }
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.itemLists.length <= this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.itemLists.length;
        this.filterItem();
    }


    filterItem(value?: string): void {
        if (value) this.filter.skipCount = 0;
        this.filter.filter = value;

        this.filter.isActive = this.isActive;
        this.loading = true;
        this.filter.isHasPurchaseAccountId = this.isHasPurchaseAccountId;
        this.filter.isHasAccountId = this.isHasAccountId;
        this.filter.propertyDics = this.propertyList;
        this.filter.selectedItemIds = this.selectedItem;
        this._itemService.find(this.filter).pipe(finalize(() => this.loading=false)).subscribe(result => {
            let arrayList = [];
            if (value != undefined) this.itemLists = [];
            this.totalCount = result.totalCount;
            result.items.map(item => {
                arrayList.push({
                    label: item.itemCode + " - " + item.itemName,
                    value: item.id
                });
            });
            var list = this.mergeArrayNoneDuplicate(this.itemLists, arrayList, "value", "value");
            this.itemLists = list;

        });
    }

    updateSelected(option: any): void {
        this.selectedItemChange.emit(this.selectedItem);
    }

}

