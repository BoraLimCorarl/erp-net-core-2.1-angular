import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { LockServiceProxy, GetCustomerListInput, CustomerSummaryDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'lock-action-combo',
    template: `
        <ng-select
                [items]="arrayList"
                bindLabel="label"
                bindValue="value"
                [disabled]="disabled"
                [placeholder]="l('SelectAction')"
                [(ngModel)]="selectedLockAction"
                [loading]="loading"
                [ngClass]="{'select-error': isValidate}"
                (search)="changed($event)"
                [virtualScroll]="true"
                (scrollToEnd)="onScrollToEnd()"
                (change)="updateSelected($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class LockActionComboComponent extends AppComponentBase implements OnInit {
  
    @ViewChild('lockActionComboboxElement') lockActionComboboxElement: ElementRef;
    modelChanged: Subject<string> = new Subject<string>();
    arrayList: Array<any> = [];
    filter: GetCustomerListInput;
    //@Input() isMultiSelect: boolean = false;
    //@Input() isActive: boolean = true;
    @Input() selectedLockAction : any; 
    @Input() disabled: boolean = false;
    @Input() customerObj: CustomerSummaryDetailOutput;
    @Input() isValidate: boolean = false;
    loading: boolean;
    @Output() selectedLockActionChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedLockActionObjChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    
    constructor(
        private _lockService: LockServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
           // distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterUserActivityTransaction(res));
    }
    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new GetCustomerListInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filterUserActivityTransaction();
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.filterUserActivityTransaction();
    }


    filterUserActivityTransaction(value?: string): void {
        if (value != undefined || value == "") this.filter.skipCount = 0;
        this.filter.filter = value;
        //this.filter.locations = this.locations;
        //this.filter.isActive = this.isActive;
        this.loading = true;
        this._lockService.findLockActions(value).pipe(finalize(() => this.loading = false)).subscribe(result => {
            this.totalCount = result.totalCount;
            if (value != undefined || value == "") this.arrayList = [];
            let arrayList = [];

            result.items.map(item => {
                arrayList.push({
                    label: item.value,
                    value: item.id,                   
                });
            });
            var list = this.mergeArrayNoneDuplicate(this.arrayList, arrayList, "value", "value");
            this.arrayList = list;
            
        });
    }

    updateSelected(option: any): void {
        this.selectedLockActionChange.emit(this.selectedLockAction);
        this.selectedLockActionObjChange.emit(option);
    }
    
}

