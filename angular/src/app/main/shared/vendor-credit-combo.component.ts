import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { VendorCreditServiceProxy, ListVendorCreditInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { NumberFilterPipe } from './../pipe/number-filter.pipe';
import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'vendor-credit-combo',
    template: `
        <ng-select [items]="arrayList"
                   bindLabel="label"
                   bindValue="value"
                   [ngStyle]="{'display':'block'}"
                   [loading]="loading"
                   [ngClass]="{'select-error': isValidate}"
                   [disabled]="isDisabled"
                   [virtualScroll]="true"
                    (search)="changed($event)"
                    (scrollToEnd)="onScrollToEnd()"
                   placeholder="{{placeholder}}"
                   (change)="vendorCreditSelected($event)"
                   [(ngModel)]="selectedVendorCredit">
            <ng-template ng-option-tmp
                let-item="item"
                let-index="index"
                >
                <div
                [title]="item?.multiBalance">
                {{item?.obj?.journalNo}}
                <small>({{item?.obj?.vendor?.vendorName}})</small>
   
                <span style="float:right; text-align:right;">
                    {{item?.obj?.openBalance | numberFilter: true}}                    
                </span>
                </div>
            </ng-template>
            <ng-template ng-label-tmp
                let-item="item"
                let-index="index">
               {{item?.obj?.journalNo}}
                <small>({{item?.obj?.vendor?.vendorName}})</small>
                <span style="float:right">{{item?.obj?.openBalance | numberFilter: true}}</span>
            </ng-template>
            
           
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class VendorCreditComboComponent extends AppComponentBase implements OnInit {

    arrayList: Array<any> = [];
    filter: ListVendorCreditInput;
    @Input() isMultiSelect: boolean = false;
    @Input() vendorCreditObject: vendorCreditCombo;
    @Input() selectedVendorCredit: string;
    @Input() isDisabled: boolean = false;
    @Input() placeholder: string = this.l('SelectVendorCredit');
    @Input() isValidate: boolean = false;
    @Input() payBillId: Array<string>;
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();

    @Output() getVendorCredit: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    constructor(
        private _vendorCreditService: VendorCreditServiceProxy, private _numberFilter: NumberFilterPipe,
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

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length < this.totalCount) {
            this.fetchMore();
        }
    }


    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.filter.payBillId = this.payBillId;
        this.getList();
    }

    ngOnInit(): void {
        this.filter = new ListVendorCreditInput();
        this.filter.payBillId = this.payBillId;
        this.filter.maxResultCount = this.maxResultCount;
        this.getList();
    }

    getList(value?: string): void {
        this.filter.filter = value;
        this.filter.payBillId = this.payBillId;
        this.loading = true;
        this._vendorCreditService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                this.totalCount = result.totalCount;
                this.filter.payBillId = this.payBillId;
                if (this.vendorCreditObject != null && this.vendorCreditObject.id) {// check if has apply chart of account in 
                    let count = result.items.filter(i => {
                        return i.id == this.vendorCreditObject.id;
                    });
                    if (count.length == 0) {// count if not in existing out put from API than push record
                        arrayList.push({
                            label: this.vendorCreditObject.journalNo, // name display in filter
                            value: this.vendorCreditObject.id,
                            obj: this.vendorCreditObject
                        });
                    }
                }

                result.items.map(item => {
                    var multiBalance = item.currencyId == item.multiCurrency.id ? "" : this._numberFilter.transform(item.multiCurrencyOpenBalance, false)  + " " + item.multiCurrency.code;
                   
                    arrayList.push({
                        label: item.journalNo,// + " "+ item.vendor.vendorName + " [" + this._numberFilter.transform(item.openBalance, true) + "]",
                        value: item.id,
                        obj: item,
                        multiBalance: multiBalance
                    });
                });
                console.log(this.arrayList);
                this.arrayList = arrayList;
            });
    }

    vendorCreditSelected(option: any): void {
        //this.selectedBillChange.emit(this.selectedBill);
        this.getVendorCredit.emit(option);
    }

    add(vendorCredit: vendorCreditCombo) {
        if (this.arrayList.length == 0) return;
        if (vendorCredit && vendorCredit.id) {
            let resultArray = this.arrayList;//store temp
            this.arrayList = new Array<any>();//clear original

            let count = resultArray.filter(i => {
                return i.value == vendorCredit.id;
            });
            if (count.length == 0) {// count if not in existing out put from API than push record
                resultArray.push({
                    label: vendorCredit.journalNo, // name display in filter
                    value: vendorCredit.id, //value of id
                    obj: vendorCredit.obj
                });
            }
            setTimeout(() => {// need to use set timeout otherwise it not refresh value of ng-select 
                this.arrayList = resultArray;
            }, 5);
            this.selectedVendorCredit = vendorCredit.id;
        }
    }
}


export class vendorCreditCombo {
    journalNo: string;
    openBalance: string;
    id: string;
    obj: any;
    multiCurrencyOpenBalance: string;
    vendor: string;
    init(data?: any) {
        if (data) {
            this.vendor = data["vendor"];
            this.multiCurrencyOpenBalance = data["multiCurrencyOpenBalance"];
            this.journalNo = data["journalNo"];
            this.id = data["id"];
            this.openBalance = data["openBalance"];
            this.obj = data["obj"];
        }
    }

    static fromJS(data: any): vendorCreditCombo {
        let result = new vendorCreditCombo();
        result.init(data);
        return result;
    }

}
