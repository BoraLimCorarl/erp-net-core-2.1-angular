import {
    Component, ViewChild, Injector, Output, EventEmitter,
    OnInit, Input
} from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { fail } from 'assert';

export class CashFlowReportDetailCustom {
    account: string;
    total: number;
    isHeader: boolean;
    showTotal: boolean;
}

@Component({
    selector: 'cashFlowDetailModal',
    templateUrl: './cash-flow-detail-popup.component.html',
})
export class CashFlowDetailModalComponent extends AppComponentBase implements OnInit  {
    
    @ViewChild('popupModal') modal: ModalDirective;
  
    innerHeight = 500;
    active: boolean = false;
    items: CashFlowReportDetailCustom[];
    total: number;

    constructor(
        injector: Injector
    ) {
        super(injector);
    }

    public ngOnInit() {
        
    }    
    
    public show(data?: any[], total?: number) {
        this.active = true;
        this.total = total? total : 0;
        this.items = [];
        data.map(x => {
            //group header
            this.items.push({
                account: x.key,
                total: x.total,
                isHeader: true,
                showTotal: false
            });

            x.items.map(i => {
                this.items.push({
                    account: i.accountCode + " - " + i.accountName,
                    total: i.total,
                    isHeader: false,
                    showTotal: true
                });
            });

            //total group footer
            this.items.push({
                account: "Total " + x.key,
                total: x.total,
                isHeader: true,
                showTotal: true
            });
        });

        this.modal.show();
    }

    close(): void {
        this.active = false;
        this.modal.hide();
    }

}



