import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { BatchNoItemOutput, BatchNoDetailOutput } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';

@Component({
    selector: 'app-edit-item-batch-no',
    templateUrl: './edit-item-batch-no.component.html',
    styleUrls: ['./edit-item-batch-no.component.css']
})
export class EditItemBatchNoComponent extends AppComponentBase implements OnInit {

    selectedModel: any;
    model: any;
    isStandard: boolean | undefined;
    itemBatchNos: BatchNoItemOutput[] = [];
    @Output() onSave: EventEmitter<boolean> = new EventEmitter<boolean>();
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    editQty: boolean = true;

    serialEnable: boolean = this.feature.isEnabled("App.TrackSerials");

    tableWidth = {
        no: '40px',
        batchNumber: '200px',
        expiration: '120px',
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
        this.onResize(null);
        this.initModel();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        //this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 200;
        this.setMinHeightTable();
    }

    initModel() {
        this.model = {
            itemId: this.selectedModel.itemId,
            item: this.selectedModel.item,
            qty: +this.selectedModel.qty,
            autoBatchNo: this.selectedModel.autoBatchNo,
            useBatchNo: this.selectedModel.useBatchNo,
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

    addItemBatchNo() {
        let add = BatchNoItemOutput.fromJS({
            qty: this.itemBatchNos.length ? 1 : this.selectedModel.qty ? +this.selectedModel.qty : 1
        });

        this.itemBatchNos.push(add);
        this.qtyChange(undefined);
    }

    removeItemBatchNo(batch: BatchNoItemOutput, index: number) {
        this.itemBatchNos.splice(index, 1);
        this.qtyChange(undefined);
    }

    qtyChange(event) {
        let qty = 0;
        this.itemBatchNos.map(s => qty += +s.qty);
        this.model.qty = qty;
    }

    batchNoChange(record, event) {
        if(this.model.trackExpiration) record.expirationDate = event.expirationDate
    }

    save() {
        let find = this.itemBatchNos.find(s => !s.batchNoId || s.batchNoId.trim() == '');
        if (find) {
            this.message.error(this.l("PleaseSelect", this.l("BatchNo")));
            return;
        }

        let zero = this.itemBatchNos.find(f => f.qty <= 0);
        if (zero) {
            this.message.error(this.l("MustBeGreaterThan", this.l("Qty"), 0));
            return;
        }

        let qty = 0;
        this.itemBatchNos.map(s => qty += +s.qty);
        if (qty != this.model.qty) {
            this.message.error(this.l("IsNotValid", this.l("Qty")));
            return;
        }

        this.selectedModel.qty = this.model.qty;
        this.selectedModel.itemBatchNos = this.itemBatchNos;
        this.onSave.emit(true);
        this.close();
    }
}
