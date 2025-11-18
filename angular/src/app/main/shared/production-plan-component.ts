import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ProductionPlanServiceProxy, GetProductionPlanListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { distinctUntilChanged, debounceTime, finalize } from 'rxjs/operators';

@Component({
    selector: 'production-plan-combo',
    template: `
        <ng-select [items]="productionLineList"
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
                   placeholder="{{l('ProductionPlan')}}"
                   (change)="selectedChange($event)">
            <ng-template ng-option-tmp
                let-item="item"
                let-index="index">
                <span title="{{item.obj?.documentNo}} - {{item.obj?.reference}}">
                    {{item.obj?.documentNo}} <span class="m-badge m-badge--wide m-badge--success" *ngIf="item.obj?.reference"> {{item.obj?.reference}}</span>
                </span>
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ProductionPlanComboComponent extends AppComponentBase implements OnInit {
    loading: boolean;
    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    productionLineList: Array<any>;
    filter: GetProductionPlanListInput;
    @Input() selectedModel: any;
    @Input() disabled: boolean;
    @Input() isValidate: boolean = false;
    @Input() isOnlyLocation: boolean;
    @Input() clearable: boolean;
    @Output() selectedModelChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedObjChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    constructor(
        private _productionLineService: ProductionPlanServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getList(res));
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetProductionPlanListInput();
    
        this.getList();
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.productionLineList.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.productionLineList.length;
        this.getList();
    }

    public selectedChange(event) {
        this.selectedModelChange.emit(this.selectedModel);
        this.selectedObjChange.emit(event);
    }

    private getList(value?: string): void {
        this.filter.filter = value;
        this.loading = true;
        this._productionLineService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                this.totalCount = result.totalCount;
                result.items.map(item => {
                    arrayList.push({
                        label: item.documentNo,
                        value: item.id,
                        obj: item
                    });
                });
                this.productionLineList = arrayList;
            });
    }
    
}

