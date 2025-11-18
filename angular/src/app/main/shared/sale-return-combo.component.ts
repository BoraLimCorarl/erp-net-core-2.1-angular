import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, SimpleChanges, SimpleChange, OnChanges
} from '@angular/core';
import { ListCustomerCreditInput, CustomerCreditServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'sale-return-combo',
    template: `
        <ng-select
                [items]="arrayList"
                [multiple]="isMultiSelect"
                bindLabel="label"
                bindValue="value"
                [disabled]="disabled"
                [placeholder]="l('SelectStoreCredit')"
                [(ngModel)]="selectedSaleReturn"
                [loading]="loading"
                [ngClass]="{'select-error': isValidate}"
                (search)="changed($event)"
                [virtualScroll]="true"
                (scrollToEnd)="onScrollToEnd()"
                (change)="updateSelected($event)">
              
                <ng-template ng-option-tmp
                let-item="item"
                let-index="index">
                <div [title]="item.label">
                    {{item.label}}
                    <small style="padding: 2px 5px 2px 5px; font-size: 14px; font-weight: bold ;background-color : #5867dd; color: #fff">{{item?.obj?.multiOpenBalance | numberFilter : false}} {{ multiCurrencyCode}} </small>
                </div>
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class SaleReturnComboComponent extends AppComponentBase implements OnInit, OnChanges {
    @Input() locations: Array<number> = [];
    @Input() customers: Array<string> = [];
    @ViewChild('saleReturnCombobox') saleReturnComboboxElement: ElementRef;
    modelChanged: Subject<string> = new Subject<string>();
    arrayList: Array<any> = [];
    filter: ListCustomerCreditInput;
    @Input() isMultiSelect: boolean = false;
    @Input() isActive: boolean = true;
    @Input() selectedSaleReturn : any; 
    @Input() disabled: boolean = false;
    @Input() isValidate: boolean = false;
    @Input() isWalkIn: boolean = false;
    loading: boolean;
    @Output() selectedSaleReturnChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getSaleReturnObjChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    @Input() customerTypes: number[] = [];
    multiCurrencyCode : string;
    constructor(
        private _customerService: CustomerCreditServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
           // distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterSaleReturn(res));
    }
    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.multiCurrencyCode =  this.appSession.tenant.posCurrencyId != null ? this.appSession.tenant.posCurrency.code: null;
        this.filter = new ListCustomerCreditInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filterSaleReturn();
    }

    ngOnChanges(changes: SimpleChanges) {
        this.filter = new ListCustomerCreditInput();
        const property: SimpleChange = changes.customerTypes;
        if (property && (property.currentValue != property.previousValue)) {
            this.customerTypes = property.currentValue;
            this.arrayList = [];
            this.filterSaleReturn();
        }
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.filterSaleReturn();
    }


    filterSaleReturn(value?: string): void {
        if (value != undefined || value == "") this.filter.skipCount = 0;
        this.filter.filter = value;
        this.filter.locations = this.locations;
        this.filter.customers = this.customers;
        this.loading = true;
        this._customerService.findSaleReturn(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            this.totalCount = result.totalCount;
            if (value != undefined || value == "") this.arrayList = [];
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.journalNo,
                    value: item.id,
                    obj: item
                });
            });

            var list = this.mergeArrayNoneDuplicate(this.arrayList, arrayList, "value", "value");
            this.arrayList = list;
            
        });
    }
    updateSelected(option: any): void {
        this.selectedSaleReturnChange.emit(this.selectedSaleReturn);
        this.getSaleReturnObjChange.emit(option);
    }
    
}

