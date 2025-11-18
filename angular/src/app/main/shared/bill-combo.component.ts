import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { BillServiceProxy, GetListBillInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'bill-combo',
    template: `
        <ng-select [items]="arrayList"
                [ngClass]="{'select-error': isValidate}"
                [multiple]="isMultiSelect"
                bindLabel="label"
                bindValue="value"
                [loading]="loading"
                (search)="changed($event)"
                (change)="updateSelected($event)"
                [placeholder]="placeholder"
                [(ngModel)]="selectedBill"
                [virtualScroll]="true"
                (scrollToEnd)="onScrollToEnd()">
        </ng-select>

    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class BillComboComponent extends AppComponentBase implements OnInit {
    modelChanged: Subject<string> = new Subject<string>();
    arrayList: Array<any>;
    filter: GetListBillInput;
    @Input() isMultiSelect: boolean = false;
    @Input() selectedBill: any;
    @Input() placeholder: string = this.l('SelectBillNo');
    @Input() isValidate: boolean = false;
    @Output() selectedBillChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getBillObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    private totalCount: number;
    constructor(
        private _billService: BillServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.initBill(res));
    }

    onScrollToEnd() {
        if (this.arrayList.length < this.totalCount) {
            this.fetchMore();
        }
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.initBill();
    }

    ngOnInit(): void {
        this.filter = new GetListBillInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filter.fromDate = null;
        this.filter.toDate = null;
        this.initBill();
    }

    initBill(value?: string): void {
        this.loading = true;
        this.filter.filter = value;
        this._billService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            this.totalCount = result.totalCount;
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
        this.selectedBillChange.emit(this.selectedBill);
        this.getBillObjChange.emit(option);
    }
    
}

