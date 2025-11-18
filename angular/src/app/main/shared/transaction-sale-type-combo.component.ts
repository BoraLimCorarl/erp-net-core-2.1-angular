import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { TransactionTypeAppSeviceServiceProxy, GetTransactionTypeListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'transaction-sale-type-combo',
    template: `
                <ng-select [items]="optionLists"
                           bindLabel="label"
                           [multiple]="isMultiple"
                           bindValue="value"
                           [(ngModel)]="selectedTransactionSaleType"
                           [ngClass]="{'select-error': isValidate}"
                           [disabled]="disabled"
                            (search)="changed($event)"
 [loading]="loading"
                            [virtualScroll]="true"
                            (scrollToEnd)="onScrollToEnd()"
                           [placeholder]="placeholder"
                           (change)="selectedTransactionSaleTypeChange.emit(selectedTransactionSaleType)">
                </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class TransactionSaleTypeComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('transactionSaleTypeCombobox') locationComboboxElement: ElementRef;
    
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectTransactionType');
    filter: GetTransactionTypeListInput;
    @Input() selectedTransactionSaleType: any;
    @Input() isValidate: boolean = false;
    @Input() disabled: boolean = false;
    @Input() isMultiple: boolean = false;
    @Input() includePOS: boolean = true;
    @Output() selectedTransactionSaleTypeChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    loading: boolean;
    constructor(
        private _transactionSaleService: TransactionTypeAppSeviceServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLists(res));
    }

    ngOnInit(): void {
        this.filter = new GetTransactionTypeListInput();
        this.filter.maxResultCount = this.maxResultCount;
       // this.selectedTransactionSaleType = this.selectedTransactionSaleType ? String(this.selectedTransactionSaleType) : undefined;
        this.selectedTransactionSaleType = this.selectedTransactionSaleType instanceof Array ? this.selectedTransactionSaleType.map(Number) : (this.selectedTransactionSaleType != null || this.selectedTransactionSaleType != undefined) && this.selectedTransactionSaleType ? Number(this.selectedTransactionSaleType) : undefined;


        this.getLists();
    }

    select(): void {
        this.selectedTransactionSaleTypeChange.emit(this.selectedTransactionSaleType);
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.optionLists.length <= this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.optionLists.length;
        this.getLists();
    }

    private getLists(value?: string): void {
        this.filter.filter = value;
        this.filter.inclusePOS = this.includePOS;
        this.loading = true;
        this._transactionSaleService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            this.totalCount = result.totalCount;
            result.items.map(item => {
                arrayList.push({
                    label: item.transactionTypeName,
                    value: item.id
                });
            });
            this.optionLists = arrayList;
        });
    }
    
}

