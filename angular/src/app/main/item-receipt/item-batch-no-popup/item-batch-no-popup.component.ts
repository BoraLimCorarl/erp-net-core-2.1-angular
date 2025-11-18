import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { BatchNoItemOutput, BatchNoDetailOutput } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';

export class BatchNoItemCustomOutput extends BatchNoItemOutput {
    expiration!: Date | undefined;
    init(data?: any) {
        super.init(data);
        this.expiration = data['expiration'];
    }

    static fromJS(data: any): BatchNoItemCustomOutput {
        let result = new BatchNoItemCustomOutput();
        result.init(data);
        return result;
    }
}

@Component({
    selector: 'app-item-batch-no-popup',
    templateUrl: './item-batch-no-popup.component.html',
    styleUrls: ['./item-batch-no-popup.component.css']
})
export class ItemBatchNoPopupComponent extends AppComponentBase implements OnInit {

    selectedModel: any;
    model: any;
    itemBatchNos: BatchNoItemCustomOutput[] = [];
    @Output() onSave: EventEmitter<boolean> = new EventEmitter<boolean>();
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
            this.selectedModel.itemBatchNos.map(s => {
                let b = BatchNoItemCustomOutput.fromJS({
                    id: s.id,
                    transactionItemId: s.transactionItemId,
                    batchNoId: s.batchNoId,
                    batchNumber: s.batchNumber,
                    expirationDate: s.expirationDate,
                    qty: +s.qty,

                })

                if(b.expirationDate) b.expiration = b.expirationDate.toDate();

                return b;
            });
    }

    close() {
        this.bsModalRef.hide();
    }

    addItemBatchNo() {
        let add = BatchNoItemCustomOutput.fromJS({
            batchNumber: '',
            qty: 1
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

    onDateChanged(item: BatchNoItemCustomOutput, event) {
        if (this.selectedModel.trackExpiration && !(this.selectedModel.useBatchNo || this.selectedModel.trackSerial)) {
            item.batchNumber = this.selectedModel.item.itemCode + moment(item.expiration).format("-YYMMDD");
        }
    }

    save() {
        let find = this.itemBatchNos.find(s => !s.batchNumber || s.batchNumber.trim() == '');
        if (find) {
            this.message.error(this.l("PleaseEnter", this.l("BatchNo")));
            return;
        }

        let zero = this.itemBatchNos.find(f => f.qty <= 0);
        if (zero) {
            this.message.error(this.l("MustBeGreaterThan", this.l("Qty"), 0));
            return;
        }
        
        let qty = 0;
        this.itemBatchNos.map(s => {
            qty += +s.qty
            if (s.expiration) s.expirationDate = moment(s.expiration)
        });

        if (qty != this.model.qty) {
            this.message.error(this.l("IsNotValid", this.l("Qty")));
            return;
        }

        if (this.selectedModel.trackSerial) {
            let findQty = this.itemBatchNos.find(f => f.qty != 1);
            if (findQty) {
                this.message.error(this.l("MustBeEqualTo", this.l("SerialNo") + ' ' + this.l("Qty"), 1));
                return;
            }
        }

        if (this.selectedModel.trackExpiration) {
            let findExpiration = this.itemBatchNos.find(f => !f.expirationDate);
            if (findExpiration) {
                this.message.error(this.l("PleaseEnter", this.l("ExpirationDate")));
                return;
            }
        }

        this.selectedModel.qty = this.model.qty;
        this.selectedModel.itemBatchNos = this.itemBatchNos;
        this.onSave.emit(true);
        this.close();
    }

}
