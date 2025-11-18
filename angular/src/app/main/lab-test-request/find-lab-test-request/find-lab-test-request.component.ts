import { Component, EventEmitter, HostListener, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { GetLabTestRequestListInput, LabTestRequestDetailOutput, LabTestRequestServiceProxy } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/table';

@Component({
    selector: 'app-find-lab-test-request',
    templateUrl: './find-lab-test-request.component.html',
    styleUrls: ['./find-lab-test-request.component.css']
})
export class FindLabTestRequestComponent extends AppComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<LabTestRequestDetailOutput> = new EventEmitter<LabTestRequestDetailOutput>();
    fromDate: Date | undefined;
    toDate: Date | undefined;
    filter: GetLabTestRequestListInput = new GetLabTestRequestListInput();
    propertyList: any[] = [];
    qcTestTemplates: any;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    tableWidth = {
        no: '40px',
        date: '100px',
        qcTestTemplateName: '120px',
        sampleId: '120px',
        sourceDoc: '120px',
        labTestType: '120px',
        labName: '120px',
        status: '100px',
    };

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: LabTestRequestServiceProxy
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

        this.filter.fromDate = this.fromDate ? moment(this.fromDate) : undefined;
        this.filter.toDate = this.toDate ? moment(this.toDate) : undefined;
        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);

        this.filter.qcTemplateIds = this.qcTestTemplates;
        //this.filter.sampleIds = params.sampleIds;
        //this.filter.labIds = params.venorders;
        //this.filter.labTestType = params.labTestType;
        //this.filter.labTestStatus = params.labTestStatus;

        this._service.find(this.filter)
            .subscribe((result) => {
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    select(record: LabTestRequestDetailOutput) {
        this.onSelect.emit(record);
        this.close();
    }
}
