import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { BatchNoItemOutput, BatchNoDetailOutput } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';

@Component({
    selector: 'app-view-item-batch-no-popup',
    templateUrl: './view-item-batch-no-popup.component.html',
    styleUrls: ['./view-item-batch-no-popup.component.css']
})
export class ViewItemBatchNoPopupComponent extends AppComponentBase implements OnInit {

    selectedModel: any;
    model: any;
    itemBatchNos: BatchNoItemOutput[] = [];
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;

    serialEnable: boolean = this.feature.isEnabled("App.TrackSerials");

    tableWidth = {
        no: '40px',
        batchNumber: '200px',
        expiration: '150px',
        qty: '100px',
        action: '40px'
    };

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef
    ) {
        super(injector);
    }

    ngOnInit() {
        this.innerHeight = 500;
        this.initModel();
    }

    initModel() {
        this.model = {
            item: this.selectedModel.item,
            qty: +this.selectedModel.qty,
            autoBatchNo: this.selectedModel.autoBatchNo,
            useBatchNo: this.selectedModel.useBatchNo,
            trackSerial: this.selectedModel.trackSerial,
            trackExpiration: this.selectedModel.trackExpiration
        };
        this.itemBatchNos = !this.selectedModel.itemBatchNos ? [] :
            this.selectedModel.itemBatchNos.map(s =>
                BatchNoItemOutput.fromJS({
                    id: s.id,
                    transactionItemId: s.transactionItemId,
                    batchNoId: s.batchNoId,
                    batchNumber: s.batchNumber,
                    expirationDate: s.expirationDate,
                    qty: +s.qty
                }));
    }

    close() {
        this.bsModalRef.hide();
    }

   
}
