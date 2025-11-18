import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import {BatchNoServiceProxy, FindBatchNoInput, FindBatchNoOutput, BatchNoItemOutput, ChartAccountSummaryOutput, ItemSummaryDetailOutput, TaxDetailOutput, ProductionPlanDetailOutput } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/components/paginator/paginator';
import { FindProductionPlanComponent } from '../production-plan/find-production-plan/find-production-plan.component';
import { unchangedTextChangeRange } from '../../../../node_modules/typescript';

@Component({
    selector: 'app-find-batch-no',
    templateUrl: './find-batch-no.component.html',
    styleUrls: ['./find-batch-no.component.css']
})
export class FindBatchNoComponent extends AppComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any> = new EventEmitter<any>();  
    toDate: Date | undefined;
    filter: FindBatchNoInput = new FindBatchNoInput();
    locationId: any;
    locationName: string;
    lotId: any;
    itemIds: any;
    properties: any[] = [];
    exceptIds: any[];
    standard: boolean | undefined = false;
    state: number = 0;
    trackSerial: boolean | undefined;
    trackExpiration: boolean | undefined;
    expiredFrom: Date | undefined;
    expiredTo: Date | undefined;
    productionPlanId: string | undefined;
    productionPlanNo: string | undefined;

    serialEnable: boolean = this.feature.isEnabled("App.TrackSerials");
    expirationEnable: boolean = this.feature.isEnabled("App.SetupFeatureTrackExpiations");
    productionPlanEnable: boolean = this.feature.isEnabled("App.ProductionFeatureProductionPlan");
    
    
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    tableWidth = {
        no: '40px',
        batchNumber: '220px',
        itemName: '220px',
        lotName: '120px',
        qty: '80px',
        balanceQty: '80px'
    };

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: BatchNoServiceProxy,
        private modalService: BsModalService
    ) {
        super(injector);
    }

    ngOnInit() {
        //this.onResize(undefined);
        this.innerHeight = 320;
    }

    //@HostListener('window:resize', ['$event'])
    //onResize(event) {
    //    //this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
    //    this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 320;
    //    this.setMinHeightTable();
    //}

    close() {
        this.bsModalRef.hide();
    }

    getLists(event?: LazyLoadEvent): void {
        this.primengTableHelper.showLoadingIndicator();
        this.refreshList(event);
    }

    private refreshList(event?: LazyLoadEvent) {

        this.filter.locations = this.locationId ? [this.locationId] : [];
        this.filter.lots = this.lotId ? [this.lotId] : [];
        this.filter.items = this.itemIds && this.itemIds.length ? this.itemIds : [];
        this.filter.exceptIds = this.exceptIds;
        this.filter.isStandard = this.standard;
        this.filter.state = this.state;
        this.filter.toDate = this.toDate ? moment(this.toDate) : undefined;
        this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.filter.isSerial = this.trackSerial ? true : undefined;
        this.filter.trackExpiration = this.trackExpiration ? true : undefined;
        this.filter.expiredFrom = this.trackExpiration && this.expiredFrom ? moment(this.expiredFrom) : undefined;
        this.filter.expiredTo = this.trackExpiration && this.expiredTo ? moment(this.expiredTo) : undefined;
        this.filter.productionPlanId = this.productionPlanId

        this._service.findBatchNoForIssue(this.filter)
            .subscribe((result) => {
                this.primengTableHelper.records = result.items.map(i => { i['qty'] = 1; return i; } );
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }
 
    select() {
        let selectedItems: FindBatchNoOutput[] = this.primengTableHelper.records ? this.primengTableHelper.records.filter(f => f.selected) : [];
        if (!selectedItems.length) {
            this.message.error(this.l('PleaseSelect', this.l('BatchNo')));
            return;
        }

        let zero = selectedItems.find(f => +f['qty'] <= 0);
        if (zero) {
            this.message.error(this.l("MustBeGreaterThan", this.l("Qty"), 0));
            return;
        }

        let greater = selectedItems.find(f => +f['qty'] > +f.balanceQty);
        if (greater) {
            this.message.error(this.l("CannotIssueForThisBiggerStockItem", greater.itemCode + '-' + greater.itemName + ' BatchNo: ' + greater.batchNumber, greater.balanceQty, greater['qty']));
            return;
        }

        let values: any[] = [];
        selectedItems.map(s => {
           
            let itemBatchNo = BatchNoItemOutput.fromJS({
                batchNoId: s.batchNoId,
                expirationDate: s.expirationDate,
                qty: +s['qty']
            });

            let find = values.find(f => f.itemId == s.itemId && f.lotId == s.lotId);
            if (find) {
                find.itemBatchNos.push(itemBatchNo);
                find.qty += +itemBatchNo.qty;
            }
            else {
                find = {
                   
                    itemId: s.itemId,
                    item: ItemSummaryDetailOutput.fromJS({
                        id: s.itemId,
                        itemCode: s.itemCode,
                        itemName: s.itemName,
                        itemTypeId: s.itemTypeId,
                        inventoryAccountId: s.inventoryAccountId,
                        saleAccountId: s.saleAccountId,
                        purchaseAccountId: s.purchaseAccountId
                    }),
                    lotId: s.lotId,
                    lotName: s.lotName,
                    saleTaxId: s.saleTaxId,
                    saleTax: TaxDetailOutput.fromJS({
                        id: s.saleTaxId,
                        rate: s.saleTaxRate,
                    }),
                    saleAccountId: s.saleAccountId,
                    saleAccount: ChartAccountSummaryOutput.fromJS({
                        id: s.saleAccountId,
                        accountCode: s.saleAccountCode,
                        accountName: s.saleAccountName,
                    }), 
                    salePrice: s.salePrice,
                    purchaseAccountId: s.purchaseAccountId,
                    purchaseAccount: ChartAccountSummaryOutput.fromJS({
                        id: s.saleAccountId,
                        accountCode: s.purchaseAccountCode,
                        accountName: s.purchaseAccountName,
                    }), 
                    purchaseTaxId: s.purchaseTaxId,
                    inventoryAccountId: s.inventoryAccountId,
                    inventoryAccount: ChartAccountSummaryOutput.fromJS({
                        id: s.saleAccountId,
                        accountCode: s.inventoryAccountCode,
                        accountName: s.inventoryAccountName,
                    }),
                    qty: +s['qty'],
                    itemBatchNos: [itemBatchNo],
                    trackExpiration: itemBatchNo.expirationDate != undefined
                }

                values.push(find);
            }
        });

        var objs = {
            locationId: this.locationId,
            locationName: this.locationName,
            standard: this.standard,
            productionPlanId: this.productionPlanId,
            productionPlanNo: this.productionPlanNo,
            items: values
        };
        this.onSelect.emit(objs);
        this.close();
    }

    locationChange(l) {
        if (l) this.locationName = l.locationName;

        this.getLists();
    }
    changeLot(){
        this.getLists();
    }

    findProductionPlan() {
        let modalRef = this.modalService.show(
            FindProductionPlanComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    locationId: this.locationId,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: ProductionPlanDetailOutput) => {
            if (this.productionPlanId != r.id) {
                this.productionPlanNo = r.documentNo;
                this.productionPlanId = r.id;
                this.getLists();
            }
        });
    }

    clearProductionPlan() {
        if (this.productionPlanId) {
            this.productionPlanId = undefined;
            this.productionPlanNo = undefined;
            this.getLists();
        }
    }
}
