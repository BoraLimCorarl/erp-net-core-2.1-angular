import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { LocationServiceProxy, GetLocationListInput, PropertyServiceProxy, GetPropertyListInput, GetPropertyValueListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';


@Component({
    selector: 'property-value-combo',
    template: `
       <ng-select [items]="itemLists"
                [ngClass]="{'select-error': isValidate}"
                [disabled]="isDisabled"
                [placeholder]="placeholder"
                [multiple]="isMultiSelect"
                bindLabel="label"
                bindValue="value"
                [loading]="loading"
                (search)="changed($event)"   
                [virtualScroll]="true"
                (scrollToEnd)="onScrollToEnd()"
                (change)="select($event)"
                [(ngModel)]="selected">
    </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PropertyValueComboComponent extends AppComponentBase implements OnInit {
    
    searchable: boolean = true;
    itemLists: Array<any> = [];
    @Input() placeholder: string = this.l('Select');
    filter: GetPropertyValueListInput;
    @Input() selected: any;
    @Input() isDisabled: boolean;
    @Input() propertyId: any;
    @Input() isValidate: boolean = false;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedClear: EventEmitter<any> = new EventEmitter<any>();
    @Input() isMultiSelect: boolean = false;
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    loading: boolean;
    previousSelectedModel: any;//use for store previous select model
    constructor(
        private _propertyService: PropertyServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLists(res));
    }


    ngOnInit(): void {
        this.filter = new GetPropertyValueListInput();
        this.getLists();
    }

    select(params): void {
        this.previousSelectedModel = this.selected ? this.selected : this.previousSelectedModel;
        this.selectedChange.emit(this.selected);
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
        this.getLists();
    }

    //function clear text
    clear(text) {
        console.log(this.previousSelectedModel);
        this.selectedClear.emit(this.previousSelectedModel);
    }

    getLists(value?: string): void {
        if (value) this.filter.skipCount = 0;
        this.loading = true;
        this.filter.propertyId = this.propertyId;
        this.filter.isActive = true;
        this._propertyService.findValues(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.totalCount = result.totalCount;
                if (value) this.itemLists = [];
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.code != null ? item.code + " - "+ item.value : item.value,
                        value: item.id.toString()
                    });
                });
                var list = this.mergeArrayNoneDuplicate(this.itemLists, arrayList, "value", "value");
                this.itemLists = list;
            });
    }
    
}

