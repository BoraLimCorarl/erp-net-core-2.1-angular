import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { BOMServiceProxy, GetItemListInputFindFilterType, GetListItemForBOMInput, GetListItemForBOMInputFilterType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { NgSelectComponent } from '@ng-select/ng-select';
@Component({
    selector: 'item-item-type-menu-combo',
    template: `
        <ng-select [items]="itemLists"
            [(ngModel)]="selectedItem"
            [ngClass]="{'select-error': isValidate}"
            (change)="selectChange($event)"
            (keydown.enter)="filterSubmit();"
            (search)="changed($event)"  
            [multiple]="multiple"       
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
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemItemTypeMenuComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountTypeCombobox') accountTypeComboboxElement: ElementRef;
    @ViewChild("ngSelect") ngSelectComponent: NgSelectComponent;
    searchable: boolean = true;
    itemLists: Array<any> = [];
    filter: GetListItemForBOMInput;
    @Input() clearable: boolean = false;
    @Input() multiple: boolean = false;
    @Input() isActive: boolean = true;
    @Input() isDisabled: boolean = false;
    @Input() selectedItem: any;  
    @Input() placeholder: string = this.l("SelectItem");
    @Input() isValidate: boolean = false;
    @Input() isOnlyTypeItem : boolean =false;
    @Output() selectedItemChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() ngChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getSelectedItemChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() resultFetch: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Input() filterType: GetListItemForBOMInputFilterType;
    @Input() locations: Array<number>;
    loading: boolean;
    totalCount: number;
    loaded: boolean;
    modelChanged: Subject<string> = new Subject<string>();
    filterValue : string;
    constructor(
        private _itemService: BOMServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime),       
        ).subscribe(res => this.filterItem(res));
    }

    changed(text: string) {
        this.filterValue = text;
        if(this.filterType == 3) return;
        this.modelChanged.next(text);
         
    }




    ngOnInit(): void {
        this.filter = new GetListItemForBOMInput();
        this.filterItem();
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
       
        this.filter.maxResultCount = this.maxResultCount;
        if (refreshList == true) {
            this.itemLists = [];
        }
        this.filter.filter = value;
        this.filter.locations = this.locations;
        this.filter.filterType = this.filterType;
        this.loading = true;            
            this._itemService.findItemItmeTypeMenu(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
                this.totalCount = result.totalCount;
                if (value != undefined || value == "") this.itemLists = [];
                let arrayList = [];
                result.items.map(item => {             
                    arrayList.push({
                        label: item.itemCode + " - " + item.itemName,
                        value: item.id,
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
        this.selectedItemChange.emit(this.selectedItem);
        this.getSelectedItemChange.emit(option);
        this.ngChange.emit();
    }

}

