import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { JournalTransactionTypeAppserviceServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { distinctUntilChanged, debounceTime, finalize } from 'rxjs/operators';


@Component({
    selector: 'inventory-type-combo',
    template: `
        <ng-select [items]="itemLists"
                    [ngClass]="{'select-error': isValidate}"
                    [disabled]="isDisabled"
                    [placeholder]="placeholder"
                    [clearable]="clearable"    
                    [multiple]="isMultiSelect"
                    [loading]="loading"
                    (search)="changed($event)"
                    bindLabel="label"
                    bindValue="value"
                    (change)="select($event)"
                    [(ngModel)]="selectedInventoryType">               
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class InventoryTypeComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('inventoryTypeCombobox') inventoryTypeComboboxElement: ElementRef;
    modelChanged: Subject<string> = new Subject<string>();
    @Input() clearable: boolean = false;
    searchable: boolean = true;
    itemLists: Array<any>;
    @Input() placeholder: string = this.l('SelectInventoryType');   
    @Input() inventoryTypeData: InventoryTypeCustomDto[] = [];
    @Input() selectedInventoryType: any;
    @Input() isActive: boolean = true;
    @Input() isDisabled: boolean;
    @Input() isValidate: boolean = false;
    @Output() selectedInventoryTypeChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedInventoryTypeObjChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isMultiSelect: boolean = false;
    cacheName = "inventory-type-combo";
    loading: boolean;
    constructor(
        private _service: JournalTransactionTypeAppserviceServiceProxy,
        injector: Injector)
    {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLists(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
       
        this.selectedInventoryType = this.selectedInventoryType instanceof Array ? this.selectedInventoryType.map(String) : (this.selectedInventoryType != null || this.selectedInventoryType != undefined) && this.selectedInventoryType ? String(this.selectedInventoryType) : undefined;       
            this.getLists();       
    }

    select(params): void {
        this.selectedInventoryTypeChange.emit(this.selectedInventoryType);
        if (!this.isMultiSelect) this.selectedInventoryTypeObjChange.emit(params);
    }

    getLists(value?: string): void {
     
        this.loading = true;
        this._service.findInventoryType()
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                
                result.items.map(item => {
                    arrayList.push({
                        label: this.l(item.name.toString()),
                        value: item.id.toString(),                      
                    });
                });
              
                var list = this.mergeArrayNoneDuplicate(arrayList, this.inventoryTypeData, "value", "value");
                this.itemLists = list;
                
            });
    }

    public addInventoryType(inventoryTransactionType: InventoryTypeCustomDto[]) {
        if (inventoryTransactionType && inventoryTransactionType.length > 0) {
            var list = this.mergeArrayNoneDuplicate(this.itemLists, inventoryTransactionType, "value", "value");
            this.itemLists = list;
        }
    }
    
}

export class InventoryTypeCustomDto {
    label: string;
    value: number;

    constructor(data?: InventoryTypeCustomDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

}

