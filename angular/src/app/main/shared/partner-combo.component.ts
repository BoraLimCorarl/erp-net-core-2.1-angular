import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CustomerServiceProxy, GetCustomerListInput, CustomerSummaryOutput, CustomerSummaryDetailOutput, GetListPartnerOutPut, PartnerServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'partner-combo',
    template: `
        <ng-select
                [items]="arrayList"
                [multiple]="isMultiSelect"
                bindLabel="label"
                bindValue="value"
                [disabled]="disabled"
                [placeholder]="l('SelectPartner')"
                [(ngModel)]="selectedPartner"
                [loading]="loading"
                [ngClass]="{'select-error': isValidate}"
                (search)="changed($event)"
                [virtualScroll]="true"
                (scrollToEnd)="onScrollToEnd()"
                (change)="updateSelected($event)">
            <ng-template ng-option-tmp
                let-item="item"
                let-index="index">
                <div [title]="item.label">
                    {{item.label}}
                    <small *ngIf="item.obj?.partnerType == 1" class="publish" style="padding: 2px 5px 2px 5px;">{{l("Vendor")}} </small>
                    <small *ngIf="item.obj?.partnerType == 2" class="partial" style="padding: 2px 5px 2px 5px;">{{l("Customer")}} </small>
                </div>
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PartnerComboComponent extends AppComponentBase implements OnInit {

    @Input() locations: Array<number> = [];
    modelChanged: Subject<string> = new Subject<string>();
    arrayList: Array<any> = [];
    filter: GetCustomerListInput;
    @Input() isMultiSelect: boolean = false;
    @Input() isActive: boolean = true;
    @Input() selectedPartner : any; 
    @Input() disabled: boolean = false;
    @Input() partnerObj: GetListPartnerOutPut;
    @Input() isValidate: boolean = false;
    loading: boolean;
    @Output() selectedPartnerChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getPartnerObjChange: EventEmitter<any> = new EventEmitter<any>();
    totalCount: number;
    
    constructor(
        private _customerService: PartnerServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            //distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterPartner(res));
    }
    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new GetCustomerListInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filterPartner();
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.filterPartner();
    }


    filterPartner(value?: string): void {
        this.filter.filter = value;
        this.filter.locations = this.locations;
        this.filter.isActive = this.isActive;
        this.loading = true;
        if (value != undefined || value == "") this.filter.skipCount = 0;
        this._customerService.getList(this.filter.locations,
            this.filter.filter, this.filter.sorting,
            this.filter.maxResultCount, this.filter.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(result => {
            this.totalCount = result.totalCount;
            if (value != undefined || value == "") this.arrayList = [];
            let arrayList = [];

            if (this.partnerObj && this.partnerObj.partnerCode) {// check if has apply chart of account in 
                let count = result.items.filter(i => {
                    return i.partnerCode == this.partnerObj.partnerCode;
                });
                if (count.length == 0) {// count if not in existing out put from API than push record
                    arrayList.push({
                        label: this.partnerObj.partnerCode + " - " + this.partnerObj.partnerName, // name display in filter
                        value: this.partnerObj.id,
                        obj: this.partnerObj
                    });
                }
            }

            result.items.map(item => {
                arrayList.push({
                    label: item.partnerCode + " - " + item.partnerName,
                    value: item.id,
                    obj: item
                });
            });

            var list = this.mergeArrayNoneDuplicate(this.arrayList, arrayList, "value", "value");
            this.arrayList = list;
            
        });
    }

    public addItem(params: GetListPartnerOutPut) {
        
        if (params && params.id) {
            let resultArray = [];

            let count = this.arrayList.filter(i => {
                return i.value == params.id;
            });
            if (count.length == 0) {// count if not in existing out put from API than push record
                resultArray.push({
                    label: params.partnerCode + " - " + params.partnerName, // name display in filter
                    value: params.id,
                    obj: params
                });
            }

            var list = this.mergeArrayNoneDuplicate(this.arrayList, resultArray, "value", "value");
            this.arrayList = list;
        }
    }

    updateSelected(option: any): void {
        this.selectedPartnerChange.emit(this.selectedPartner);
        this.getPartnerObjChange.emit(option);
    }
    
}

