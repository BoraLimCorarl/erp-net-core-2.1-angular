import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter,
    OnChanges
} from '@angular/core';
import { GetListJournalTransactionTypeInput, JournalTransactionTypeAppserviceServiceProxy, InventoryTransactionType2, InventoryTransactionType3 } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { distinctUntilChanged, debounceTime, finalize } from 'rxjs/operators';


@Component({
    selector: 'inventory-transaction-type-combo',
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
                    [(ngModel)]="selectedInventoryTransactionType">             
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class InventoryTransactionTypeComboComponent extends AppComponentBase implements OnInit, OnChanges {
   
    modelChanged: Subject<string> = new Subject<string>();
    @Input() clearable: boolean = false;
    searchable: boolean = true;
    itemLists: Array<any>;
    @Input() placeholder: string = this.l('SelectInventoryTransactionType');
    filter: GetListJournalTransactionTypeInput;
    @Input() type: InventoryTransactionType3[] = [];
    @Input() inventoryTransactionTypeData: InventorytransactionTypeCustomDto[] = [];
    @Input() selectedInventoryTransactionType: any;
    @Input() isActive: boolean = true;
    @Input() isDisabled: boolean;
    @Input() isValidate: boolean = false;
    @Input() InventoryTypes: any = [];
    @Output() selectedInventoryTransactionTypeChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedInventoryTransactionTypeObjChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isMultiSelect: boolean = false;
    cacheName = "inventory-transaction-type-combo";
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
    ngOnChanges(){       
    }
    ngOnInit(): void {
        this.filter = new GetListJournalTransactionTypeInput();     
        this.filter.maxResultCount = this.maxResultCount;
        this.selectedInventoryTransactionType = this.selectedInventoryTransactionType instanceof Array ? this.selectedInventoryTransactionType.map(String) : (this.selectedInventoryTransactionType != null || this.selectedInventoryTransactionType != undefined) && this.selectedInventoryTransactionType ? String(this.selectedInventoryTransactionType) : undefined;       
            this.getLists();       
    }

    select(params): void {
        this.selectedInventoryTransactionTypeChange.emit(this.selectedInventoryTransactionType);
        if (!this.isMultiSelect) this.selectedInventoryTransactionTypeObjChange.emit(params);
    }

    public filterCombo(params){
        this.InventoryTypes = params;
        this.selectedInventoryTransactionType = [];
        this.getLists();
    }
    getLists(value?: string): void {
        this.filter.filter = value;
        this.filter.isActive = this.isActive;
        this.filter.inventoryTransactionType = this.type;
        this.filter.inventoryTypes =  this.InventoryTypes;
        this.loading = true;
        this._service.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                
                result.items.map(item => {
                    arrayList.push({
                        label: item.isIssue ? this.l("ItemIssueSale") + " - " + item.name.toString() :  this.l("ItemReceiptPurchase") + " - " + item.name.toString(),
                        value: item.id.toString(),
                        issue: item.isIssue
                    });
                });
                if((this.selectedInventoryTransactionType == null || this.selectedInventoryTransactionType == undefined ) && !this.isMultiSelect){
                    this.selectedInventoryTransactionType = result.items.find(s=>s.isDefault).id;
                    this.selectedInventoryTransactionTypeChange.emit(this.selectedInventoryTransactionType);
                }
                var list = this.mergeArrayNoneDuplicate(arrayList, this.inventoryTransactionTypeData, "value", "value");
                this.itemLists = list;
                
            });
    }

    public addInventoryTransactionType(inventoryTransactionType: InventorytransactionTypeCustomDto[]) {
        if (inventoryTransactionType && inventoryTransactionType.length > 0) {
            var list = this.mergeArrayNoneDuplicate(this.itemLists, inventoryTransactionType, "value", "value");
            this.itemLists = list;
        }
    }
    
}

export class InventorytransactionTypeCustomDto {
    label: string;
    value: number;

    constructor(data?: InventorytransactionTypeCustomDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

}

