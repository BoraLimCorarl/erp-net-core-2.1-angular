import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { GetMultiCurrencyListInput, MultiCurrencyServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'multi-currency-combo',
    template: `
        <ng-select [items]="optionLists"
                   [ngClass]="{'select-error': isValidate}"
                   [placeholder]="placeholder"
                   (change)="select($event)"
                   [loading]="loading"
                   (search)="changed($event)"
                   [multiple]="isMultiSelect"
                   bindLabel="label"
                   [clearable]="false"
                   bindValue="value"
                   [(ngModel)]="selectedMultiCurrency">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class MultiCurrencyComboComponent extends AppComponentBase implements OnInit {
    modelChanged: Subject<string> = new Subject<string>();
    @ViewChild('multiCurrencyCombobox') locationComboboxElement: ElementRef;
    cacheName = "multi-currency-combo";
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectMultiCurrency');
    filter: GetMultiCurrencyListInput;
    @Input() selectedMultiCurrency: any;
    @Input() isValidate: boolean = false;
    @Output() selectedMultiCurrencyChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getMultiCurrencyChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isMultiSelect: boolean = false;
    loading: boolean;
    constructor(
        private _multiCurrencyService: MultiCurrencyServiceProxy,       
        injector: Injector
    ) {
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
        this.filter = new GetMultiCurrencyListInput();
        this.filter.maxResultCount = this.maxResultCount;
        //this.selectedMultiCurrency = this.selectedMultiCurrency && this.selectedMultiCurrency != "" && this.selectedMultiCurrency != null ? String(this.selectedMultiCurrency) : undefined;       
        this.getLists();        
    }

    select(params): void {
        this.selectedMultiCurrencyChange.emit(this.selectedMultiCurrency);
        this.getMultiCurrencyChange.emit(params);
    }

    getLists(value?: string): void {

        this.loading = true;
        this.filter.filter = value;
        this._multiCurrencyService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.name + " (" + item.code + ")",
                        value: this.isMultiSelect ? item.currencyId : item.currencyId.toString(),
                        //value: item.currencyId,
                        obj: item
                    });
                });
                this.optionLists = arrayList;               
            });
    }
}
