import {
    Component, OnInit, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, SimpleChanges, SimpleChange, OnChanges
} from '@angular/core';
import { ChartOfAccountServiceProxy, GetChartAccountListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Inplace } from 'primeng/primeng';
import { finalize, publishReplay, refCount, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { CacheService } from './cache.service';

@Component({
    selector: 'chart-account-combo',
    template: `
        <ng-select [items]="chartAccountLists"
                   bindLabel="label"
                   bindValue="value"
                   [disabled]="disabled"
                   [multiple]="isMultiple"
                   [clearable]="clearable"
                   [closeOnSelect]="closeOnSelect"
                   placeholder="{{placeholder}}"
                   [ngClass]="{'select-error': isValidate}"
                   [loading]="loading"
                   (search)="changed($event)"
                   (change)="updateSelected($event);"
                   [(ngModel)]="selectedChartOfAccount"
                   [virtualScroll]="true"
                   (scrollToEnd)="onScrollToEnd()">
            <ng-template ng-option-tmp
                let-item="item"
                let-index="index">
                <span title="{{item.item?.accountCode}} - {{item.item?.accountName}}">
                    {{item.item?.accountCode}} - {{item.item?.accountName}}
                </span>
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ChartAccountComboComponent extends AppComponentBase implements OnInit, OnChanges {

    @Input() accountTypes: number[] = [];
    @Input() selectedChartOfAccount: string;
    @Input() placeholder: string = this.l('SelectAccount');
    @Input() disabled: boolean = false;
    @Input() isValidate: boolean = false;
    @Input() accountIds: string[] = [];
    @Input() clearable: boolean = false;
    @Input() closeOnSelect: boolean = true;
    @Input() isMultiple: boolean = false;
    @Input() chartOfAccountObj: ChartAccountCombo;// this input can be happen when edit only to initialize default selected if not exist from get default in api
    @Input() isHasCreateNew: boolean = false;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() updateAccountId: EventEmitter<any> = new EventEmitter<any>();
    cacheName = "chart-of-account-list";
    loading: boolean;
    searchable: boolean = true; 
    chartAccountLists: Array<any> = [];
    filter: GetChartAccountListInput;
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();
    constructor(
        private _accountService: ChartOfAccountServiceProxy,
        private _cacheService: CacheService,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
                debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
                //distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterAccount(res));
    }

    ngOnInit(): void {
        //let self = this;
        this.filter = new GetChartAccountListInput();
        let cache = this._cacheService.getCache(this.cacheName);

        //if (!cache) {
        //    this.filterAccount();
        //} else {
        //    if (cache.data && cache.data.length == 0) {
        //        this.filterAccount();
        //    } else {
        //        this.chartAccountLists = cache.data;
        //        if (this.chartOfAccountObj && this.chartOfAccountObj.id) {
        //            this.addAccount(this.chartOfAccountObj);
        //        }
        //    }
        //}

        if (cache && cache.data && cache.data.length > 0) {
            this.chartAccountLists = cache.data;
            if (this.chartOfAccountObj && this.chartOfAccountObj.id) {
                this.addAccount(this.chartOfAccountObj);
            }
        }
        else {
            this.filterAccount();
        }
    }

    ngOnChanges(changes: SimpleChanges) {
        //console.log(changes);
        const type: SimpleChange = changes.accountTypes;
        if (type && (type.currentValue != type.previousValue)) {
            this.accountTypes = type.currentValue;
            this.chartAccountLists = [];
            this.filterAccount();
        }

    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.chartAccountLists.length < this.totalCount) {
            this.fetchMore();
        } else if (!this.totalCount) {
            this.fetchMore();
        }
    }
    

    private fetchMore() {
        this.filter.skipCount = this.chartAccountLists.length;
        this.filterAccount();
    }

    saveSuccess(params: any): void {
        //@todo
    }

    updateSelected(option: any): void {
        this.updateAccountId.emit(this.selectedChartOfAccount);
        this.selectedChange.emit(option);
    }

    filterAccount(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this.filter.isActive = true;
        this.filter.listChartOfAccounts = [];
        this.filter.accountTypes = this.accountTypes;
        this.chartOfAccountObj = !value ? this.chartOfAccountObj : null;
        if (value) this.filter.skipCount = 0;
        
        this._accountService.find(this.filter)
            .pipe(finalize(() => this.loading = false), publishReplay(1), refCount() )
            .subscribe(result => {
                if (value != undefined) this.chartAccountLists = [];
                this.totalCount = result.totalCount;
                let resultArray = [];
                if (this.chartOfAccountObj && this.chartOfAccountObj.accountCode) {// check if has apply chart of account in 
                    let count = result.items.filter(i => {
                        return i.accountCode == this.chartOfAccountObj.accountCode;
                    });
                    if (count.length == 0) {// count if not in existing out put from API than push record
                        resultArray.push({
                            label: this.chartOfAccountObj.accountCode + " - " + this.chartOfAccountObj.accountName, // name display in filter
                            value: this.chartOfAccountObj.id,
                            item: this.chartOfAccountObj
                        });
                    }
                }

                result.items.map(item => {
                    resultArray.push({
                        label: item.accountCode +" - "+ item.accountName, // name display in filter
                        value: item.id,
                        item: item
                    });
                });
                var list = this.mergeArrayNoneDuplicate(this.chartAccountLists, resultArray, "value", "value");

                this.chartAccountLists = list;

                this._cacheService.setCache(this.cacheName, { data: list });
            });
    }
    //Functionality for set default 
    public initDefaultSelect(accountIds) {
        this.filter.listChartOfAccounts = accountIds;
        this._accountService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let resultArray = [];
                result.items.map(item => {
                    resultArray.push({
                        label: item.accountName, // name display in filter
                        value: item.id,
                        item: item
                    });
                });
                this.chartAccountLists = resultArray;

            });
    }

    /**
     * Functionality for auto push record into select
     * in local when it doesn't existing from api in pagination
     * @param chartOfAccountObj
     */
    public addAccount(chartOfAccountObj: ChartAccountCombo) {
        if (!this.chartAccountLists) return;
        if (chartOfAccountObj && chartOfAccountObj.id) {
            let resultArray = [];
            //this.chartAccountLists;//store temp
            //this.chartAccountLists = new Array<any>();//clear original
            
            let count = resultArray.filter(i => {
                return i.value == chartOfAccountObj.id;
            });
            if (count.length == 0) {// count if not in existing out put from API than push record
                resultArray.push({
                    label: chartOfAccountObj.accountCode + " - " + chartOfAccountObj.accountName, // name display in filter
                    value: chartOfAccountObj.id, //value of id
                    item: chartOfAccountObj
                });
            }

            let itemList = this._cacheService.getCache(this.cacheName);// get current list of cache 
            if (!itemList) {
                itemList = this.chartAccountLists;
            } else {
                itemList = itemList.data;
            }
            var list = this.mergeArrayNoneDuplicate(itemList, resultArray, "value", "value");
            
            this.chartAccountLists = list;
            this._cacheService.setCache(this.cacheName, { data: list });
        }
    }
    

    public clearSelected() {
        this.selectedChartOfAccount = null;
    }
}

export class ChartAccountCombo {
    accountName: string;
    accountCode: string;
    id: string;
    item: any
}
