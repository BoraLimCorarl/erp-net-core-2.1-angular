import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { SaleOrderServiceProxy, GetSaleOrderListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'sale-order-combo',
    template: `
        <div *ngIf="!isMultiSelect">
            <ng-select [items]="arrayList"
                       [ngClass]="{'select-error': isValidate}"
                        bindLabel="label"
                        bindValue="value"
                       [loading]="loading"
                       [placeholder]="placeholder"
                      (search)="changed($event)"   
                        [virtualScroll]="true"
                        (scrollToEnd)="onScrollToEnd()"
                       (change)="updateSelected($event)"
                       [(ngModel)]="selectedSaleOrder">
            </ng-select>
        </div>
        <div *ngIf="isMultiSelect">
            <ng-select [items]="arrayList"
                       [ngClass]="{'select-error': isValidate}"
                       [multiple]="true"
                       [loading]="loading"
                        bindLabel="label"
                        bindValue="value"
                       (change)="updateSelected($event)"
                       [placeholder]="placeholder"
                       (search)="changed($event)"   
                        [virtualScroll]="true"
                        (scrollToEnd)="onScrollToEnd()"
                       [(ngModel)]="selectedSaleOrder">
            </ng-select>
        </div>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class SaleOrderComboComponent extends AppComponentBase implements OnInit {
    
    arrayList: Array<any>;
    filter: GetSaleOrderListInput;
    @Input() isMultiSelect: boolean = false;
    @Input() selectedSaleOrder: any;
    @Input() placeholder: string = this.l('SelectOrderNo');
    @Input() isValidate: boolean = false;
    @Output() selectedSOChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getSOObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    constructor(
        private _saleOrderService: SaleOrderServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterSaleOrder(res));
    }

    ngOnInit(): void {
        this.filter = new GetSaleOrderListInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filterSaleOrder();
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length <= this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.filterSaleOrder();
    }

    private filterSaleOrder(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this._saleOrderService.find(this.filter).pipe(finalize(()=>this.loading=false)).subscribe(result => {
            let arrayList = [];
            this.totalCount = result.totalCount;
            result.items.map(item => {
                arrayList.push({
                    label: item.orderNumber,
                    value: item.id,
                    obj: item
                });
            });
            this.arrayList = arrayList;
        });
    }

    updateSelected(option: any): void {
        this.selectedSOChange.emit(this.selectedSaleOrder);
        this.getSOObjChange.emit(option);
    }
    
}

