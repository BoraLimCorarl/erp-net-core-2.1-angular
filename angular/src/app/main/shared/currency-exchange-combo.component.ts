import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { TransactionTypeAppSeviceServiceProxy, GetTransactionTypeListInput, GetCurrencyListInput, CurrencyServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'currency-exchange-combo',
    template: `
                <ng-select [items]="optionLists"
                           bindLabel="label"
                           [multiple]="isMultiple"
                           [maxSelectedItems]= "maxSelectedItems"
                           bindValue="value"
                           [(ngModel)]="selectedCurrencyExchange"
                           [ngClass]="{'select-error': isValidate}"
                           [disabled]="disabled"
                           (search)="changed($event)"
                           [loading]="loading"
                           [virtualScroll]="true"
                           (scrollToEnd)="onScrollToEnd()"
                           [placeholder]="placeholder"
                           (change)="select($event)"
                           (add)= "onAdd.emit($event)"
                           (remove)= "onRemove.emit($event)">
                </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CurrencyExchangeComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('currencyExchangeCombobox') locationComboboxElement: ElementRef;
    
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectCurrency');
    filter: GetCurrencyListInput;
    @Input() selectedCurrencyExchange: any;
    @Input() isValidate: boolean = false;
    @Input() disabled: boolean = false;
    @Input() isMultiple: boolean = false;
    @Input() maxSelectedItems : number;
    @Input() minTermLength : number;
    @Output() selectedCurrencyExchangeChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() onRemove: EventEmitter<any> = new EventEmitter<any>();
    @Output() onAdd: EventEmitter<any> = new EventEmitter<any>();
    @Output() getCurrencyExchangeChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    loading: boolean;
    constructor(
        private _currencyExchangeService: CurrencyServiceProxy,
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
        this.selectedCurrencyExchange = this.selectedCurrencyExchange instanceof Array ? this.selectedCurrencyExchange.map(Number) : (this.selectedCurrencyExchange != null || this.selectedCurrencyExchange != undefined) && this.selectedCurrencyExchange ? Number(this.selectedCurrencyExchange) : undefined;


        this.getLists();
    }

    select(params): void {
        this.selectedCurrencyExchangeChange.emit(this.selectedCurrencyExchange);
        this.getCurrencyExchangeChange.emit(params);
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
        this.loading = true;
        this._currencyExchangeService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.code,
                    value: item.id,
                    obj: item,
                });
            });
            this.optionLists = arrayList;
        });
    }
    
}

