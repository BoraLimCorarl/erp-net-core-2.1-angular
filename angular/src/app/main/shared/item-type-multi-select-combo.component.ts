import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ItemTypeServiceProxy, GetItemTypeListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';
import { CacheService } from './cache.service';

@Component({
    selector: 'item-type-multi-select-combo',
    template: `
        <ng-select [items]="itemLists"
                    bindLabel="label"
                    bindValue="value"
                    [multiple]="true"
                    [loading]="loading"
                   (change)="selectChange($event)"
                   [ngClass]="{'select-error': isValidate}"
                   [closeOnSelect]="true"
                   [(ngModel)]="selectedItem">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemTypeMulitSelectComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('itemTypeMultiSelectCombobox') itemTypeComboboxElement: ElementRef;
    cacheName = "item-type-multi-select-combo";
    @Input() closeOnSelect: boolean = false;
    searchable: boolean = true;
    itemLists: Array<any>;
    filter: GetItemTypeListInput;
    @Input() selectedItem: any;
    @Input() isValidate : false;
    @Output() selectedItemChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    constructor(
        private _itemService: ItemTypeServiceProxy,
        private _cacheService: CacheService,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetItemTypeListInput();
        
        this.selectedItem = String(this.selectedItem);//verify convert when input from outside if number
    
        let cache = this._cacheService.getCache(this.cacheName);
        if (!cache) {
            this.filterItem();
        } else {
            if (cache.data && cache.data.length == 0) {
                this.filterItem();
            } else {
                this.itemLists = cache.data;
            }
        }
    }

    private filterItem(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this._itemService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.name,
                    value: item.id.toString(),
                    obj: item
                });
            });
            this.itemLists = arrayList;
            this._cacheService.setCache(this.cacheName, { data: arrayList });
        });
    }

    selectChange(option: any) {
        this.selectedItemChange.emit(this.selectedItem);
    }
    
}

