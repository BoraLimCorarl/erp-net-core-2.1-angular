import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CurrencyServiceProxy, GetCurrencyListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';

@Component({
    selector: 'currency-combo',
    template: `
        <ng-select [items]="arrayList"
                   [(ngModel)]="selectedCurrency"
                    required="{{required}}"
                    name="{{name}}"
                    [loading]="loading"
                    [clearable]="clearable"
                    bindLabel="label"
                    bindValue="value"
                    [ngClass]="{'select-error': isValidate}"
                    [placeholder]="l('SelectCurrency')"
                    (change)="updateSelected($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CurrencyComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('currencyCombobox') vendorComboboxElement: ElementRef;
    filter: GetCurrencyListInput;
    arrayList: Array<any>;
    @Input() required: boolean = false;
    @Input() selectedCurrency: any;
    @Input() name: string;
    @Input() isValidate: boolean = false;
    @Output() selectedCurrencyChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getCurrencyObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    @Input() clearable: boolean = false;
    constructor(
        private _currencyService: CurrencyServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        this.loading = true;
        this.filter = new GetCurrencyListInput();
        this._currencyService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.name + " (" + item.code + ")",
                    value: item.id.toString(),
                    obj: item
                });
            });
            this.arrayList = arrayList;
        });
    }
    
    updateSelected(option: any): void {
        this.selectedCurrencyChange.emit(this.selectedCurrency);
        this.getCurrencyObjChange.emit(option);
    }
    
}

