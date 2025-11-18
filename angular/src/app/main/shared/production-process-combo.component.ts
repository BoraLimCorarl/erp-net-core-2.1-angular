import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import {  ProductionProcessServiceProxy, ProductionProcessDetailOutput, GetProductionProcessListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'production-process-combo',
    template: `
        <ng-select [items]="itemLists"
                   bindLabel="label"
                   bindValue="value"
                   [disabled]="disabled"
                   [multiple]="isMultiple"
                   [clearable]="clearable"
                   placeholder="{{placeholder}}"
                   [ngClass]="{'select-error': isValidate}"
                   [loading]="loading"
                    [virtualScroll]="true"
                    (search)="changed($event)"
                    (scrollToEnd)="onScrollToEnd()"
                   (change)="updateSelected($event);"
                   [(ngModel)]="selectedProductionProcess">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ProductionProcessComboComponent extends AppComponentBase implements OnInit {

    @Input() selectedProductionProcess: any
    @Input() placeholder: string = this.l('Select');
    @Input() disabled: boolean = false;
    @Input() isValidate: boolean = false;
    @Input() accountIds: string[] = [];
    @Input() clearable: boolean = false;
    @Input() isMultiple: boolean = false;
    @Input() productionProcesObj: ProductionProcessDetailOutput;// this input can be happen when edit only to initialize default selected if not exist from get default in api
    @Input() isHasCreateNew: boolean = false;
    @Output() selectedProductionProcessChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    searchable: boolean = true; 
    itemLists: Array<any> = new Array<any>();
    filter: GetProductionProcessListInput;
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();

    constructor(
        private _productionProcesService: ProductionProcessServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterAccount(res));
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetProductionProcessListInput();
        self.filter.maxResultCount = this.maxResultCount;
        this.filterAccount();
    }

    saveSuccess(params: any): void {
        //@todo
    }

    updateSelected(option: any): void {
        this.selectedProductionProcessChange.emit(this.selectedProductionProcess);
        this.selectedChange.emit(option);
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        if (this.itemLists.length <= this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.itemLists.length;
        this.filterAccount();
    }

    filterAccount(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this.filter.isActive = true;
        this.productionProcesObj = !value ? this.productionProcesObj : null;
        this._productionProcesService.find(this.filter)
            .pipe(finalize(() => this.loading=false))
            .subscribe(result => {
                let resultArray = [];
                this.totalCount = result.totalCount;
                if (this.productionProcesObj && this.productionProcesObj.processName) {// check if has apply default value
                    let count = result.items.filter(i => {
                        return i.processName == this.productionProcesObj.processName;
                    });
                    if (count.length == 0) {// count if not in existing out put from API than push record
                        resultArray.push({
                            label: this.productionProcesObj.processName, // name display in filter
                            value: this.productionProcesObj.id,
                            item: this.productionProcesObj
                        });
                    }
                }

                result.items.map(item => {
                    resultArray.push({
                        label: item.processName, // name display in filter
                        value: item.id,
                        item: item
                    });
                });
                this.itemLists = resultArray;
            
            });
    }
    ////Functionality for set default 
    //public initDefaultSelect(accountIds) {
    //    this.filter.listChartOfAccounts = accountIds;
    //    this._accountService.find(this.filter)
    //        .pipe(finalize(() => this.loading = false))
    //        .subscribe(result => {
    //            let resultArray = [];
    //            result.items.map(item => {
    //                resultArray.push({
    //                    label: item.accountName, // name display in filter
    //                    value: item.id,
    //                    item: item
    //                });
    //            });
    //            this.chartAccountLists = resultArray;

    //        });
    //}

    ///**
    // * Functionality for auto push record into select
    // * in local when it doesn't existing from api in pagination
    // * @param productionProcesObj
    // */
    //public addAccount(productionProcesObj: ChartAccountCombo) {
    //    if (this.chartAccountLists.length == 0) return;
    //    if (productionProcesObj && productionProcesObj.id) {
    //        let resultArray = this.chartAccountLists;//store temp
    //        this.chartAccountLists = new Array<any>();//clear original
            
    //        let count = resultArray.filter(i => {
    //            return i.value == productionProcesObj.id;
    //        });
    //        if (count.length == 0) {// count if not in existing out put from API than push record
    //            resultArray.push({
    //                label: productionProcesObj.accountName, // name display in filter
    //                value: productionProcesObj.id //value of id
    //            });
    //        }
    //        setTimeout(() => {// need to use set timeout otherwise it not refresh value of ng-select 
    //            this.chartAccountLists = resultArray;
    //        }, 10);
    //        this.selectedProductionProcess = productionProcesObj.id;
    //    }
    //}
    

    public clearSelected() {
        this.selectedProductionProcess = null;
    }
}
