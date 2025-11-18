import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { CashFlowAccountGroupServiceProxy, GetListCashFlowAccountGroupInput, CashFlowAccountGroupDto } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPopupComponent } from '../../shared/common/custom/confirm-popup.component';
import { PermissionName } from '../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-cash-flow-account-group',
    templateUrl: './cash-flow-account-group.component.html',
    styleUrls: ['./cash-flow-account-group.component.css']
})
export class CashFlowAccountGroupComponent extends AppComponentBase implements OnInit {

    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @Output() onSelect: EventEmitter<CashFlowAccountGroupDto> = new EventEmitter<CashFlowAccountGroupDto>();
    filter: GetListCashFlowAccountGroupInput = new GetListCashFlowAccountGroupInput();
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    tableWidth = {
        no: '40px',
        name: '150px',
        sortOrder: '170px',
        description: '150px',
    };
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.cashFlowTemplate.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.cashFlowTemplate.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.cashFlowTemplate.delete);

    model: CashFlowAccountGroupDto;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: CashFlowAccountGroupServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
        this.onResize(undefined);
    }

    initModel() {
        this.model = new CashFlowAccountGroupDto()
    }

    isAddEdit: boolean;
    get isEdit(): boolean {
        return this.isAddEdit && this.model && this.model.id != undefined;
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
        this.refreshList(event);
    }

    private refreshList(event?: LazyLoadEvent) {

        this.primengTableHelper.showLoadingIndicator();
        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.filter.usePagination = true;

        this._service.find(this.filter)
            .subscribe((result) => {
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    select(record: CashFlowAccountGroupDto) {
        this.onSelect.emit(record);
        this.close();
    }

    save() {
        if (this.model.id) {
            this._service.update(this.model)
                .subscribe((result) => {
                    this.initModel();
                    this.refreshList();
                    this.isAddEdit = false;
                });
        }
        else {
            this._service.create(this.model)
                .subscribe((result) => {
                    this.initModel();
                    this.refreshList();
                    this.isAddEdit = false;
                });
        }
    }

    delete(model: CashFlowAccountGroupDto) {
        this.confirmModal.show(model);
    }

    confirm(model: CashFlowAccountGroupDto) {
        this.primengTableHelper.showLoadingIndicator();
     
        this._service.delete(model.id)
            .subscribe(() => {               
                this.primengTableHelper.hideLoadingIndicator();
                this.refreshList();
            }, err => {
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    showEdit(model: CashFlowAccountGroupDto) {
        this.model = model;
        this.isAddEdit = true;
    }

    showAdd() {
        this.initModel();
        this.isAddEdit = true;
    }

    cancel() {
        this.model = undefined;
        this.isAddEdit = false;
    }
}
