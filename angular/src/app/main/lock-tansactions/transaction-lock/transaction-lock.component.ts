import { Component, OnInit, Injector, ViewChild, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { GetLocationListInput, LockServiceProxy, GetListLockOutput, UpdateLockInput, CreateLockInput } from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';

import { Title } from '@angular/platform-browser';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { Guid } from "guid-typescript";
@Component({
    selector: 'app-transaction-lock',
    templateUrl: './transaction-lock.component.html',
    animations: [appModuleAnimation()]
})
export class TransactionLockComponent extends AppComponentBase implements OnInit {

    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    numberPageSize: number = 0;
    filter: GetLocationListInput;
    id: any;
    sidebar: number;
    display: boolean;
    itemLists: GetListLockOutput1[];
    model: UpdateLockInput;
    isLock: boolean = false;
    // generatePassword : Guid ;
    constructor(injector: Injector,
        private _lockTransactionService: LockServiceProxy,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("LockTransaction") + this.corarlApp);
    }

    ngOnInit() {
        this.model = new UpdateLockInput();
        this.filter = new GetLocationListInput();
        this.itemLists = new Array<GetListLockOutput1>();
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        //this.generatePassword = Guid.create();    
    }

    generatePassword(params: GetListLockOutput) {

        params.password = Guid.create().toString().replace("-", "").substring(0, 10).toLocaleUpperCase();
        params.generateDate = moment();

    }
    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.initList(event, isLoadMore);
    }
    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList -50;
        this.setMinHeightTable();
    }

    private initList(event, isLoadMore = false) {
        //this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();
        this._lockTransactionService.getList(
            this.filter.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe(result => {
            this.display = false;
            this.numberPageSize = this.primengTableHelper.getSkipCount(this.paginator, event);
            result.items.map(x => {
                let obj = GetListLockOutput1.fromJS({
                    id: x.id,
                    lockDate: this.toLocalDate(x.lockDate),
                    isLock: x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime: (x.expiredTime == 0 || x.expiredTime == null) ? 24 : x.expiredTime,
                    generateDate: this.toLocalDate(x.generateDate),
                    password: x.password,
                });
                this.itemLists.push(obj);
            });

            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();

            this.onResize(undefined);
        });
    }
    close() {
        this.itemLists = [];
        this.getLists();
        // window.location.reload();
    }
    reset(form: NgForm) {
        form.reset();
    }
    filterSubmit(params: any): void {
        this.filter.filter = params.filter;
        this.filter.isActive = params.isActive;
        this.primengTableHelper.isLoading = true;
        this.paginator.first = 0;
        this.getLists();
    }

    private save(form, bool: boolean): void {

        this.model.lockItems = this.itemLists.map(x => {
            let result = CreateLockInput.fromJS({
                id: x.id,
                lockDate: moment(this.toUTCDate(new Date(x.lockDate.toString()))),
                isLock: x.isLock,
                transactionLockTypeName: x.transactionLockTypeName,
                transactionLockType: x.transactionLockType,
                password: x.password,
                expiredTime: x.expiredTime,
                generateDate: moment(this.toUTCDate(new Date(x.generateDate.toString()))),
            });
            return result;
        });
        this._lockTransactionService.createOrUpdate(this.model)
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                    this.itemLists = [];
                    this.getLists();
                }
            });
    }

    onSubmit(form: NgForm, bool: boolean) {
        if (form.valid) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
    }
}
export class GetListLockOutput1 extends GetListLockOutput {
    remain: number;
    originalQty: number;
    orginalQtyFromSaleOrder: number;
    init(data?: any) {
        if (data) {
            this.id = data["id"];
            this.lockDate = data["lockDate"];
            this.isLock = data["isLock"];
            this.transactionLockTypeName = data["transactionLockTypeName"];
            this.transactionLockType = data["transactionLockType"];
            this.expiredTime = data["expiredTime"];
            this.generateDate = data["generateDate"];
            this.password = data["password"];
        }
    }
    static fromJS(data: any): GetListLockOutput1 {
        let result = new GetListLockOutput1();
        result.init(data);
        return result;
    }
}
