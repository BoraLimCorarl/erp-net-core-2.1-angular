import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { GetListJournalTransactionTypeInput, JournalTransactionTypeAppserviceServiceProxy, InventoryTransactionType2, GetListTypeForJournalTransactionInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { distinctUntilChanged, debounceTime, finalize } from 'rxjs/operators';


@Component({
    selector: 'transaction-type-combo',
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
                    [(ngModel)]="selectedTransactionType">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class TransactionTypeComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('transactionTypeCombobox') transactionTypeComboboxElement: ElementRef;
    modelChanged: Subject<string> = new Subject<string>();
    @Input() clearable: boolean = false;
    searchable: boolean = true;
    itemLists: Array<any>;
    @Input() placeholder: string = this.l('SelectType');
    filter: GetListTypeForJournalTransactionInput;
    @Input() transactionTypeData: TransactionTypeCustomDto[] = [];
    @Input() selectedTransactionType: any;
    @Input() isActive: boolean = true;
    @Input() isDisabled: boolean;
    @Input() isValidate: boolean = false;
    @Output() selectedTransactionTypeChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedTransactionTypeObjChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isMultiSelect: boolean = false;
    cacheName = "transaction-type-combo";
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
        this.filter = new GetListTypeForJournalTransactionInput();     
        this.filter.maxResultCount = this.maxResultCount;
        this.selectedTransactionType = this.selectedTransactionType instanceof Array ? this.selectedTransactionType.map(String) : (this.selectedTransactionType != null || this.selectedTransactionType != undefined) && this.selectedTransactionType ? String(this.selectedTransactionType) : undefined;       
            this.getLists();       
    }

    select(params): void {
        this.selectedTransactionTypeChange.emit(this.selectedTransactionType);
        if (!this.isMultiSelect) this.selectedTransactionTypeObjChange.emit(params);
    }

    getLists(value?: string): void {
        this.filter.filter = value;      
        this.loading = true;
        this._service.findType(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                
                result.items.map(item => {
                    arrayList.push({
                        label: item.name,
                        value: item.id.toString()
                    });
                });
                var list = this.mergeArrayNoneDuplicate(arrayList, this.transactionTypeData, "value", "value");
                this.itemLists = list;
                
            });
    }

    public addTransactionType(transactionType: TransactionTypeCustomDto[]) {
        if (transactionType && transactionType.length > 0) {
            var list = this.mergeArrayNoneDuplicate(this.itemLists, transactionType, "value", "value");
            this.itemLists = list;
        }
    }
    
}

export class TransactionTypeCustomDto {
    label: string;
    value: number;

    constructor(data?: TransactionTypeCustomDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

}

