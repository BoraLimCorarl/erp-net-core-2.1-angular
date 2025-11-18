import { Component, OnInit, AfterViewInit, Injector, ViewEncapsulation, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '../../shared/common/auth/permission-name.component';
import { ReportServiceProxy, BatchNoTraceabilityBalanceOutput, BatchNoTraceabilityOutput, MoreBatchNoOutput, CreateOrUpdateMemberGroupItemTamplate, UpdateTemplate, GetFilterTemplateOutput, UpdateTemplateReportType, GetColumnTemplateOutput, CreateTemplateReportType, CreateTemplate, ReportTemplateServiceProxy, FindBatchNoTraceabilityOutput } from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { finalize } from '@node_modules/rxjs/operators';
import { FindMoreItemsComponent } from './find-more-items/find-more-items.component';
import { BsModalService } from '../../../../node_modules/ngx-bootstrap';
import { FilterSactionComponent, IOptionFilter } from '../shared/filter-saction.component';
import { ActivatedRoute, Router } from '@angular/router';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';
import * as _ from 'lodash';
import { FindBatchNoSaleComponent } from './find-batch-no-sale/find-batch-no-sale.component';
import * as htmlToImage from 'html-to-image';
import * as moment from 'moment';

@Component({
    selector: 'app-report-traceability',
    templateUrl: './report-traceability.component.html',
    styleUrls: ['./report-traceability.component.css'],
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})
export class ReportTraceabilityComponent extends AppComponentBase implements OnInit, AfterViewInit {

    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    editTitleHeader: boolean;
    isCreate: boolean;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    templateId: number;
    templateName: string;
    permissionReadWrite: number;
    templatePermission: boolean;
    viewType: any;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    createOrUpdateCache: CreateTemplate;
    isCreateUpdate: boolean = false;

    canPrint: boolean = this.permission.isGranted(PermissionName.tenant.report.traceability.print);
    canDownload: boolean = this.permission.isGranted(PermissionName.tenant.report.traceability.download);
    companyName: string = this.appSession.tenant.name;
    selectedNode: any;
    data: any[];
    loading: boolean;
    display: boolean;
    filter: any = { filter: '' };

    reportFilter: IOptionFilter;
    cols: Array<any> = [];

    canViewProduction: boolean = this.isGranted(PermissionName.tenant.Productions.productionOrder.getDetail);
    canViewTransfer: boolean = this.isGranted(PermissionName.tenant.inventory.transferOrder.detail);
    canViewIssue: boolean = this.isGranted(PermissionName.tenant.inventory.inventoryTransaction.getDetail) || this.isGranted(PermissionName.tenant.customers.itemIssue.detail);
    canViewReceipt: boolean = this.isGranted(PermissionName.tenant.inventory.inventoryTransaction.getDetail) || this.isGranted(PermissionName.tenant.vendors.itemReceipt.detail);
    canViewBill: boolean = this.isGranted(PermissionName.tenant.vendors.bill.detail);
    canViewInvoice: boolean = this.isGranted(PermissionName.tenant.customers.invoice.detail);

    constructor(injector: Injector,
        private _reportService: ReportServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
    ) {
        super(injector);
        this.titleService.setTitle(this.l("BatchNoTraceability") + this.corarlApp);

    }

    ngOnInit() {
        this.isCreateUpdate = this.canCreate || this.canUpdate;
        this.createOrUpdateCache = new CreateTemplate();
        this.templateId = this._route.snapshot.queryParams.id;
    }

    ngAfterViewInit() {

        if (this._route.snapshot.queryParams.filter) {
            this.filter.filter = this._route.snapshot.queryParams.filter;

            if (this.filterSaction) {
                this.filterSaction.model.filter = this.filter.filter;
                this.filterSaction.dataBinded.subscribe(r => {
                    this.filterSaction.filterSubmit(true);
                });
            }
        }
    }

    hasColumn(key: string) {
        if (!this.cols || !this.cols.length) return false;
        let find = this.cols.find(f => _.camelCase(f.columnName) == key);
        return find && find.visible;
    }

    mapData(result: BatchNoTraceabilityBalanceOutput) {
        this.data = [];
        let unit = result.unit ? `(${result.unit})` : '';

        let root = {
            batchNumber: result.batchNumber,
            itemCode: result.itemCode,
            itemName: result.itemName,
            qty: `${result.receiptQty} - ${result.issueQty} = ${result.balanceQty} ${unit}`,
            netWeight: `${result.receiptQty * result.netWeight} - ${result.issueQty * result.netWeight} = ${result.balanceQty * result.netWeight} Kg`,
            color: 'color-root',
            expanded: this.hasColumn('from') || this.hasColumn('to'),
            children: []
        };

        this.data.push(root);

        if (this.hasColumn('to')) {
            let to = {
                journalTypeName: 'To',
                expanded: (result.issueItems && result.issueItems.length) || (result.productionPlanIssues && result.productionPlanIssues.length),
                qty: `${result.issueQty} ${unit}`,
                netWeight: `${result.issueQty * result.netWeight} Kg`,
                color: 'color-to',
                children: []
            };

            root.children.push(to);

            if (result.issueItems && result.issueItems.length) {
                result.issueItems.map(i => {
                    let transaction = {
                        batchNumber: i.batchNumber,
                        itemName: i.itemName,
                        partnerName: i.partnerName,
                        journalNo: i.journalNo,
                        reference: i.reference,
                        journalTypeName: i.journalTypeName,
                        date: i.date,
                        transactionId: i.transactionId,
                        transferId: i.transferId,
                        qty: `${i.qty} ${unit}`,
                        netWeight: `${i.qty * result.netWeight} Kg`,
                        color: 'color-to',
                        link: this.getLink(i),
                        children: []
                    };
                    to.children.push(transaction);
                });
            }

            if (result.productionPlanIssues && result.productionPlanIssues.length) {

                result.productionPlanIssues.map(p => {
                    let issuePlan = {
                        batchNumber: result.batchNumber,
                        journalNo: p.productionPlanNo,
                        journalTypeName: 'ProductionPlan',
                        qty: `${p.issueQty} ${unit}`,
                        netWeight: `${p.issueQty * result.netWeight} Kg`,
                        color: 'color-to',
                        expanded: true,
                        children: []
                    };
                    to.children.push(issuePlan);

                    if (p.productionReceiptItems.length) {

                        let productionTo = {
                            journalTypeName: 'To',
                            expanded: true,
                            qty: p.receiptQty,
                            netWeight: '',
                            color: 'color-from',
                            bgColor: 'bg-white',
                            children: []
                        };

                        let netWeight = 0;

                        p.productionReceiptItems.map(i => {
                            let transaction = {
                                batchNumber: i.batchNumber,
                                itemName: i.itemName,
                                journalNo: i.journalNo,
                                reference: i.reference,
                                journalTypeName: 'Production', //i.journalTypeName,
                                date: i.date,
                                transactionId: i.transactionId,
                                transferId: i.transferId,
                                qty: i.unit ? `${i.qty} (${i.unit})` : i.qty,
                                netWeight: `${i.qty * i.netWeight} Kg`,
                                color: 'color-from',
                                bgColor: 'bg-white',
                                link: this.getLink(i),
                                children: [],
                                expanded: i.batchNumber != result.batchNumber,
                            };
                            productionTo.children.push(transaction);

                            if (i.batchNumber != result.batchNumber) {
                                transaction.children.push({
                                    batchNumber: i.batchNumber,
                                    color: 'color-more',
                                    bgColor: 'bg-white',
                                    traceMore: true
                                });
                            }

                            netWeight += i.qty * i.netWeight;
                        });

                        productionTo.netWeight = `${this.trimRoundValue(netWeight)} Kg`;
                        issuePlan.children.push(productionTo);
                    }
                    if (p.productionIssueItems.length) {

                        let productionFrom = {
                            journalTypeName: 'From',
                            expanded: true,
                            qty: `${p.issueQty} ${unit}`,
                            netWeight: `${p.issueQty * result.netWeight} Kg`,
                            color: 'color-to',
                            children: []
                        };

                        p.productionIssueItems.map(i => {
                            let transaction = {
                                batchNumber: i.batchNumber,
                                itemName: i.itemName,
                                journalNo: i.journalNo,
                                reference: i.reference,
                                journalTypeName: 'Production', //i.journalTypeName,
                                date: i.date,
                                transactionId: i.transactionId,
                                transferId: i.transferId,
                                qty: `${i.qty} ${unit}`,
                                netWeight: `${i.qty * result.netWeight} Kg`,
                                color: 'color-to',
                                link: this.getLink(i),
                                children: [],
                                expanded: true,
                            };

                            transaction.children.push({
                                model: i,
                                color: 'color-more',
                                bgColor: 'bg-white',
                                moreItems: true
                            });

                            productionFrom.children.push(transaction);
                        });

                        issuePlan.children.push(productionFrom);
                    }

                });

            }

        }

        if (this.hasColumn('from')) {
            let from = {
                journalTypeName: 'From',
                expanded: (result.receiptItems && result.receiptItems.length) || (result.productionPlanReceipts && result.productionPlanReceipts.length),
                qty: `${result.receiptQty} ${unit}`,
                netWeight: `${result.receiptQty * result.netWeight} Kg`,
                color: 'color-from',
                children: []
            };

            root.children.push(from);

            if (result.receiptItems && result.receiptItems.length) {
                result.receiptItems.map(i => {
                    let transaction = {
                        batchNumber: i.batchNumber,
                        itemName: i.itemName,
                        partnerName: i.partnerName,
                        journalNo: i.journalNo,
                        reference: i.reference,
                        journalTypeName: i.journalTypeName,
                        date: i.date,
                        transactionId: i.transactionId,
                        transferId: i.transferId,
                        qty: `${i.qty} ${unit}`,
                        netWeight: `${i.qty * result.netWeight} Kg`,
                        color: 'color-from',
                        link: this.getLink(i),
                        children: []
                    };
                    from.children.push(transaction);
                });
            }

            if (result.productionPlanReceipts && result.productionPlanReceipts.length) {

                result.productionPlanReceipts.map(p => {
                    let receiptPlan = {
                        batchNumber: result.batchNumber,
                        journalNo: p.productionPlanNo,
                        journalTypeName: 'ProductionPlan',
                        qty: `${p.receiptQty} ${unit}`,
                        netWeight: `${p.receiptQty * result.netWeight} Kg`,
                        color: 'color-from',
                        expanded: true,
                        children: []
                    };
                    from.children.push(receiptPlan);

                    if (p.productionReceiptItems.length) {
                        let productionTo = {
                            journalTypeName: 'To',
                            expanded: true,
                            qty: `${p.receiptQty} ${unit}`,
                            netWeight: `${p.receiptQty * result.netWeight} Kg`,
                            color: 'color-from',
                            children: []
                        };

                        p.productionReceiptItems.map(i => {
                            let transaction = {
                                batchNumber: i.batchNumber,
                                itemName: i.itemName,
                                journalNo: i.journalNo,
                                reference: i.reference,
                                journalTypeName: 'Production', //i.journalTypeName,
                                date: i.date,
                                transactionId: i.transactionId,
                                transferId: i.transferId,
                                qty: `${i.qty} ${unit}`,
                                netWeight: `${i.qty * result.netWeight} Kg`,
                                color: 'color-from',
                                link: this.getLink(i),
                                children: [],
                                expanded: true,
                            };

                            transaction.children.push({
                                model: i,
                                color: 'color-more',
                                bgColor: 'bg-white',
                                moreItems: true
                            });

                            productionTo.children.push(transaction);
                        });

                        receiptPlan.children.push(productionTo);
                    }
                    if (p.productionIssueItems.length) {

                        let productionFrom = {
                            journalTypeName: 'From',
                            expanded: true,
                            qty: p.issueQty,
                            netWeight: '',
                            color: 'color-to',
                            bgColor: 'bg-white',
                            children: []
                        };

                        let netWeight = 0;

                        p.productionIssueItems.map(i => {
                            let transaction = {
                                batchNumber: i.batchNumber,
                                itemName: i.itemName,
                                journalNo: i.journalNo,
                                reference: i.reference,
                                journalTypeName: 'Production', //i.journalTypeName,
                                date: i.date,
                                transactionId: i.transactionId,
                                transferId: i.transferId,
                                qty: i.unit ? `${i.qty} (${i.unit})` : i.qty,
                                netWeight: `${i.qty * i.netWeight} Kg`,
                                color: 'color-to',
                                bgColor: 'bg-white',
                                link: this.getLink(i),
                                children: [],
                                expanded: i.batchNumber != result.batchNumber,
                            };
                            productionFrom.children.push(transaction);

                            if (i.batchNumber != result.batchNumber) {
                                transaction.children.push({
                                    batchNumber: i.batchNumber,
                                    color: 'color-more',
                                    bgColor: 'bg-white',
                                    traceMore: true
                                });
                            }

                            netWeight += i.qty * i.netWeight;

                        });

                        productionFrom.netWeight = `${this.trimRoundValue(netWeight)} Kg`;
                        receiptPlan.children.push(productionFrom);
                    }

                });

            }
        }

    }

    getLink(input: BatchNoTraceabilityOutput) {

        if (input.productioinId && this.canViewProduction) return '/app/main/product-orders/detail/' + input.productioinId;
        if (input.transferId && this.canViewTransfer) return '/app/main/transfer-orders/detail/' + input.transferId;

        let url: string;

        switch (input.journalType) {
            case 2:// bill 
                if(this.canViewBill) url = "/app/main/bills/detail/";
                break;
            case 3:// item receipt purchase 
                if(this.canViewReceipt) url = "/app/main/item-receipts/detail/";
                break;
            case 5:// vendor credit 
                if (this.canViewBill) url = "/app/main/vendor-credits/detail/";
                break;
            case 6:// invoice
                if(this.canViewInvoice) url = "/app/main/invoices/detail/";
                break;
            case 7:// item issue sale
                if(this.canViewIssue) url = "/app/main/item-issues/detail/";
                break;
            case 8: // customer credit
                if (this.canViewInvoice) url = "/app/main/customers-credit/detail/";
                break;
            case 10://item receipt transfer
                if (this.canViewReceipt) url = "/app/main/item-receipt-transfers/detail/";
                break;
            case 11: // item receipt adjustment
                if (this.canViewReceipt) url = "/app/main/item-receipt-adjustments/detail/";
                break;
            case 12:// item receipt other
                if (this.canViewReceipt) url = "/app/main/item-receipt-others/detail/";
                break;
            case 13:// item receipt customer credit
                if (this.canViewInvoice) url = "/app/main/item-receipt-customer-credit/detail/";
                break;
            case 14:// item issue transfer
                if (this.canViewIssue) url = "/app/main/item-issue-transfers/detail/";
                break;
            case 15:// item issue adjustment
                if (this.canViewIssue) url = "/app/main/item-issue-adjustments/detail/";
                break;
            case 16:// item issue other 
                if (this.canViewIssue) url = "/app/main/item-issue-others/detail/";
                break;
            case 17://item issue vendor credit
                if (this.canViewIssue) url = "/app/main/item-issue-vendor-credit/detail/";
                break;
            case 22://item issue production
                if (this.canViewIssue) url = "/app/main/item-issue-productions/detail/";
                break;
            default://23 item receipt production
                if (this.canViewReceipt) url = "/app/main/item-receipt-productions/detail/";
                break;
        }

        return url + input.transactionId;
    }

    filterSubmit(params: any) {
        this.filter.filter = params.filter;
        this.templatePermission = params.templatePermission;
        this.reportFilter = params;
       
        this.mapColumns(params);
        
        if (params.isClickSubmit) {
            this.getList();
        }
    }

    mapColumns(params: any) {
        this.cols = [];
        if (params.reportTemplate) {//add header table
            params.columnInfo.map((t, index) => {
                if (t.visible) {
                    let copy = Object.assign({}, t);

                    this.cols.push(copy);
                }
            });
        }// sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
    }

    getList() {
        this.loading = true;
        this._reportService
            .getBatchNoTraceabilityReport(this.filter.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.mapData(result);
                this.display = false;
            });
    }

    traceMore(batchNo: string) {
        //this.filter.filter = batchNo;
        //this.getList();
        this.openInNewWindow(batchNo);
    }

    private toDocument(html: string): Document { return new DOMParser().parseFromString(html, "text/html"); }

    showPrint() {
        if (!this.data || !this.data.length) {
            this.message.error(this.l("RecordNotFound"));
            return;
        }

        let doc = this.toDocument("");
        doc.head.innerHTML = document.head.innerHTML;
        doc.body.innerHTML = document.body.innerHTML;

        let link = doc.head.querySelector('[href^="styles."]') as HTMLLinkElement;
        if (link) {
            link.setAttribute("href", this.appRootUrl() + link.getAttribute('href'));
        }

        let root = doc.querySelector('app-root');
        if (root) {
            let app = doc.querySelector('app-report-traceability');
            if (app) {
                let print = doc.getElementById('print');
                let btnEdit = doc.getElementById('btnEdit');
                if (btnEdit) btnEdit.remove();

                app.innerHTML = '';
                app.appendChild(print);
            }
            root.innerHTML = '';
            root.appendChild(app);
        }
        this.showPreview(doc.documentElement.outerHTML);
    }

    showPreview(htmlContent: string) {
        if (!htmlContent || htmlContent == "") return;

        var blob = new Blob([htmlContent], { type: 'text/html;charset=UTF-8' });
        var url = URL.createObjectURL(blob);
        var w = window.open(url);
        w.onload = e => { setTimeout(() => { w.print(); w.close(); }, 600) };
    }

    downloadImage() {
        if (!this.data || !this.data.length) {
            this.message.error("RecordNotFound");
            return;
        }

        this.loading = true;
        let node = document.getElementById('print-image');
        let downloadFileName = this.filter.filter + moment(new Date()).format("-YYMMDDHHmmss") + '.png';
        const self = this;
        htmlToImage.toPng(node)
            .then(function (dataUrl) {
                self.loading = false;
                var link = document.createElement('a');
                link.download = downloadFileName;
                link.href = dataUrl;
                link.click();
            })
            .catch(function (error) {
                console.error('oops, something went wrong!', error);
                self.loading = false;
            });
    }

    showMoreItems(model: BatchNoTraceabilityOutput) {

        let modalRef = this.modalService.show(
            FindMoreItemsComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    batchNoId: model.batchNoId,
                    transactionId: model.transactionId
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: MoreBatchNoOutput) => {
            this.openInNewWindow(r.batchNumber);
        });
    }

    openInNewWindow(batchNumber: string) {
        let url = '/app/main/reports/batch-no-traceability?filter=' + batchNumber
        window.open(url, '_blank');
    }

    public savePopup() {
        this.isCreate = false;
        this.saveTemplateModal.show(
            this.reportFilter.reportTemplate.templateName,
            this.reportFilter.reportTemplate.templateType,
            this.reportFilter.reportTemplate.permissionReadWrite,
            this.reportFilter.reportTemplate.memberGroupItemTamplate);
    }

    public saveNewPopup() {
        this.isCreate = true;
        this.saveTemplateModal.show(this.reportFilter.reportTemplate.templateName,
            this.reportFilter.reportTemplate.templateType,
            this.reportFilter.reportTemplate.permissionReadWrite,
            this.reportFilter.reportTemplate.memberGroupItemTamplate);
    }

    public saveTemplatePopup(params) {
        this.templateName = params.templateName;
        this.viewType = params.view;
        this.permissionReadWrite = params.permissionReadWrite;
        this.itemListUserOrUserGroup = params.itemsList;
        if (this.isCreate) {
            this.saveNewTemplate();
        } else {//update
            this.saveTemplate();
        }
    }


    private saveTemplate() {
        let inputUpdate = new UpdateTemplate();
        inputUpdate.id = this.templateId;
        inputUpdate.templateName = this.templateName;
        inputUpdate.templateType = this.viewType;
        inputUpdate.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        inputUpdate.permissionReadWrite = this.permissionReadWrite;
        inputUpdate.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        inputUpdate.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "InvoiceType") {
                value = this.reportFilter.billType ? this.reportFilter.billType : "";
            }
            else if (t.columnName == "OrderApply") {
                value = this.reportFilter.orderApply ? this.reportFilter.orderApply : "";
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "Customer") {
                value = this.reportFilter.customerList ? this.reportFilter.customerList.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "SaleType") {
                value = this.reportFilter.transactionSaleTypes ? this.reportFilter.transactionSaleTypes.toString() : "";
            }
            else if (t.columnName == "CustomerType" || t.columnName == "CustomerTypeName") {
                value = this.reportFilter.customerTypes ? this.reportFilter.customerTypes.toString() : "";
            }
            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
            }
            else if (t.filterType == 13) {//which mean for item properties
                value = t.filterValue ? t.filterValue.toString() : "";
            }

            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                defaultValueId: t.defaultValueId,
                filterType: t.filterType,
                sortOrder: t.sortOrder,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
            });
        });
        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._25;//set default 6 which mean for inventory
        this.loading = true;
        inputUpdate.columns = this.reportFilter.columnInfo.map(t => {
            // replace value of sort order or title
            let columnTitle = t.columnTitle;
            let sortOrder = t.sortOrder;
            let columnLength = t.columnLength;
            let index = this.cols.findIndex(i => t.columnName == i.columnName);
            if (index >= 0) {
                columnTitle = this.cols[index].columnTitle;
                sortOrder = this.cols[index].sortOrder;
                columnLength = this.cols[index].columnLength;
            }
            return GetColumnTemplateOutput.fromJS({
                columnName: t.columnName,
                columnTitle: columnTitle,
                sortOrder: sortOrder,
                visible: t.visible,
                allowGroupby: t.allowGroupby,
                columnLength: columnLength,
                columnType: t.columnType,
                allowFunction: t.allowFunction,
                columnId: t.id,
                isDisplay: t.isDisplay,
                allowFilter: t.allowFilter,
                disableDefault: t.disableDefault,
            });
        });
        this._reportTemplate.update(inputUpdate)
            .pipe(finalize(() => this.loading = false)).subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.filterSaction.setReportDefaultValue(result);
            });
    }

    private saveNewTemplate() {
        this.createOrUpdateCache.templateName = this.templateName;
        this.createOrUpdateCache.templateType = this.viewType;
        this.createOrUpdateCache.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.createOrUpdateCache.reportCategory = 3;
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }

            else if (t.columnName == "InvoiceType") {
                value = this.reportFilter.billType ? this.reportFilter.billType : "";
            }
            else if (t.columnName == "OrderApply") {
                value = this.reportFilter.orderApply ? this.reportFilter.orderApply : "";
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "Customer") {
                value = this.reportFilter.customerList ? this.reportFilter.customerList.toString() : "";
            }
            else if (t.columnName == "Item") {
                value = this.reportFilter.ItemList ? this.reportFilter.ItemList.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter ? this.reportFilter.filter : null;
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "SaleType") {
                value = this.reportFilter.transactionSaleTypes ? this.reportFilter.transactionSaleTypes.toString() : "";
            }
            else if (t.columnName == "CustomerType") {
                value = this.reportFilter.customerTypes ? this.reportFilter.customerTypes.toString() : "";
            }
            else if (t.columnName == "Currency") {
                value = this.reportFilter.currency ? this.reportFilter.currency.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
            }
            else if (t.filterType == 13) {//which mean for item properties
                value = t.filterValue ? t.filterValue.toString() : "";
            }

            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                sortOrder: t.sortOrder,
                defaultValueId: t.defaultValueId,
                filterType: t.filterType,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,

            });
        });
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._25;//set default 6 which mean for balance sheet
        this.loading = true;
        this.createOrUpdateCache.columns = this.reportFilter.columnInfo.map(t => {
            // replace value of sort order or title
            let columnTitle = t.columnTitle;
            let sortOrder = t.sortOrder;
            let columnLength = t.columnLength;
            let index = this.cols.findIndex(i => t.columnName == i.columnName);
            if (index >= 0) {
                columnTitle = this.cols[index].columnTitle;
                sortOrder = this.cols[index].sortOrder;
                columnLength = this.cols[index].columnLength;
            }
            return GetColumnTemplateOutput.fromJS({
                columnName: t.columnName,
                columnTitle: columnTitle,
                sortOrder: sortOrder,
                visible: t.visible,
                allowGroupby: t.allowGroupby,
                columnLength: columnLength,
                columnType: t.columnType,
                allowFunction: t.allowFunction,
                columnId: t.id,
                isDisplay: t.isDisplay,
                allowFilter: t.allowFilter,
                disableDefault: t.disableDefault,
            });
        });
        this._reportTemplate.create(this.createOrUpdateCache)
            .pipe(finalize(() => this.loading = false)).subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.templateId = result.id;
                this.filterSaction.setReportDefaultValue(result);
            });
    }

    public deleteTemplate() {
        console.log(this.reportFilter.reportTemplate);
        this.message.confirm(
            this.l('DeleteWarningMessage', this.reportFilter.reportTemplate.templateName),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.loading = true;
                    this._reportTemplate.delete(this.templateId)
                        .pipe(finalize(() => this.loading = false)).subscribe((result) => {
                            this.notify.info(this.l('SavedSuccessfully'));
                            this._router.navigateByUrl('/app/main/reports');
                        });
                }
            }
        );
    }

    showFindBatchNo() {
        let modalRef = this.modalService.show(
            FindBatchNoSaleComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: FindBatchNoTraceabilityOutput) => {
            this.filterSaction.model.filter = r.batchNumber;
            this.filterSaction.filterSubmit(true);
        });
    }
}
