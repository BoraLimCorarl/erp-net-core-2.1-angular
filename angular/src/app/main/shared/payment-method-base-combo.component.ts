import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { PaymentMethodServiceProxy, GetPaymentMethodBaseListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';

@Component({
    selector: 'payment-method-base-combo',
    template: `
        <ng-select [items]="arrayList"
                   [(ngModel)]="selectedPaymentMethod"
                    required="{{required}}"
                    name="{{name}}"
                    [loading]="loading"
                    [clearable]="clearable"
                    bindLabel="label"
                    bindValue="value"
                    [ngClass]="{'select-error': isValidate}"
                    [placeholder]="l('SelectPaymentMethod')"
                    (change)="updateSelected($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PaymentMethodBaseComboComponent extends AppComponentBase implements OnInit {

    filter: GetPaymentMethodBaseListInput;
    arrayList: Array<any>;
    @Input() required: boolean = false;
    @Input() selectedPaymentMethod: any;
    @Input() name: string;
    @Input() isValidate: boolean = false;
    @Output() selectedPaymentMethodChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getPaymentMethodObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    @Input() clearable: boolean = false;
    constructor(
        private _service: PaymentMethodServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        this.loading = true;
        this.filter = new GetPaymentMethodBaseListInput();
        this.filter.isActive = true;
        this._service.findBase(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.name,
                    value: item.id,
                    obj: item
                });
            });
            this.arrayList = arrayList;
        });
    }
    
    updateSelected(option: any): void {
        this.selectedPaymentMethodChange.emit(this.selectedPaymentMethod);
        this.getPaymentMethodObjChange.emit(option);
    }
    
}

