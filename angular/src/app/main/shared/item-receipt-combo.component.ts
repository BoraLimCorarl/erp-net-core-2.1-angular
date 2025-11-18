import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ItemReceiptServiceProxy, GetListItemReceiptInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';

@Component({
    selector: 'item-receipt-combo',
    template: `
        <div *ngIf="!isMultiSelect">
            <ng-select [items]="arrayList"
                       [ngClass]="{'select-error': isValidate}"
                       [placeholder]="placeholder"
                       (change)="updateSelected($event)"
                       (search)="initItemReceipt($event)"
                        [loading]="loading"
                        bindLabel="label"
                        bindValue="value"
                       [(ngModel)]="selectedItemReceipt">
            </ng-select>
        </div>
        <div *ngIf="isMultiSelect">
            <ng-select [items]="arrayList"
                       [ngClass]="{'select-error': isValidate}"
                       (search)="initItemReceipt($event)"
                       [multiple]="true"
                        [loading]="loading"
                        bindLabel="label"
                        bindValue="value"
                       (change)="updateSelected($event)"
                       [placeholder]="placeholder"
                       [(ngModel)]="selectedItemReceipt">
            </ng-select>
        </div>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemReceiptComboComponent extends AppComponentBase implements OnInit {

   // @ViewChild('purchaseOrderCombobox') purchaseOrderComboboxElement: ElementRef;
    
    arrayList: Array<any>;
    filter: GetListItemReceiptInput;
    @Input() isMultiSelect: boolean = false;
    @Input() selectedItemReceipt: any;
    @Input() placeholder: string = this.l('SelectItemReceiptNo');
    @Input() isValidate: boolean = false;
    @Output() selectedItemReceiptChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getItemReceiptObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    
    constructor(
        private _billService: ItemReceiptServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        this.filter = new GetListItemReceiptInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filter.fromDate = null;
        this.filter.toDate = null;
        this.initItemReceipt();
    }

    private initItemReceipt(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this._billService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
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
        this.selectedItemReceiptChange.emit(this.selectedItemReceipt);
        this.getItemReceiptObjChange.emit(option);
    }
    
}

