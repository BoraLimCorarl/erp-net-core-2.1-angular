import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'paid-color-status',
    template: `
        <span *ngIf="paidStatusCode == 1" class="m-badge m-badge--success m-badge--wide pending">{{l("Pending")}}</span>
        <span *ngIf="paidStatusCode == 2" class="m-badge m-badge--success m-badge--wide partial">{{l("Partial")}}</span>
        <span *ngIf="paidStatusCode == 3" class="m-badge m-badge--success m-badge--wide paid">{{l("Paid")}}</span>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PaidColorStatusComponent extends AppComponentBase implements OnInit {
    
    searchable: boolean = true;
    @Input() paidStatusCode: number;
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo 
    }
    
}

