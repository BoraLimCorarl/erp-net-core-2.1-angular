import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { ReportServiceProxy, MoreBatchNoOutput, GetProductionPlanListInput } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';

@Component({
    selector: 'app-find-more-items',
    templateUrl: './find-more-items.component.html',
    styleUrls: ['./find-more-items.component.css']
})
export class FindMoreItemsComponent extends AppComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<MoreBatchNoOutput> = new EventEmitter<MoreBatchNoOutput>();
  
    transactionId: string;
    batchNoId: string;

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    tableWidth = {
        no: '40px',
        batchNumber: '210px',
        itemCode: '130px',
        itemName: '210px',
        qty: '90px',
        netWeight: '110px',
        unit: '90px',
    };

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: ReportServiceProxy,
    ) {
        super(injector);
    }

    ngOnInit() {
        this.onResize(undefined);
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        //this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 250;
        this.setMinHeightTable();
    }

    close() {
        this.bsModalRef.hide();
    }

    getLists(event?: LazyLoadEvent): void {
        this.primengTableHelper.showLoadingIndicator();
        this.refreshList(event);
    }

    private refreshList(event?: LazyLoadEvent) {

        this._service.getMoreBatchItems(this.transactionId)
            .subscribe((result) => {
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.items.length;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    select(record: MoreBatchNoOutput) {
        this.onSelect.emit(record);
        this.close();
    }
}
