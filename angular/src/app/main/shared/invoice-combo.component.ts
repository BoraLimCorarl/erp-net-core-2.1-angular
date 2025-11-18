import {
    Component, OnInit, ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { InvoiceSaleServiceProxy, GetListInvoiceInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'invoice-combo',
    template: `
            <ng-select
                    [items]="arrayList"
                    [multiple]="isMultiSelect"
                    [closeOnSelect]="closeOnSelect"
                    [ngClass]="{'select-error': isValidate}"
                    bindLabel="label"
                    bindValue="value"
                    [placeholder]="placeholder"
                    [loading]="loading"
                    (change)="updateSelected($event)"
                    (search)="changed($event)"
                    [virtualScroll]="true"
                    (scrollToEnd)="onScrollToEnd()"
                    [(ngModel)]="selectedInvoice">
            </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class InvoiceComboComponent extends AppComponentBase implements OnInit {
    modelChanged: Subject<string> = new Subject<string>();
    arrayList: Array<any>;
    filter: GetListInvoiceInput;
    @Input() isMultiSelect: boolean = false;
    @Input() closeOnSelect: boolean = true;
    @Input() selectedInvoice: any;
    @Input() placeholder: string = this.l('SelectInvoiceNo');
    @Input() isValidate: boolean = false;
    @Output() selectedInvoiceChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getInvoiceObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    totalCount: number;
    constructor(
        private _invoiceService: InvoiceSaleServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.initInvoice(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new GetListInvoiceInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filter.fromDate = null;
        this.filter.toDate = null;
        this.initInvoice();
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length <= this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.initInvoice();
    }

    initInvoice(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this._invoiceService.find(this.filter).pipe(finalize(()=>this.loading=false)).subscribe(result => {
            let arrayList = [];
            this.totalCount = result.totalCount;
            result.items.map(item => {
                arrayList.push({
                    label: item.journalNo,
                    value: item.id,
                    obj: item
                });
            });
            this.arrayList = arrayList;
        });
    }

    updateSelected(option: any): void {
        this.selectedInvoiceChange.emit(this.selectedInvoice);
        this.getInvoiceObjChange.emit(option);
    }
    
}

