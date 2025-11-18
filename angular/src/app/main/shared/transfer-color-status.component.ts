import {
    Component, OnInit, ViewEncapsulation, Injector, Input, 
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'transfer-color-status',
    template: `
        <span *ngIf="statusCode == 1" class="m-badge m-badge--success m-badge--wide pending">{{l("Pending")}}</span>
        <span *ngIf="statusCode == 2" class="m-badge m-badge--success m-badge--wide partial">{{l("Shipped")}}</span>
        <span *ngIf="statusCode == 3" class="m-badge m-badge--success m-badge--wide receive-all">{{l("ReceiveAll")}}</span>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class TransferColorStatusComponent extends AppComponentBase implements OnInit {
    
    searchable: boolean = true;
    @Input() statusCode: number;
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo 
    }
    
}

