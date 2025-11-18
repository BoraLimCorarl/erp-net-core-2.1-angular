import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { PurchaseOrderServiceProxy, GetPurchaseOrderListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { distinctUntilChanged, debounceTime, finalize } from 'rxjs/operators';

@Component({
    selector: 'purchase-order-combo',
    template: `
        <div *ngIf="!isMultiSelect">
            <ng-select [items]="arrayList"
                       [ngClass]="{'select-error': isValidate}"
                       [placeholder]="placeholder"
                        [loading]="loading"
                        bindLabel="label"
                       [virtualScroll]="true"
                       (search)="changed($event)"
                       (scrollToEnd)="onScrollToEnd()"
                        bindValue="value"
                       (change)="updateSelected($event)"
                       [(ngModel)]="selectedPurchaseOrder">
            </ng-select>
        </div>
        <div *ngIf="isMultiSelect">
            <ng-select [items]="arrayList"
                       [ngClass]="{'select-error': isValidate}"
                       [multiple]="true"
                        [loading]="loading"
                        bindValue="value"
                       (change)="updateSelected($event)"                       
                        bindLabel="label"
                        bindValue="value"
                        [virtualScroll]="true"
                        (search)="changed($event)"
                        (scrollToEnd)="onScrollToEnd()"
                       [placeholder]="placeholder"
                       [(ngModel)]="selectedPurchaseOrder">
            </ng-select>
        </div>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PurchaseOrderComboComponent extends AppComponentBase implements OnInit {
    
    arrayList: Array<any>;
    filter: GetPurchaseOrderListInput;
    @Input() isMultiSelect: boolean = false;
    @Input() selectedPurchaseOrder: any;
    @Input() placeholder: string = this.l('SelectOrderNo');
    @Input() isValidate: boolean = false;
    @Output() selectedPOChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getPOObjChange: EventEmitter<any> = new EventEmitter<any>();
    modelChanged: Subject<string> = new Subject<string>();
    loading: boolean;
    totalCount: number;
    constructor(
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterVendor(res));
    }

    ngOnInit(): void {
        this.filter = new GetPurchaseOrderListInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filterVendor();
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
        this.filterVendor();
    }

    private filterVendor(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this._purchaseOrderService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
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
        this.selectedPOChange.emit(this.selectedPurchaseOrder);
        this.getPOObjChange.emit(option);
    }
    
}

