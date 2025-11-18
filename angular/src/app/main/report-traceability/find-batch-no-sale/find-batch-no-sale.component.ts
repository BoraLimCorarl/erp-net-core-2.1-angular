import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { ReportServiceProxy, FindBatchNoTraceabilityInput, FindBatchNoTraceabilityOutput } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-find-batch-no-sale',
    templateUrl: './find-batch-no-sale.component.html',
    styleUrls: ['./find-batch-no-sale.component.css']
})
export class FindBatchNoSaleComponent extends AppComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<FindBatchNoTraceabilityOutput> = new EventEmitter<FindBatchNoTraceabilityOutput>();
    fromDate: Date | undefined;
    toDate: Date | undefined;
    filter: FindBatchNoTraceabilityInput = new FindBatchNoTraceabilityInput();
    productionLines: any[];
    locationId: any;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    tableWidth = {
        no: '40px',
        date: '100px',
        issueNo: '120px',
        invoiceNo: '120px',
        item: '180px',
        customer: '150px',
        batchNo: '170px',
        qty: '80px'
    };

    canViewCustomer: boolean = this.permission.isGranted(PermissionName.tenant.report.traceability.viewCustomer);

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

        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
    
        this._service.findBatchNos(this.filter)
            .subscribe((result) => {
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    select(record: FindBatchNoTraceabilityOutput) {
        this.onSelect.emit(record);
        this.close();
    }
}
