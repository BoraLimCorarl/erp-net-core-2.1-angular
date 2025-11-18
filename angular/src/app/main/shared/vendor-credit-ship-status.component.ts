import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'vendor-credit-ship-status',
    template: `
        <span *ngIf="statusCode == 1" class="label pending">{{l("ShipPending")}}</span>
        <span *ngIf="statusCode == 2" class="label partial">{{l("ShipPartial")}}</span>
        <span *ngIf="statusCode == 3" class="label receive-all">{{l("ShipAll")}}</span>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class VendorCreditShipStatusComponent extends AppComponentBase implements OnInit {
    
    searchable: boolean = true;
    @Input() statusCode: number;
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo 
    }
    
}

