import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, OnChanges, SimpleChanges, SimpleChange
} from '@angular/core';
import { VendorServiceProxy, GetVendorListInput, VendorGetListOutPut, VendorSummaryOutput, VendorSummaryDetailOutput, PagedResultDtoOfVendorGetListOutPut } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import * as _ from 'lodash';
import { finalize, debounceTime, distinctUntilChanged} from 'rxjs/operators';
import { Observable, Subject} from 'rxjs';
import { delay } from 'q';
import { link } from 'fs';
import { Placeholder } from '../../../../node_modules/@angular/compiler/src/i18n/i18n_ast';

@Component({
    selector: 'vendor-combo',
    template: `
        <ng-select [items]="arrayList"
                    [ngClass]="{'select-error': isValidate}"
                    [multiple]="isMultiSelect"
                    [disabled]="disabled"
                    (change)="updateSelected($event)"
                    [loading]="loading"
                    bindLabel="label"
                    bindValue="value"
                    [virtualScroll]="true"
                    (search)="changed($event)"
                    (scrollToEnd)="onScrollToEnd()"
                    [placeholder]="placeholder"
                    [(ngModel)]="selectedVendor">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class VendorComboComponent extends AppComponentBase implements OnInit, OnChanges {
    
    @Input() locations: Array<number> = [];
    @ViewChild('vendorCombobox') vendorComboboxElement: ElementRef;
    arrayList: Array<any> = [];
    filter: GetVendorListInput;
    @Input() isMultiSelect: boolean = false;
    @Input() isActive: boolean = true;
    @Input() selectedVendor: any; 
    @Input() disabled: boolean = false;
    @Input() isValidate: boolean = false;
    @Input() placeholder: string = this.l('SelectVendor');
    @Input() vendorObj: VendorSummaryDetailOutput;
    @Output() selectedVendorChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getVendorObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    @Input() vendorTypes: number[] = [];

    constructor(
        private _vendorService: VendorServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            //distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterVendor(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new GetVendorListInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.filterVendor();
    }

    ngOnChanges(changes: SimpleChanges) {
        this.filter = new GetVendorListInput();
        const property: SimpleChange = changes.vendorTypes;
        if (property && (property.currentValue != property.previousValue)) {
            this.vendorTypes = property.currentValue;
            this.arrayList = [];
            this.filterVendor();
        }
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.arrayList.length < this.totalCount) {
            this.fetchMore();
        }
    }


    private fetchMore() {
        this.filter.skipCount = this.arrayList.length;
        this.filterVendor();
    }

    public filterVendor(value?: string): void {
        if (value != undefined || value == "") this.filter.skipCount = 0;
        this.filter.filter = value;
        this.filter.isActive = this.isActive;
        this.filter.locations = this.locations;
        this.filter.vendorTypes = this.vendorTypes;
        this.loading = true;
        this._vendorService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                this.totalCount = result.totalCount;
                if (value != undefined || value == "") this.arrayList = [];

                if (this.vendorObj && this.vendorObj.vendorCode) {// check if has apply chart of account in 
                    let count = result.items.filter(i => {
                        return i.vendorCode == this.vendorObj.vendorCode;
                    });
                    if (count.length == 0) {// count if not in existing out put from API than push record
                        arrayList.push({
                            label: this.vendorObj.vendorCode + " " + this.vendorObj.vendorName, // name display in filter
                            value: this.vendorObj.id,
                            obj: this.vendorObj
                        });
                    }
                }

                result.items.map(item => {
                    arrayList.push({
                        label: item.vendorCode + " - " + item.vendorName,
                        value: item.id,
                        obj: item
                    });
                });
                var list = this.mergeArrayNoneDuplicate(this.arrayList, arrayList, "value", "value");
                this.arrayList = list;
            });
    }

    updateSelected(option: any): void {
        this.selectedVendorChange.emit(this.selectedVendor);
        this.getVendorObjChange.emit(option);
    }

    public addItem(params: VendorSummaryDetailOutput) {
        //if (!this.arrayList) return;
        if (params && params.id) {
            let resultArray = [];

            let count = this.arrayList.filter(i => {
                return i.value == params.id;
            });
            if (count.length == 0) {// count if not in existing out put from API than push record
                resultArray.push({
                    label: params.vendorCode + " - " + params.vendorName, // name display in filter
                    value: params.id,
                    obj: params
                });
            }

            var list = this.mergeArrayNoneDuplicate(this.arrayList, resultArray, "value", "value");
            this.arrayList = list;
            
        }
    }

    
}

