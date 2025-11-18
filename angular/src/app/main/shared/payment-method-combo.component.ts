import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { PaymentMethodServiceProxy, GetPaymentMethodListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';
import { unchangedTextChangeRange } from '../../../../node_modules/typescript';
import { relativeTimeRounding } from '../../../../node_modules/moment';

@Component({
    selector: 'payment-method-combo',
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
export class PaymentMethodComboComponent extends AppComponentBase implements OnInit {

    filter: GetPaymentMethodListInput;
    arrayList: Array<any>;
    @Input() required: boolean = false;
    @Input() selectedPaymentMethod: any;
    @Input() name: string;
    @Input() isValidate: boolean = false;
    @Output() selectedPaymentMethodChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getPaymentMethodObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    @Input() clearable: boolean = false;

    _locationId: number | undefined
    @Input()
    get locationId(): number | undefined {
        return this._locationId;
    }
    set locationId(value: number | undefined) {
        this._locationId = value;
        this.getData();
    }

    constructor(
        private _service: PaymentMethodServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {       
        this.getData();
    }

    getData() {
        this.loading = true;
        this.filter = new GetPaymentMethodListInput();
        this.filter.locationId = this.locationId;
        this.filter.isActive = true;
        this._service.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.name,
                    value: item.id,
                    obj: item,
                    isDefault: item.isDefault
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

