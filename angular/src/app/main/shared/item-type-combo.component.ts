import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ItemTypeServiceProxy, GetItemTypeListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';
import { CacheService } from './cache.service';

@Component({
    selector: 'item-type-combo',
    template: `
        <ng-select [items]="itemLists"
                    bindLabel="label"
                    bindValue="value"
                    [loading]="loading"
                   (change)="selectChange($event)"
                   [(ngModel)]="selectedItem">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemTypeComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('itemTypeCombobox') itemTypeComboboxElement: ElementRef;
    cacheName = "item-type-combo";
    searchable: boolean = true;
    itemLists: Array<any>;
    filter: GetItemTypeListInput;
    @Input() selectedItem: any;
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
        this.selectedItemChange.emit(option);
    }
    
}

