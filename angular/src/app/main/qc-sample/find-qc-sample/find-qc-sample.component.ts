import { Component, EventEmitter, HostListener, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { GetQCSampleListInput, QCSampleDetailOutput, QCSampleServiceProxy } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/table';

@Component({
    selector: 'app-find-qc-sample',
    templateUrl: './find-qc-sample.component.html',
    styleUrls: ['./find-qc-sample.component.css']
})
export class FindQCSampleComponent extends AppComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<QCSampleDetailOutput> = new EventEmitter<QCSampleDetailOutput>();
    fromDate: Date | undefined;
    toDate: Date | undefined;
    filter: GetQCSampleListInput = new GetQCSampleListInput();
    selectedItems: any[];
    propertyList: any[] = [];
    locationId: any;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    tableWidth = {
        no: '40px',
        sampleDate: '150px',
        sampleId: '150px',
        sourceDoc: '150px',
        location: '150px',
        item: '250px',
        user: '110px',
    };

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: QCSampleServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
        this.onResize(undefined);

        this.fromDate = moment().startOf("month").toDate();
        this.toDate = moment().endOf("month").toDate();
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

        this.filter.locationIds = this.locationId ? [this.locationId] : [];
        this.filter.fromDate = this.fromDate ? moment(this.fromDate) : undefined;
        this.filter.toDate = this.toDate ? moment(this.toDate) : undefined;
        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.filter.itemIds = this.selectedItems;

        this._service.find(this.filter)
            .subscribe((result) => {
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    select(record: QCSampleDetailOutput) {
        this.onSelect.emit(record);
        this.close();
    }
}
