import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CustomerCreditServiceProxy, ListCustomerCreditInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { NumberFilterPipe } from './../pipe/number-filter.pipe';
import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'customer-credit-combo',
    template: `
        <ng-select [items]="arrayList"
                    bindLabel="label"
                    bindValue="value"
                    [ngClass]="{'select-error': isValidate}"
                    [disabled]="isDisabled"
                    placeholder="{{placeholder}}"
                    [ngStyle]="{'display':'block'}"
                    [loading]="loading"
                    (search)="changed($event)"
                    (change)="customerCreditSelected($event)"
                    [(ngModel)]="selectedCustomerCredit">


            <ng-template ng-option-tmp
                let-item="item"
                let-index="index"
                >
                <div
                [title]="item?.multiBalance">
                {{item?.obj?.journalNo}}
                <small>({{item?.obj?.customer?.customerName}})</small>
   
                <span style="float:right; text-align:right;">
                    {{item?.obj?.openBalance | numberFilter: true}}                    
                </span>
                </div>
            </ng-template>
            <ng-template ng-label-tmp
                let-item="item"
                let-index="index">
               {{item?.obj?.journalNo}}
                <small>({{item?.obj?.customer?.customerName}})</small>
                <span style="float:right">{{item?.obj?.openBalance | numberFilter: true}}</span>
            </ng-template>

                //<ng-template ng-option-tmp let-item="item">
                //        {{item?.obj?.journalNo}}
                //        <small>({{item?.obj?.customer?.customerName}})</small> 
                //        <span style="float:right">{{item?.obj?.openBalance | numberFilter: true}}</span>
                //</ng-template>
                //<ng-template ng-label-tmp let-item="item">
                //        {{item?.obj?.journalNo}}
                //        <small>({{item?.obj?.customer?.customerName}})</small>
                //        <span style="float:right">{{item?.obj?.openBalance | numberFilter: true}}</span>
                //</ng-template>


      </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CustomerCreditComboComponent extends AppComponentBase implements OnInit {
    modelChanged: Subject<string> = new Subject<string>();
    arrayList: Array<any>;
    filter: ListCustomerCreditInput;
    @Input() isMultiSelect: boolean = false;
    @Input() isDisabled: boolean = false;
    @Input() customerCreditObject: customerCreditCombo;
    @Input() selectedCustomerCredit: string;
    @Input() placeholder: string = this.l('SelectCustomerCredit');
    @Input() isValidate: boolean = false;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getCustomerCredit: EventEmitter<any> = new EventEmitter<any>();
    @Input() ReceivePaymentId: Array<string>;
    loading: boolean;
    totalCount: number;
    constructor(
        private _customerCreditService: CustomerCreditServiceProxy, private _numberFilter: NumberFilterPipe,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getList(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new ListCustomerCreditInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.getList();
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length <= this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.getList();
        this.filter.receivePaymentId = this.ReceivePaymentId;
    }


    getList(value?: string): void {
        this.filter.filter = value;
        this.filter.receivePaymentId = this.ReceivePaymentId;
        this.loading = true;
        this._customerCreditService.find(this.filter)
            .pipe(finalize(() => this.loading=false))
            .subscribe(result => {
                this.totalCount = result.totalCount;
                this.filter.receivePaymentId = this.ReceivePaymentId;
                let arrayList = [];
                if (this.customerCreditObject != null && this.customerCreditObject.id) {// check if has apply chart of account in 
                    let count = result.items.filter(i => {
                        return i.id == this.customerCreditObject.id;
                    });
                    if (count.length == 0) {// count if not in existing out put from API than push record
                        arrayList.push({
                            label: this.customerCreditObject.journalNo, // name display in filter
                            value: this.customerCreditObject.id,
                            obj: this.customerCreditObject
                        });
                    }
                }
               
                result.items.map(item => {
                    var multiBalance = item.currency.id == item.multiCurrency.id ? "" : this._numberFilter.transform(item.multiCurrencyOpenBalance, false) + " " + item.multiCurrency.code;
                    arrayList.push({
                        label: item.journalNo,// + " "+ item.vendor.vendorName + " [" + this._numberFilter.transform(item.openBalance, true) + "]",
                        value: item.id,
                        obj: item,
                        multiBalance: multiBalance
                    });
                });
                this.arrayList = arrayList;
            });
    }

    customerCreditSelected(option: any): void {
        this.selectedChange.emit(this.selectedCustomerCredit);
        this.getCustomerCredit.emit(option);
    }

    add(customerCredit: customerCreditCombo) {
        if (this.arrayList.length == 0) return;
        if (customerCredit && customerCredit.id) {
            let resultArray = this.arrayList;//store temp
            this.arrayList = new Array<any>();//clear original

            let count = resultArray.filter(i => {
                return i.value == customerCredit.id;
            });
            if (count.length == 0) {// count if not in existing out put from API than push record
                resultArray.push({
                    label: customerCredit.journalNo, // name display in filter
                    value: customerCredit.id, //value of id
                    obj: customerCredit.obj
                });
            }
            setTimeout(() => {// need to use set timeout otherwise it not refresh value of ng-select 
                this.arrayList = resultArray;
            }, 5);
            this.selectedCustomerCredit = customerCredit.id;
        }
    }
}


export class customerCreditCombo {
    journalNo: string;
    openBalance: string;
    id: string;
    obj: any;
    multiCurrencyOpenBalance: string;
    customer: string;
    init(data?: any) {
        if (data) {
            this.customer = data["customer"];
            this.multiCurrencyOpenBalance = data["multiCurrencyOpenBalance"];
            this.journalNo = data["journalNo"];
            this.id = data["id"];
            this.openBalance = data["openBalance"];
            this.obj = data["obj"];
        }
    }

    static fromJS(data: any): customerCreditCombo {
        let result = new customerCreditCombo();
        result.init(data);
        return result;
    }

}
