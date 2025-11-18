import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, SimpleChanges, SimpleChange, OnChanges
} from '@angular/core';
import { CustomerServiceProxy, GetCustomerListInput, CustomerSummaryOutput, CustomerSummaryDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'customer-combo',
    template: `
        <ng-select
                [items]="arrayList"
                [multiple]="isMultiSelect"
                bindLabel="label"
                bindValue="value"
                [disabled]="disabled"
                [placeholder]="l('SelectCustomer')"
                [(ngModel)]="selectedCustomer"
                [loading]="loading"
                [ngClass]="{'select-error': isValidate}"
                (search)="changed($event)"
                [virtualScroll]="true"
                (scrollToEnd)="onScrollToEnd()"
                (change)="updateSelected($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CustomerComboComponent extends AppComponentBase implements OnInit, OnChanges {
    @Input() locations: Array<number> = [];
    @ViewChild('customerCombobox') customerComboboxElement: ElementRef;
    modelChanged: Subject<string> = new Subject<string>();
    arrayList: Array<any> = [];
    filter: GetCustomerListInput;
    @Input() isMultiSelect: boolean = false;
    @Input() isActive: boolean = true;
    @Input() selectedCustomer : any; 
    @Input() disabled: boolean = false;
    @Input() customerObj: CustomerSummaryDetailOutput;
    @Input() isValidate: boolean = false;
    @Input() isWalkIn: boolean = false;
    loading: boolean;
    @Output() selectedCustomerChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getCustomerObjChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    @Input() customerTypes: number[] = [];
    
    constructor(
        private _customerService: CustomerServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
           // distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterCustomer(res));
    }
    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new GetCustomerListInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filterCustomer();
    }

    ngOnChanges(changes: SimpleChanges) {
        this.filter = new GetCustomerListInput();
        const property: SimpleChange = changes.customerTypes;
        if (property && (property.currentValue != property.previousValue)) {
            this.customerTypes = property.currentValue;
            this.arrayList = [];
            this.filterCustomer();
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
        this.filterCustomer();
    }


    filterCustomer(value?: string): void {
        if (value != undefined || value == "") this.filter.skipCount = 0;
        this.filter.filter = value;
        this.filter.locations = this.locations;
        this.filter.isActive = this.isActive;
        this.filter.customerTypes = this.customerTypes;
        this.filter.isWalkIn = this.isWalkIn;
        this.loading = true;
        this._customerService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            this.totalCount = result.totalCount;
            if (value != undefined || value == "") this.arrayList = [];
            let arrayList = [];

            if (this.customerObj && this.customerObj.customerCode) {// check if has apply chart of account in 
                let count = result.items.filter(i => {
                    return i.customerCode == this.customerObj.customerCode;
                });
                if (count.length == 0) {// count if not in existing out put from API than push record
                    arrayList.push({
                        label: this.customerObj.customerCode + " - " + this.customerObj.customerName, // name display in filter
                        value: this.customerObj.id,
                        obj: this.customerObj
                    });
                }
            }

            result.items.map(item => {
                arrayList.push({
                    label: item.customerCode + " - " + item.customerName,
                    value: item.id,
                    obj: item
                });
            });

            var list = this.mergeArrayNoneDuplicate(this.arrayList, arrayList, "value", "value");
            this.arrayList = list;
            
        });
    }

    public addItem(params: CustomerSummaryDetailOutput) {
        if (!this.arrayList) return;
        if (params && params.id) {
            let resultArray = [];

            let count = this.arrayList.filter(i => {
                return i.value == params.id;
            });
            if (count.length == 0) {// count if not in existing out put from API than push record
                resultArray.push({
                    label: params.customerCode + " - " + params.customerName, // name display in filter
                    value: params.id,
                    obj: params
                });
            }

            var list = this.mergeArrayNoneDuplicate(this.arrayList, resultArray, "value", "value");
            this.arrayList = list;
        }
    }

    updateSelected(option: any): void {
        this.selectedCustomerChange.emit(this.selectedCustomer);
        this.getCustomerObjChange.emit(option);
    }
    
}

