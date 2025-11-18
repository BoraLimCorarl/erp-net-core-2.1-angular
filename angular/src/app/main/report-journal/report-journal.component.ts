import { Component, OnInit, Injector, ViewChild, ChangeDetectorRef, AfterContentChecked, AfterViewInit, ViewEncapsulation, HostListener, TemplateRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import {
    UpdateAccount, JournalType, GeneralJournalServiceProxy,
    ReportTemplateServiceProxy, CreateTemplate, CreateTemplateReportType,
    GetFilterTemplateOutput, GetColumnTemplateOutput, ReportTemplateOutput, JournalExportReportInput,
    ReportOutput, JournalType9, UpdateTemplate, UpdateTemplateReportType, ReportAccountingServiceProxy,
    PagedResultWithTotalColuumnsDtoOfJournalReportOutput, CreateOrUpdateMemberGroupItemTamplate, UpdateJournalCreationTimeIndex, CheckCalculationServiceProxy, CheckCalculationInput,
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { ChartAccountComboComponent, ChartAccountCombo } from './../shared/chart-account-combo.component';
import * as _ from 'lodash';
import { finalize} from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { ActivatedRoute, Router } from '@angular/router';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';
import { LazyLoadEvent } from 'primeng/api';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { ChangeDateJournalModalComponent } from '../inventory-transactions/change-date-journal-modal.component';
import { ChangeLocationClassCurrencyModalComponent } from './change-location-class-currency-modal.component';

@Component({
    selector: 'app-report-journal',
    templateUrl: './report-journal.component.html',
    styleUrls: ['./report-journal.component.css'],
    animations: [appModuleAnimation()],
})
export class ReportJournalComponent extends AppComponentBase implements OnInit, AfterContentChecked {
    display: boolean;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    cacheName = "journal-report";
    groupItem: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    isShowActiveStatus: boolean = false;
    disableToDate: boolean = true;
    displayJournalType: boolean = true;
    disableAccount: boolean = true;
    creationTimeIndex: number;
    disabled: boolean = false;
    selectDefaultDateName: string = "thisMonth";
    totalDebit: number;
    totalCredit: number;
    chartOfAccountObj: ChartAccountCombo;
    inputUpdateJournalDate: UpdateJournalCreationTimeIndex;
    rowIndex: number;
    id: string;
    account: any;
    subIndex: number;
    journalType2: JournalType9[];
    journalType: JournalType[];
    input: UpdateAccount;
    filter: JournalExportReportInput;
    model: PagedResultWithTotalColuumnsDtoOfJournalReportOutput;
    isLoading: boolean;
    isCreateUpdate: boolean = false;
    rows = [];
    cols: Array<any> = [];
    defaultVirtualScroll = 39;
    createOrUpdateCache: CreateTemplate;
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.report.generalJournal.update);
    canEditDate : boolean = this.permission.isGranted(PermissionName.tenant.changeJournalDate);
    
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.generalJournal.exportExcel);
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.generalJournal.exportPdf);

    canViewProduction: boolean = this.isGranted(PermissionName.tenant.Productions.productionOrder.getDetail);
    canViewTransfer: boolean = this.isGranted(PermissionName.tenant.inventory.transferOrder.detail);
    canViewBankTransfer: boolean = this.isGranted(PermissionName.tenant.bank.bankTransfer.getDetail);
    canViewIssue: boolean = this.isGranted(PermissionName.tenant.inventory.inventoryTransaction.getDetail) || this.isGranted(PermissionName.tenant.customers.itemIssue.detail);
    canViewReceipt: boolean = this.isGranted(PermissionName.tenant.inventory.inventoryTransaction.getDetail) || this.isGranted(PermissionName.tenant.vendors.itemReceipt.detail);
    canViewBill: boolean = this.isGranted(PermissionName.tenant.vendors.bill.detail);
    canViewInvoice: boolean = this.isGranted(PermissionName.tenant.customers.invoice.detail);
    canViewDeposit: boolean = this.isGranted(PermissionName.tenant.bank.deposit.detail);
    canViewWithdraw: boolean = this.isGranted(PermissionName.tenant.bank.withdraw.detail);
    canViewPayBill: boolean = this.isGranted(PermissionName.tenant.vendors.payBill.detail);
    canViewReceivePayment: boolean = this.isGranted(PermissionName.tenant.customers.receivePayment.detail);
    canViewJournal: boolean = this.isGranted(PermissionName.tenant.accounting.generalJournal.getDetail);

    reportFilter: IOptionFilter;
    isAsOf: boolean;
    isHasSumFooter: boolean;
    tableWidth: number;
    totalFullWidth: number;
    modalRef: BsModalRef;
    reportTemplate: ReportTemplateOutput;
    hasGroupBy: string;
    totalCount: number =0;
    editTitleHeader: boolean;
    roundDigit: number;
    templateId: number;
    isCreate: boolean;
    templateName: any;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    viewType: any;
    nextItems = [];
    sidebar: number;
    accountId: any;
    constructor(injector: Injector,
        private _reportService: ReportAccountingServiceProxy,
        private _journalService: GeneralJournalServiceProxy,
        private _checkCalculationService: CheckCalculationServiceProxy,
        private titleService: Title,
        private _route: ActivatedRoute,
        private _router: Router,
        private modalService: BsModalService,
        private _reportTemplate: ReportTemplateServiceProxy,
        private cdref: ChangeDetectorRef
    ) {
        super(injector); 
        this.titleService.setTitle(this.l("JournalReport") + this.corarlApp);
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.setMinHeightTable();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
    }

    public ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    public openModal(template: TemplateRef<any>, params: any) {
        this.inputUpdateJournalDate = new UpdateJournalCreationTimeIndex();
        
        this.inputUpdateJournalDate.id = params.journalId;
        this.inputUpdateJournalDate.creationTimeIndex = params.creationTimeIndex;
        this.creationTimeIndex = params.creationTimeIndex;
        this.modalRef = this.modalService.show(template);
    }

    public openModalAccount(template: TemplateRef<any>, params: any, index: number) {
        this.rowIndex = index;
        this.chartOfAccountObj = {
            accountCode: params.account ? params.account.accountCode : "",
            accountName: params.account ? params.account.accountName : "",
            id: params.accountId,
            item: params.account
        };
        this.accountId = params.accountId;
        this.id = params.id;

        this.modalRef = this.modalService.show(template);
    }

    // Functionality for save account 
    public saveCreationTimeIndex() {
        this.disabled = true;
        this.inputUpdateJournalDate.creationTimeIndex = this.creationTimeIndex;
        this._journalService.updateJournalCreationTimeIndex(this.inputUpdateJournalDate)
            .pipe(finalize(() => this.disabled = false))
            .subscribe(x => {
                this.modalRef.hide();
                this.notify.info(this.l('SavedSuccessfully'));
                //this.getList();
            });
    }

    public ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.createOrUpdateCache = new CreateTemplate();
        this.input = new UpdateAccount();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.filter = new JournalExportReportInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.journalType = new Array<JournalType>();
        this.filter.fromDate = moment().startOf("month");
        this.filter.toDate = moment().endOf("month");
        this.model = new PagedResultWithTotalColuumnsDtoOfJournalReportOutput();
        this.model.totalResult = {};
        this.model.items = [];
        this.model.totalCount = 0;
        this.reportTemplate = new ReportTemplateOutput();
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        } 
    }

    //public loadDataOnScroll(event: LazyLoadEvent) {
    //    if (this.model.totalCount != this.model.items.length && event.first != 0) {
    //        this.loadMore();
    //    }
    //}

    public getList(): void {
        this.isLoading = true;
        this.filter.skipCount = 0;
        this._reportService.getListJournalReport(
            false,
            this.filter.columnNamesToSum,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.chartOfAccounts,
            this.filter.users,
            this.journalType,
            this.filter.locations,
            this.filter.accountTypes,
            false,
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        ).pipe(finalize(() => this.isLoading = false)).subscribe(x => {
            this.totalCredit = 0;
            this.totalDebit = 0;
            this.model = x;
            this.roundDigit = x.items.length > 0 ? x.items[0].roundingDigit : null;
            this.nextItems = x.items;
            this.groupItem = [];
            this.groupBy();
            this.display = false;

            this.bindVirtulaScrollEvent(x.totalCount);
        })
    }

    onVirtulaScroll(e: any) {
        this.loadMore();
    }

    public filterSubmit(params: FilterOption) {
        this.setDefaultValue(params);

        if (params.isClickSubmit) {

            if (this.enableAutoCalculationFeature) {
                let checkInput = new CheckCalculationInput();
                checkInput.fromDate = this.filter.fromDate;
                checkInput.toDate = this.filter.toDate;

                this.isLoading = true;
                this._checkCalculationService.checkAndCalculate(checkInput)
                    .pipe(finalize(() => this.isLoading = false))
                    .subscribe(checkResult => {
                        if (checkResult) {
                            this.getList();
                        }
                    });
            }
            else {
                this.getList();
            }
            
        } else {
            this.groupBy();
        }
    }

    private setDefaultValue(params: FilterOption) {
        this.filter.chartOfAccounts = params.inventoryAccount;
        this.filter.accountTypes = params.accountTypes;
        this.filter.fromDate = !params.fromDate ? undefined : moment(params.fromDate);
        this.journalType = params.journalType;
        this.filter.users = params.users;
        this.journalType2 = params.journalType;
        this.filter.filter = params.filter;
        this.filter.toDate = moment(params.toDate);
        this.filter.locations = params.locations;
        this.templatePermission = params.templatePermission;
        this.isAsOf = !params.fromDate || (moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD"));
        if (this.isAsOf) this.filter.fromDate = undefined;

        this.reportFilter = params;
        this.cols = [];
        this.totalFullWidth = 0;
        this.tableWidth = 0;
        this.isHasSumFooter = false;
        this.filter.columnNamesToSum = [];
        if (params.reportTemplate) {//add header table
            let totalLength = params.columnInfo.length - 2;//get total of substract u index total total of width
            params.columnInfo.map((t, index) => {
                if (t.visible) {
                    let copy = Object.assign({}, t);
                   
                    this.cols.push(copy);
                    this.totalFullWidth += copy.columnLength;
                    this.tableWidth += copy.columnLength;
                }
                if (t.allowFunction && t.visible) {
                    this.isHasSumFooter = true;
                    this.filter.columnNamesToSum.push(t.columnName);
                }
            });
        }
        // sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
    }

    // Functionality for sort order header
    public colReorder($event?: any) {
        let count = 0;
        // reorder sortOrder of header table
        $event.columns.map(t => {
            this.cols[count].sortOrder = count;
            count++;
        });
    }
    // Functionality for col resize
    public colResize($event?: any) {
        this.cols[$event.element.cellIndex].columnLength += $event.delta;
        if (this.cols[$event.element.cellIndex].columnLength < 50) {//validate cannot allow smaller than 100 width too small otherwise crush style
            this.cols[$event.element.cellIndex].columnLength = 50;
        }
        this.setMinHeightTable();
    }

    getLink(input: any) {

        if (input.productionId && this.canViewProduction) {
            window.open('/app/main/product-orders/detail/' + input.productionId, '_blank');
            return;
        }
        if (input.transferId && this.canViewTransfer) {
            window.open('/app/main/transfer-orders/detail/' + input.transferId, '_blank');
            return;
        }
        if (input.bankTransferId && this.canViewBankTransfer) {
            window.open('/app/main/bank-transfers/detail/' + input.bankTransferId, '_blank');
            return;
        }

        let url: string;

        switch (input.journalCode) {
            case 1://general journal
                if(this.canViewJournal) url = "/app/main/general-journal/detail/";
                break;
            case 2:// bill 
                if (this.canViewBill) url = "/app/main/bills/detail/";
                break;
            case 3:// item receipt purchase 
                if (this.canViewReceipt) url = "/app/main/item-receipts/detail/";
                break;
            case 4://paybill 
                if(this.canViewPayBill) url = "/app/main/pay-bills/detail/";
                break;
            case 5:// vendor credit 
                if (this.canViewBill) url = "/app/main/vendor-credits/detail/";
                break;
            case 6:// invoice
                if (this.canViewInvoice) url = "/app/main/invoices/detail/";
                break;
            case 7:// item issue sale
                if (this.canViewIssue) url = "/app/main/item-issues/detail/";
                break;
            case 8: // customer credit
                if (this.canViewInvoice) url = "/app/main/customers-credit/detail/";
                break;
            case 9:// receive payment
                if(this.canViewReceivePayment) url = "/app/main/receive-payments/detail/";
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
            case 18:// item issue physical count
                if(this.canViewIssue) url = "/app/main/physical-count/detail/";
                break;
            case 19://item receipt physical count
                if(this.canViewReceipt) url = "/app/main/physical-count/detail/";
                break;
            case 20://withdraw
                if(this.canViewWithdraw) url = "/app/main/bank-transactions/withdraw/detail/";
                break;
            case 21://deposit
                if(this.canViewDeposit) url = "/app/main/bank-transactions/deposit/detail/";
                break;
            case 22://item issue production
                if (this.canViewIssue) url = "/app/main/item-issue-productions/detail/";
                break;
            default://23 item receipt production
                if (this.canViewReceipt) url = "/app/main/item-receipt-productions/detail/";
                break;
        }

        if (url) window.open(url + input.transactionId, '_blank');
    }


    private groupBy(): void {
        this.hasGroupBy = this.reportFilter.groupBy;
        

        let rowIndex = this.filter.skipCount;
        this.nextItems.map(x => {
            rowIndex = rowIndex + 1
            let obj = {
                index: rowIndex,
                creationTime: x.creationTime,
                creationTimeIndex: x.creationTimeIndex,
                date: x.date,
                //credit: x.credit,
                //debit: x.debit,
                //id: x.id,
                journalId: x.id,
                classId:x.classId,
                locationId:x.locationId,
                currencyId:x.currencyId,
                journalCode: x.journalCode,
                journalNo: x.journalNo,
                journalType: x.journalType,
                memo: x.memo,
                roundingDigit: x.roundingDigit,
                status: x.status,
                totalCredit: x.totalCredit,
                totalDebit: x.totalDebit,
                user: x.user,
                location: x.location,
                currency: x.currency,
                class: x.class,
                transferId: x.transferId,
                productionId: x.productionId,
                bankTransferId: x.bankTransferId,
                transactionId: x.transactionId,
                //location: x.location,
                //partner: x.partner,
                //itemName: x.itemName,
                rowSpan: x.journalItems.length + 1,
                header: true,
                //take first row
                id: x.journalItems[0].id,
                account: x.journalItems[0].account,
                accountId: x.journalItems[0].accountId,
                credit: x.journalItems[0].credit,
                debit: x.journalItems[0].debit,
                description: x.journalItems[0].description
            };
            this.groupItem.push(obj);

            x.journalItems.map((s, index) => {
                if (index >= 1) {
                    let objInner = {
                        account: s.account,
                        accountId: s.accountId,
                        creationTime: s.creationTime,
                        credit: s.credit,
                        debit: s.debit,
                        description: s.description,
                        id: s.id,
                        journalCode: index == 1 ? x.journalCode : null,//write second element 
                        body: true
                    };
                    this.groupItem.push(objInner);
                }
            });
            let objSub = {
                //creationTime: x.creationTime,
                //creationTimeIndex: x.creationTimeIndex,
                //credit: x.credit,
                //date: x.date,
                //debit: x.debit,
                //id: x.id,
                //journalCode: x.journalCode,
                //journalNo: x.journalNo,
                //journalType: x.journalType,
                //memo: x.memo,
                roundingDigit: x.roundingDigit,
                status: x.status,
                credit: x.totalCredit,
                debit: x.totalDebit,
                footer: true
                //user: x.user
            };
            this.groupItem.push(objSub);
            
        });
        //this.groupItem = groupItem;
        if (this.model.totalCount > this.model.items.length) {
            this.totalCount = this.groupItem.length + 1;// take to have event fire when scroll to the end
        } else {
            this.totalCount = this.model.items.length;
        }
        this.setMinHeightTable();
    }

    public loadMore() {
        this.filter.skipCount = this.model.items.length;
        this.isLoading = true;
        this._reportService.getListJournalReport(
            true,
            this.filter.columnNamesToSum,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.chartOfAccounts,
            this.filter.users,
            this.journalType,
            this.filter.locations,
            this.filter.accountTypes,
            false,
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        ).pipe(finalize(() => this.isLoading = false)).subscribe(x => {
            this.nextItems = x.items;
            this.model.items = this.model.items.concat(x.items);
            
            this.groupBy();
        })
    }

    public selectedChange(params) {
        this.account = params ? params.item : null;
    }

    //public edit(index: number, subIndex: number, params: JournalItemDetailOutput, id: string) {
    //    this.rowIndex = index;
    //    this.id = id;
    //    this.subIndex = subIndex;
    //    this.chartOfAccountObj = {
    //        accountCode: params.account ? params.account.accountCode : "",
    //        accountName: params.account ? params.account.accountName : "",
    //        id: params.accountId,
    //        item: params.account
    //    };

    //    setTimeout(() => {
    //        this.chartOfAccount.addAccount(this.chartOfAccountObj);
    //    }, 1000);
        
    //}

    // Functionality for save account 
    public save() {
        this.input.accountId = this.accountId;
        this.input.id = this.id;
        this.disabled = true;
        this._journalService.updateAccount(this.input)
            .pipe(finalize(() => this.disabled = false)).subscribe(x => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.groupItem[this.rowIndex].account = this.account;
                this.groupItem[this.rowIndex].accountId = this.accountId;
                this.modalRef.hide();

            });
    }

    public getAccountId(id: string) {
        this.accountId = id;//assign new id 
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
        this.saveTemplateModal.show(
            this.reportFilter.reportTemplate.templateName,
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
            if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
            }
            else if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                sortOrder: t.sortOrder,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
            });
        });
        inputUpdate.groupby = this.reportFilter.groupBy;
        inputUpdate.reportType = UpdateTemplateReportType._1;//set default 1 which mean for journal
        this.isLoading = true;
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
            .pipe(finalize(() => this.isLoading = false)).subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.filterSaction.setReportDefaultValue(result);
            });
    }

    private saveNewTemplate() {
        this.createOrUpdateCache.templateName = this.templateName;
        this.createOrUpdateCache.templateType = this.viewType;
        this.createOrUpdateCache.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
            }
            else if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            return GetFilterTemplateOutput.fromJS({
                filterId: t.id,
                filterName: t.columnName,
                filterValue: value,
                isActive: true,
                visible: t.visible,
                sortOrder: t.sortOrder,
                allowShowHideFilter: t.allowShowHideFilter,
                showHideFilter: t.showHideFilter,
            });
        });
        this.createOrUpdateCache.groupby = this.reportFilter.groupBy;
        this.createOrUpdateCache.reportType = CreateTemplateReportType._1;//set default 1 which mean for journal
        this.isLoading = true;
        this.createOrUpdateCache.reportCategory = 4;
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
            .pipe(finalize(() => this.isLoading = false)).subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.templateId = result.id;
                this.filterSaction.setReportDefaultValue(result);
            });
    }

    public deleteTemplate() {

        this.message.confirm(
            this.l('DeleteWarningMessage', this.reportFilter.reportTemplate.templateName),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.isLoading = true;
                    this._reportTemplate.delete(this.templateId)
                        .pipe(finalize(() => this.isLoading = false)).subscribe((result) => {
                            this.notify.info(this.l('SavedSuccessfully'));
                            this._router.navigateByUrl('/app/main/reports');
                        });
                }
            }
        );
    }

    public exportExcel() {
        this.isLoading = true;
        this.filter.reportOutput = new ReportOutput();
        this.filter.journalType = this.journalType2;
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.columnLength = this.cols[colIndex].columnLength;
                x.columnTitle = this.cols[colIndex].columnTitle;
                x.sortOrder = this.cols[colIndex].sortOrder;
            }
        });
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = this.filter.fromDate ? moment(this.toUTCDate(new Date(this.filter.fromDate.toString()))) : undefined;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelJournalReport(this.filter)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPdf() {
        this.isLoading = true;
        this.filter.reportOutput = new ReportOutput();
        this.filter.journalType = this.journalType2;
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.columnLength = this.cols[colIndex].columnLength;
                x.columnTitle = this.cols[colIndex].columnTitle;
                x.sortOrder = this.cols[colIndex].sortOrder;
            }
        });
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.fromDate = this.filter.fromDate ? moment(this.toUTCDate(new Date(this.filter.fromDate.toString()))) : undefined;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPDFJournalReport(this.filter)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    showChangeDate(journalId: any, date :any): void {
        let modalRef = this.modalService.show(
            ChangeDateJournalModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md',
                initialState: {
                    journalId: journalId,
                    date : this.toLocalDate(date),
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
            //this.getList();
        });
    }


    showChangeLocation(journalId: any,locationId : any): void {
        let modalRef = this.modalService.show(
            ChangeLocationClassCurrencyModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md',
                initialState: {
                    journalId: journalId,
                    isLocation : true,
                    isCurrency: false,
                    isClass: false,                
                    locationId: locationId,
                  
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
            //this.getList();
        });
    }

    showChangeClass(journalId: any,classId :any): void {
        let modalRef = this.modalService.show(
            ChangeLocationClassCurrencyModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md',
                initialState: {
                    journalId: journalId,
                    isLocation : false,
                    isCurrency: false,
                    isClass: true,
                    classId: classId,
                    
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
            //this.getList();
        });
    }

    showChangeCurrency(journalId: any,currencyId :any): void {
        let modalRef = this.modalService.show(
            ChangeLocationClassCurrencyModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md',
                initialState: {
                    journalId: journalId,
                    isLocation : false,
                    isCurrency: true,
                    isClass: false,
                    currencyId : currencyId,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((r) => {
            //this.getList();
        });
    }
   

}
