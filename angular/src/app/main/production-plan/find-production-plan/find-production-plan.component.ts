import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { ProductionPlanServiceProxy, ProductionPlanDetailOutput, GetProductionPlanListInput } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';
import { read } from 'fs';

@Component({
    selector: 'app-find-production-plan',
    templateUrl: './find-production-plan.component.html',
    styleUrls: ['./find-production-plan.component.css']
})
export class FindProductionPlanComponent extends AppComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<ProductionPlanDetailOutput> = new EventEmitter<ProductionPlanDetailOutput>();
    fromDate: Date | undefined;
    toDate: Date | undefined;
    filter: GetProductionPlanListInput = new GetProductionPlanListInput();
    productionLines: any[];
    locationId: any;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    tableWidth = {
        no: '40px',
        startDate: '150px',
        endDate: '150px',
        documentNo: '150px',
        reference: '170px',
        location: '150px',
        user: '110px',
        status: '80px'
    };

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: ProductionPlanServiceProxy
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

        this.filter.locations = this.locationId ? [this.locationId] : [];
        this.filter.fromDate = this.fromDate ? moment(this.fromDate) : undefined;
        this.filter.toDate = this.toDate ? moment(this.toDate) : undefined;
        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.filter.planStatuses = [1];
        this.filter.productionLines = this.productionLines;

        this._service.find(this.filter)
            .subscribe((result) => {
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    select(record: ProductionPlanDetailOutput) {
        this.onSelect.emit(record);
        this.close();
    }
}
