import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'receive-color-status',
    template: `
        <span *ngIf="statusCode == 1" class="m-badge m-badge--success m-badge--wide pending">{{l("ReceivePending")}}</span>
        <span *ngIf="statusCode == 2" class="m-badge m-badge--success m-badge--wide partial">{{l("ReceivePartial")}}</span>
        <span *ngIf="statusCode == 3" class="m-badge m-badge--success m-badge--wide receive-all">{{l("ReceiveAll")}}</span>
        <span *ngIf="statusCode == 4" class="m-badge m-badge--success m-badge--wide pending">{{l("DeliveryPending")}}</span>
        <span *ngIf="statusCode == 5" class="m-badge m-badge--success m-badge--wide partial">{{l("DeliveryPartial")}}</span>
        <span *ngIf="statusCode == 6" class="m-badge m-badge--success m-badge--wide receive-all">{{l("DeliveryAll")}}</span>
        <!--<span *ngIf="statusCode == 7" class="m-badge m-badge--success m-badge--wide no-receive">{{l("NoReceive")}}</span>-->
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ReceiveColorStatusComponent extends AppComponentBase implements OnInit {
    
    searchable: boolean = true;
    @Input() statusCode: number;
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo 
    }
    
}

