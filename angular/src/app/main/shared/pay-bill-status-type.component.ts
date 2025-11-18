import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'pay-bill-style-type',
    template: `
        <span *ngIf="statusCode == 1" class="m-badge m-badge--success m-badge--wide default">{{l("Cash")}}</span>
        <span *ngIf="statusCode == 2" class="m-badge m-badge--success m-badge--wide default">{{l("Credit")}}</span>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PayBillStatusTypeComponent extends AppComponentBase implements OnInit {
    
    searchable: boolean = true;
    @Input() statusCode: number;
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo 
    }
    
}

