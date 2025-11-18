import {
    Component, OnInit, Injector, ViewChild,
    AfterContentChecked, ChangeDetectorRef, AfterViewInit, HostListener
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FilterOption, FilterSactionComponent, IOptionFilter } from './../shared/filter-saction.component';
import {
    ReportTemplateServiceProxy, ReportOutput, GetFilterTemplateOutput, GetColumnTemplateOutput, CreateTemplate,
    CreateTemplateReportType, UpdateTemplate, UpdateTemplateReportType, ReportAccountingServiceProxy,
    LedgerExportReportInput, PagedResultWithTotalColuumnsDtoOfAccountTransactionOutput, CreateOrUpdateMemberGroupItemTamplate, JournalType2, CheckCalculationServiceProxy, CheckCalculationInput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { ChartAccountComboComponent, ChartAccountCombo } from './../shared/chart-account-combo.component';
import { Title } from '@angular/platform-browser';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { Router, ActivatedRoute } from '@angular/router';
import { SaveTemplateComponent } from '../reports/save-template/save-template.component';
import { LazyLoadEvent } from 'primeng/api';

@Component({
    selector: 'app-report-ledger',
    templateUrl: './report-ledger.component.html',
    animations: [appModuleAnimation()],
    styles: [`
        .loading-text {
            display: block;
            background-color: #f1f1f1;
            min-height: 19px;
            animation: pulse 1s infinite ease-in-out;
            text-indent: -99999px;
            overflow: hidden;
        }
    `]
})
export class ReportLedgerComponent extends AppComponentBase implements OnInit, AfterContentChecked, AfterViewInit {
    editTitleHeader: boolean;
    @ViewChild('saveTemplate') saveTemplateModal: SaveTemplateComponent;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateTemplate;
    cacheName = "ledger-report2";
    groupItem: Array<any> = [];
    reportFilter: IOptionFilter;
    cols: Array<any> = [];
    companyName: string = this.appSession.tenant.name;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    displayStatus: boolean = true;
    displayDateFilter: boolean = true;
    disableFromDate: boolean = true;
    canExportPdf: boolean = this.permission.isGranted(PermissionName.tenant.report.ledger.exportPdf);
    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.report.ledger.exportExcel);
    loading: boolean;
    filter: LedgerExportReportInput;
    model: PagedResultWithTotalColuumnsDtoOfAccountTransactionOutput;
    rowIndex: number;
    subIndex: number;
    totalCredit: number = 0;
    totalDebit: number = 0;
    totalBalance: number = 0;
    screenWidth: number;
    chartOfAccountObj: ChartAccountCombo;
    totalFullWidth: number;
    tableWidth: number;
    hasGroupBy: string;
    isHasSumFooter: boolean;
    roundDigit: number;
    journalType: JournalType2[];
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.report.create);
    canUpdate: boolean = this.permission.isGranted(PermissionName.tenant.report.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.report.delete);
    templateId: number;
    isCreate: boolean;
    templateName: string;
    defaultVirtualScroll = 59;
    viewType: any;
    permissionReadWrite: number;
    templatePermission: boolean;
    itemListUserOrUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    accountIdParam: any;
    selectDefaultDateName: string;
    isFilterByAuto: boolean;
    isCreateUpdate: boolean = false;
    isUpdateDate: boolean;
    display: boolean;
    sidebar: number;
    totalCount: number = 0;
    isAsOf: boolean;
    constructor(injector: Injector,
        private _reportService: ReportAccountingServiceProxy,
        private _checkCalculationService: CheckCalculationServiceProxy,
        private titleService: Title,
        private _reportTemplate: ReportTemplateServiceProxy,
        private _route: ActivatedRoute,
        private _router: Router,
        private cdref: ChangeDetectorRef
    ) {
        super(injector);
        this.titleService.setTitle(this.l("LedgerReport") + this.corarlApp);
        this.selectDefaultDateName = this._route.snapshot.queryParams.date;
        this.accountIdParam = this._route.snapshot.queryParams.accountId;



        if (this.accountIdParam || this.selectDefaultDateName) {
            this.isUpdateDate = true;
        }
    }

    ngAfterViewInit(): void {

        this.filterSaction.model.relatedAccountTypes = this._route.snapshot.queryParams.relatedAccountTypes instanceof Array
            ? this._route.snapshot.queryParams.relatedAccountTypes : this._route.snapshot.queryParams.relatedAccountTypes ?
                [this._route.snapshot.queryParams.relatedAccountTypes] : [];

        this.filterSaction.model.relatedAccounts = this._route.snapshot.queryParams.relatedAccounts instanceof Array
            ? this._route.snapshot.queryParams.relatedAccounts : this._route.snapshot.queryParams.relatedAccounts ?
                [this._route.snapshot.queryParams.relatedAccounts] : [];

        this.filterSaction.model.inventoryAccount = this.accountIdParam instanceof Array ? this.accountIdParam : this.accountIdParam ? [this.accountIdParam] : [];
        this.filterSaction.model.locations = this._route.snapshot.queryParams.locations instanceof Array
            ? this._route.snapshot.queryParams.locations : this._route.snapshot.queryParams.locations ?
                [this._route.snapshot.queryParams.locations] : [];

        this.filterSaction.selectDefaultDateName = this.selectDefaultDateName;
        if (this.selectDefaultDateName) {
            this.filterSaction.model.fromDate = new Date(Number(this._route.snapshot.queryParams.fromDate));
            this.filterSaction.model.toDate = new Date(Number(this._route.snapshot.queryParams.toDate));
            this.filterSaction.model.isReplaceValue = true;
        }
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.createOrUpdateCache = new CreateTemplate();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.filter = new LedgerExportReportInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.model = new PagedResultWithTotalColuumnsDtoOfAccountTransactionOutput();
        this.model.items = [];
        this.model.totalCount = 0;
        this.model.totalResult = {};
        this.templateId = this._route.snapshot.queryParams.id;
        if (this.canCreate == true || this.canUpdate == true) {
            this.isCreateUpdate = true;
        }
    }

    getList(): void {
        this.loading = true;
        this.filter.skipCount = 0;
        this._reportService.getListLedgerReport(            
            false,
            this.filter.columnNamesToSum,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.chartOfAccounts,
            this.filter.accountType,
            this.filter.users,
            this.journalType,
            this.filter.locations,
            true,
            this.filter.groupBy,
            this.filter.relatedAccountTypes,
            this.filter.relatedAccounts,
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.groupBy();
            this.display = false;
            this.bindVirtulaScrollEvent(x.totalCount);
        });
    }

    onVirtulaScroll(e: any) {
        this.loadMore();
    }

    loadMore() {
        this.filter.skipCount = this.model.items.length;
        this.loading = true;
        this._reportService.getListLedgerReport(            
            true,
            this.filter.columnNamesToSum,
            this.filter.fromDate,
            this.filter.toDate,
            this.filter.chartOfAccounts,
            this.filter.accountType,
            this.filter.users,
            this.journalType,
            this.filter.locations,
            true,
            this.filter.groupBy,
            this.filter.relatedAccountTypes,
            this.filter.relatedAccounts,
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            //this.model.totalCount = x.totalCount;
            this.model.items = this.model.items.concat(x.items);
            this.groupBy();
        });
    }

    //public loadDataOnScroll(event: LazyLoadEvent) {

    //    if (this.model.totalCount != this.model.items.length && event.first != 0) {
    //        this.loadMore();
    //    }
    //}


    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeight;
        this.setMinHeightTable();
    }

    linkDetail(type: number, id: string) {
        let url;
        switch (type) {
            case 1://general journal
                url = "/app/main/general-journal/detail/";
                break;
            case 2:// bill 
                url = "/app/main/bills/detail/";
                break;
            case 3:// item receipt purchase 
                url = "/app/main/item-receipts/detail/";
                break;
            case 4://paybill 
                url = "/app/main/pay-bills/detail/";
                break;
            case 5:// vendor credit 
                url = "/app/main/vendor-credits/detail/";
                break;
            case 6:// invoice
                url = "/app/main/invoices/detail/";
                break;
            case 7:// item issue sale
                url = "/app/main/item-issues/detail/";
                break;
            case 8: // customer credit
                url = "/app/main/customers-credit/detail/";
                break;
            case 9:// receive payment
                url = "/app/main/receive-payments/detail/";
                break;
            case 10://item receipt transfer
                url = "/app/main/item-receipt-transfers/detail/";
                break;
            case 11: // item receipt adjustment
                url = "/app/main/item-receipt-adjustments/detail/";
                break;
            case 12:// item receipt other
                url = "/app/main/item-receipt-others/detail/";
                break;
            case 13:// item receipt customer credit
                url = "/app/main/item-receipt-customer-credit/detail/";
                break;
            case 14:// item issue transfer
                url = "/app/main/item-issue-transfers/detail/";
                break;
            case 15:// item issue adjustment
                url = "/app/main/item-issue-adjustments/detail/";
                break;
            case 16:// item issue other 
                url = "/app/main/item-issue-others/detail/";
                break;
            case 17://item issue vendor credit
                url = "/app/main/item-issue-vendor-credit/detail/";
                break;
            case 18:// item issue physical count
                url = "/app/main/physical-count/detail/";
                break;
            case 19://item receipt physical count
                url = "/app/main/physical-count/detail/";
                break;
            case 20://withdraw
                url = "/app/main/bank-transactions/withdraw/detail/";
                break;
            case 21://deposit
                url = "/app/main/bank-transactions/deposit/detail/";
                break;
            case 22://item issue production
                url = "/app/main/item-issue-productions/detail/";
                break;
            default://23 item receipt production
                url = "/app/main/item-receipt-productions/detail/";
                break;
        }
        window.open(url + id, '_blank');
        //this._router.navigateByUrl(url + id);
    }

    filterSubmit(params: FilterOption) {
        this.filter.chartOfAccounts = params.inventoryAccount;
        this.filter.relatedAccounts = params.relatedAccounts;
        this.filter.accountType = params.accountTypes;
        this.filter.relatedAccountTypes = params.relatedAccountTypes;
        this.filter.filter = params.filter;
        this.filter.toDate = moment(params.toDate);
        this.filter.groupBy = params.groupBy;
        this.filter.fromDate = moment(params.fromDate);
        this.journalType = params.journalType;
        this.templatePermission = params.templatePermission;
        this.filter.users = params.users;
        this.reportFilter = params;
        this.filter.locations = params.locations;

        this.cols = [];
        this.totalFullWidth = 0;
        this.filter.columnNamesToSum = [];
        this.tableWidth = 0;
        this.isHasSumFooter = false;
        this.isAsOf = moment(params.fromDate).format("YYYY/MM/DD") == moment('1970/01/01').format("YYYY/MM/DD");
        
        if (params.reportTemplate) {//add header table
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
        }// sort cols of header
        this.cols = _.sortBy(this.cols, t => t.sortOrder);
        if (params.isClickSubmit) {

            if (this.enableAutoCalculationFeature) {
                let checkInput = new CheckCalculationInput();
                checkInput.fromDate = this.filter.fromDate;
                checkInput.toDate = this.filter.toDate;

                this.loading = true;
                this._checkCalculationService.checkAndCalculate(checkInput)
                    .pipe(finalize(() => this.loading = false))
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
            this.setMinHeightTable();
        }
    }

    private calculateWidthTable() {
        this.totalFullWidth = 0;
        this.cols.map(x => this.totalFullWidth += x.columnLength);
    }

    private groupBy(): void {
        this.hasGroupBy = "";
        this.totalCredit = 0;
        this.totalBalance = 0;
        this.totalDebit = 0;
        if (this.reportFilter.groupBy == "Account") {
            this.hasGroupBy = "accountCode";
        }
        let totalItem = 0;

        this.groupItem = _.chain(this.model.items)
            .groupBy(this.hasGroupBy)
            .map((v, i) => {
                if (this.reportFilter.groupBy == "Account") {
                    i = v[0].accountCode + ' - ' + v[0].accountName;
                }
                let accumBalance = 0;
                let balance = 0;
                let beginning = 0;
                let credit = 0;
                let debit = 0;
                let accountAccTotalDict = 0;
                v.map(t => {
                    accumBalance += (t.beginning + t.debit) - t.credit;
                    credit += t.credit;
                    beginning += t.beginning;
                    balance += t.balance;
                    debit += t.debit;
                    t.accumBalance = accountAccTotalDict += (t.beginning + t.debit) - t.credit;

                });
                totalItem += v.length + (this.hasGroupBy ? 2 : 0);// sum 2 number because we need to take header and footer
                this.totalCredit += credit;
                this.totalBalance += accumBalance;
                this.totalDebit += debit;
                return {//total field to the same of key of col easy access in frontend
                    name: i,
                    values: _.map(v),
                    beginning: beginning,
                    accumBalance: accumBalance,
                    credit: credit,
                    balance: balance,
                    debit: debit
                }
            }).value();

        if (this.model.totalCount > this.model.items.length) {
            this.totalCount = totalItem + 1;// take to have event fire when scroll to the end
        } else {
            this.totalCount = this.model.items.length;
        }
        //console.log(totalItem);
        this.setMinHeightTable();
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
        this.calculateWidthTable();
    }

    public exportExcel() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        this.filter.groupBy = this.reportFilter.groupBy;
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
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportExcelLedgerReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    public exportPdf() {
        this.loading = true;
        this.filter.reportOutput = new ReportOutput();
        this.reportFilter.columnInfo.map(x => {
            let colIndex = this.cols.findIndex(s => s.columnName == x.columnName);
            if (colIndex != -1) {
                x.columnLength = this.cols[colIndex].columnLength;
                x.sortOrder = this.cols[colIndex].sortOrder;
                x.columnTitle = this.cols[colIndex].columnTitle;
            }
        });
        this.filter.groupBy = this.reportFilter.groupBy;
        this.filter.reportOutput.columnInfo = this.reportFilter.columnInfo;
        this.filter.reportOutput.headerTitle = this.reportFilter.reportTemplate.headerTitle;
        this.filter.toDate = moment(this.toLocalDate(this.filter.toDate));
        this._reportService.exportPDFLedgerReport(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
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
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "RelatedAccount") {
                value = this.reportFilter.relatedAccounts ? this.reportFilter.relatedAccounts.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "RelatedAccountType") {
                value = this.reportFilter.relatedAccountTypes ? this.reportFilter.relatedAccountTypes.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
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
        inputUpdate.reportType = UpdateTemplateReportType._8;//set default 8 which mean for ledger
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
        this.createOrUpdateCache.reportCategory = 4; // accounting report
        this.createOrUpdateCache.permissionReadWrite = this.permissionReadWrite;
        this.createOrUpdateCache.memberGroupItemTamplate = this.itemListUserOrUserGroup;
        this.createOrUpdateCache.filters = this.reportFilter.groupbyFilter.map(t => {
            let value;
            if (t.columnName == "DateRange") {
                value = this.filterSaction.selectDefaultDateName + "," + this.reportFilter.fromDate + "," + this.reportFilter.toDate;
            }
            else if (t.columnName == "Account") {
                value = this.reportFilter.inventoryAccount ? this.reportFilter.inventoryAccount.toString() : "";
            }
            else if (t.columnName == "RelatedAccount") {
                value = this.reportFilter.relatedAccounts ? this.reportFilter.relatedAccounts.toString() : "";
            }
            else if (t.columnName == "JournalType") {
                value = this.reportFilter.journalType ? this.reportFilter.journalType.toString() : "";
            }
            else if (t.columnName == "AccountType") {
                value = this.reportFilter.accountTypes ? this.reportFilter.accountTypes.toString() : "";
            }
            else if (t.columnName == "RelatedAccountType") {
                value = this.reportFilter.relatedAccountTypes ? this.reportFilter.relatedAccountTypes.toString() : "";
            }
            else if (t.columnName == "Location") {
                value = this.reportFilter.locations ? this.reportFilter.locations.toString() : "";
            }
            else if (t.columnName == "User") {
                value = this.reportFilter.users ? this.reportFilter.users.toString() : "";
            }
            else if (t.columnName == "Search") {
                value = this.reportFilter.filter;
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
        this.createOrUpdateCache.reportType = CreateTemplateReportType._8;//set default number 8 which mean for ledger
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

}
