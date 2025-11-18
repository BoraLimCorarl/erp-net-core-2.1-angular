import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, OnChanges, SimpleChanges, SimpleChange
} from '@angular/core';
import { LotServiceProxy, FindLotInput, PropertyServiceProxy, GetPropertyListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'property-combo',
    template: `
<ng-select [items]="optionLists"
            bindLabel="label"
            [multiple]="isMultiple"
            bindValue="value"
            [(ngModel)]="selectedProperty"
            [ngClass]="{'select-error': isValidate}"
            [placeholder]="placeholder"
            [disabled]="isDisabled"
            (change)="selectChange($event)"
            [loading]="loading"
            (search)="changed($event)"   
            [virtualScroll]="true"
            (scrollToEnd)="onScrollToEnd()">
           <ng-template ng-option-tmp
                let-item="item"
                let-index="index">
                <div [title]="item?.label">{{item.label}}</div>
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PropertyComboComponent extends AppComponentBase implements OnInit, OnChanges {
    
    @Input() locations: Array<number>;
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectProperty');
    filter: GetPropertyListInput;
    @Input() selectedProperty: any;
    @Input() isValidate: boolean = false;
    @Input() isMultiple: boolean = false;
    @Input() isExcept: boolean = false;
    @Input() isDisabled: boolean = false;
    @Output() selectedPropertyChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() propertyChange: EventEmitter<any> = new EventEmitter<any>();

    modelChanged: Subject<string> = new Subject<string>();
    totalCount: number;
    loading: boolean;
    constructor(
        private _propertyService: PropertyServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLists(res));
    }

    ngOnChanges(changes: SimpleChanges) {
        this.filter = new FindLotInput();
        //console.log(changes);
        const location: SimpleChange = changes.locations;
        if (location && (location.currentValue != location.previousValue)) {
            this.locations = location.currentValue;
            this.optionLists = [];
            this.getLists();
        }

    }
    ngOnInit(): void {
        this.selectedProperty = this.selectedProperty instanceof Array ? this.selectedProperty.map(Number) : (this.selectedProperty != null || this.selectedProperty != undefined) && this.selectedProperty ? Number(this.selectedProperty) : undefined;
       
        this.getLists();
    }

    selectChange(option?: any): void {
        if(option == undefined) return;
        this.selectedPropertyChange.emit(this.selectedProperty);
        this.propertyChange.emit(option.obj);
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }
    onScrollToEnd() {     
        if (this.optionLists.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {     
        this.getLists();
    }

    private getLists(value?: string): void {
        this.loading = true;    
        this.filter.filter = value;    
        this._propertyService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                this.totalCount = result.items.length;
                result.items.map(item => {
                    arrayList.push({
                        label: item.name,
                        value: item.id,
                        obj: item
                    });
                });
                var list = this.mergeArrayNoneDuplicate(this.optionLists, arrayList, "value", "value");
                this.optionLists = list;
            });
    }

}
