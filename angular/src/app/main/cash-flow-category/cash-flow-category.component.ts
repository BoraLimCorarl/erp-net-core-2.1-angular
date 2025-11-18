import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { CashFlowCategoryServiceProxy, GetListCashFlowCategoryInput, CashFlowCategoryDto } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPopupComponent } from '../../shared/common/custom/confirm-popup.component';
import { SelectCashFlowCategoryComponent } from '../shared/select-cash-flow-category.component';
import { PermissionName } from '../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-cash-flow-category',
    templateUrl: './cash-flow-category.component.html',
    styleUrls: ['./cash-flow-category.component.css']
})
export class CashFlowCategoryComponent extends AppComponentBase implements OnInit {

    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @Output() onSelect: EventEmitter<CashFlowCategoryDto> = new EventEmitter<CashFlowCategoryDto>();
    filter: GetListCashFlowCategoryInput = new GetListCashFlowCategoryInput();
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    selectInput: SelectCashFlowCategoryComponent;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.cashFlowTemplate.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.cashFlowTemplate.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.cashFlowTemplate.delete);

    tableWidth = {
        no: '40px',
        name: '150px',
        sortOrder: '150px',
        type: '150px',
        isDefault: '100px',
        action: '80px',
    };

    model: CashFlowCategoryDto;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: CashFlowCategoryServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
        this.onResize(undefined);
    }

    initModel() {
        this.model = new CashFlowCategoryDto()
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

    select(record: CashFlowCategoryDto) {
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

                    if (this.selectInput) this.selectInput.refresh();
                });
        }
        else {
            this._service.create(this.model)
                .subscribe((result) => {
                    this.initModel();
                    this.refreshList();
                    this.isAddEdit = false;

                    if (this.selectInput) this.selectInput.refresh();
                });
        }
    }

    delete(model: CashFlowCategoryDto) {
        this.confirmModal.show(model);
    }

    confirm(model: CashFlowCategoryDto) {
        this.primengTableHelper.showLoadingIndicator();
     
        this._service.delete(model.id)
            .subscribe(() => {               
                this.primengTableHelper.hideLoadingIndicator();
                this.refreshList();

                if (this.selectInput) this.selectInput.refresh();
            }, err => {
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    showEdit(model: CashFlowCategoryDto) {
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
