import { Component, OnInit, Input, Output, EventEmitter, Injector, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '../../../shared/common/app-component-base';
import { Subject } from 'rxjs';
import { CashFlowCategoryServiceProxy, GetListCashFlowCategoryInput } from '../../../shared/service-proxies/service-proxies';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'app-select-cash-flow-category',
    template: `
        <ng-select [items]="models"
                   bindLabel="label"
                   [disabled]="disabled"
                   [multiple]="isMultiple"
                   bindValue="value"
                   [clearable]="clearable"
                   [loading]="loading"
                   (search)="changed($event)"
                   [virtualScroll]="true"
                   (scrollToEnd)="onScrollToEnd()"
                   [(ngModel)]="selectedModel"
                   [ngClass]="{'select-error': isValidate}"
                   placeholder="{{l('SelectAccountGroup')}}"
                   (change)="selectedChange($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None 
})
export class SelectCashFlowCategoryComponent extends AppComponentBase implements OnInit {
    loading: boolean;
    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    models: Array<any>;
    filter: GetListCashFlowCategoryInput;
    @Input() disabled: boolean;
    @Input() selectedModel: any;
    @Input() isValidate: boolean = false;
    @Input() isOnlyLocation: boolean;
    @Input() clearable: boolean;
    @Output() selectedModelChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedObjChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();
    constructor(
        private _service: CashFlowCategoryServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getList(res));
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetListCashFlowCategoryInput();

        this.getList();
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.models.length < this.totalCount) {
            this.fetchMore();
        }
    }
    
    public selectedChange(event) {
        this.selectedModelChange.emit(this.selectedModel);
        this.selectedObjChange.emit(event);
    }

    private fetchMore() {
        if (this.models == undefined) this.models = [];

        this.filter.skipCount = this.models.length;
        this.loading = true;
        this._service.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {                
                this.totalCount = result.totalCount;
                result.items.map(item => {
                    this.models.push({
                        label: item.name,
                        value: item.id,
                        obj: item
                    });
                });
            });
    }


    private getList(value?: string): void {
        this.filter.filter = value;
        //this.filter.isActive = true;
        this.loading = true;
        this._service.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                this.totalCount = result.totalCount;
                result.items.map(item => {
                    arrayList.push({
                        label: item.name,
                        value: item.id,
                        obj: item
                    });
                });
                this.models = arrayList;
            });
    }

    refresh() {
        this.getList();
    }
}
