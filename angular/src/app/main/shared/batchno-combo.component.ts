import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, OnChanges, SimpleChanges, SimpleChange
} from '@angular/core';
import { BatchNoServiceProxy, GetBatchNoListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'batchno-combo',
    template: `
<ng-select [items]="optionLists"
            bindLabel="label"
            bindValue="value"
            [(ngModel)]="selectedBatchNo"
            [ngClass]="{'select-error': isValidate}"
            [placeholder]="placeholder"
            [disabled]="isDisabled"
            (change)="selectChange($event)"
            [loading]="loading"
            (search)="changed($event)"   
            [virtualScroll]="true"
            (scrollToEnd)="onScrollToEnd()">
           <ng-template ng-option-tmp
                let-item="item"
                let-index="index">
                <div [title]="item?.label">{{item.label}}</div>
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class BatchNoComboComponent extends AppComponentBase implements OnInit, OnChanges {
    
    @Input() itemId: string;
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectBatchNo');
    @Input() isValidate: boolean = false;
    @Input() isExcept: boolean = false;
    @Input() isDisabled: boolean = false;
    @Input() isStandard: boolean | undefined;
    @Input() selectedBatchNo: any;
    @Output() selectedBatchNoChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() batchNoChange: EventEmitter<any> = new EventEmitter<any>();

    filter: GetBatchNoListInput;
    modelChanged: Subject<string> = new Subject<string>();
    totalCount: number;
    loading: boolean;
    constructor(
        private _service: BatchNoServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLists(res));
    }

    ngOnChanges(changes: SimpleChanges) {
        this.filter = new GetBatchNoListInput();
        const item: SimpleChange = changes.itemId;
        if (item && (item.currentValue != item.previousValue)) {
            this.itemId = item.currentValue;
            this.optionLists = [];
            this.getLists();
        }

        const standard: SimpleChange = changes.isStandard;
        if (standard && (standard.currentValue != standard.previousValue)) {
            this.isStandard = standard.currentValue;
            this.optionLists = [];
            this.getLists();
        }

    }
    ngOnInit(): void {
        this.getLists();
    }

    selectChange(option?: any): void {
        this.selectedBatchNoChange.emit(this.selectedBatchNo);
        this.batchNoChange.emit(option.obj);
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.optionLists.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.optionLists.length;
        this.getLists();
    }

    private getLists(value?: string): void {
        this.loading = true;
        this.filter.maxResultCount = this.maxResultCount;
        this.filter.filter = value;
        this.filter.itemId = this.itemId;
        this.filter.selectedValue = this.selectedBatchNo;
        this.filter.isStandard = this.isStandard;
        this._service.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                this.totalCount = result.totalCount;
                result.items.map(item => {
                    arrayList.push({
                        label: item.code,
                        value: item.id,
                        obj: item
                    });
                });
                var list = this.mergeArrayNoneDuplicate(this.optionLists, arrayList, "value", "value");
                this.optionLists = list;
            });
    }

}
