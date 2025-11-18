import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'journal-status-code',
    template: `
        <span *ngIf="statusCode == 1">{{l("GeneralJournal")}}</span>
        <span *ngIf="statusCode == 2">{{l("Bill")}}</span>
        <span *ngIf="statusCode == 3 || statusCode == 10 || statusCode == 11 || statusCode == 12 || statusCode == 13 || statusCode == 19 || statusCode == 23">{{l("ItemReceipt")}}</span>
        <span *ngIf="statusCode == 4">{{l("PayBill")}}</span>
        <span *ngIf="statusCode == 5">{{l("VendorCredit")}}</span>
        <span *ngIf="statusCode == 6">{{l("Invoice")}}</span>
        <span *ngIf="statusCode == 7 || statusCode == 14 || statusCode == 15 || statusCode == 16 || statusCode == 17 || statusCode == 18 || statusCode == 22 || statusCode ==24">{{l("ItemIssue")}}</span>
        <span *ngIf="statusCode == 8">{{l("CustomerCredit")}}</span>
        <span *ngIf="statusCode == 9">{{l("ReceivePayment")}}</span>

        <span *ngIf="statusCode == 21">{{l("BankDeposit")}}</span>
        <span *ngIf="statusCode == 20">{{l("BankWithdrawal")}}</span>

        <br />
        <span *ngIf="statusCode == 7" class="m-badge m-badge--wide margin-left-0 default">
            {{l("Sale")}}
        </span>
        <span *ngIf="statusCode == 3" class="m-badge m-badge--wide margin-left-0 default">
            {{l("Purchase")}}
        </span>
        <span *ngIf="statusCode == 14 || statusCode == 10"
                class="m-badge m-badge--wide margin-left-0 default">
            {{l("Transfer")}}
        </span>
        <span *ngIf="statusCode == 15 || statusCode == 11"
                class="m-badge m-badge--wide margin-left-0 default">
            {{l("Adjustment")}}
        </span>
        <span *ngIf="statusCode == 16 || statusCode == 12"
                class="m-badge m-badge--wide margin-left-0 default">
            {{l("Other")}}
        </span>
        <span *ngIf="statusCode == 17"
                class="m-badge m-badge--wide margin-left-0 default">
            {{l("VendorCredit")}}
        </span>
        <span *ngIf="statusCode == 13"
                class="m-badge m-badge--wide margin-left-0 default">
            {{l("CustomerCredit")}}
        </span>
        <span *ngIf="statusCode == 18 || statusCode == 19"
                class="m-badge m-badge--wide margin-left-0 default">
            {{l("PhysicalCount")}}
        </span>
        <span *ngIf="statusCode == 22 || statusCode == 23"
                class="m-badge m-badge--wide margin-left-0 default">
            {{l("Production")}}
        </span>
          <span *ngIf="statusCode == 24"
                class="m-badge m-badge--wide margin-left-0 default">
            {{l("KitchenOrder")}}
        </span>

    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class JournalStatusComponent extends AppComponentBase implements OnInit {
    
    @Input() statusCode: number;
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo 
    }
}

