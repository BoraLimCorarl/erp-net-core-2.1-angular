import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { TaxServiceProxy, GetTaxListInput, TaxDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { PermissionName } from '../../shared/common/auth/permission-name.component';
import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'tax-combo',
    template: `
        <ng-select [items]="taxLists"
                   [ngClass]="{'select-error': isValidate}"                   
                   bindLabel="label"
                   bindValue="value"
                   [disabled]="isDisabled"
                   placeholder="{{placeholder}}"
                   [loading]="loading"
                   [clearable]="clearable"
                   (search)="changed($event)"   
                    [virtualScroll]="true"
                    (scrollToEnd)="onScrollToEnd()"
                   (change)="selectedTaxChange.emit(selectedTax);select($event)"
                   [(ngModel)]="selectedTax">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class TaxComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('taxCombobox') taxComboboxElement: ElementRef;
    @Input() selectedTax: any;
    @Input() clearable: boolean = false;
    @Input() isDisabled: boolean = false;
    @Input() placeholder: string = this.l("SelectTax");
    @Input() isValidate: boolean = false;
    @Input() isHasCreateNew: boolean = false;
    @Output() selectedTaxChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getTaxChange: EventEmitter<any> = new EventEmitter<any>();
    permissionCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.tax.create);
    loading: boolean;
    searchable: boolean = true;
    taxLists: Array<any>;
    filter: GetTaxListInput;
    totalCount: number;
    modelChanged: Subject<string> = new Subject<string>();    
    constructor(
        private _taxService: TaxServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.filterTax(res));
    }

    select(arg): void {
        this.selectedTaxChange.emit(this.selectedTax);
        this.getTaxChange.emit(arg);
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.taxLists.length < this.totalCount) {
            this.fetchMore();
        }
    }

    private fetchMore() {
        this.filter.skipCount = this.taxLists.length;
        this.filterTax();
    }


    ngOnInit(): void {
        this.filter = new GetTaxListInput();
        this.filter.maxResultCount = this.maxResultCount;
        //this.selectedTax = String(this.selectedTax);
        this.filterTax();
    }
    
    filterTax(value?: string): void {
        this.loading = true;
        this.filter.filter = value;
        this._taxService.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            this.totalCount = result.items.length;
            result.items.map(item => {
                arrayList.push({
                    label: item.taxName + " (" + item.taxRate * 100 + "%)",
                    value: item.id.toString(),
                    obj: item
                });
            });
            this.taxLists = arrayList;
        });
    }

    /**
     * Functionality to select default value when
     * create new tax
     * @param params
     */
    initDefaultSelectTax(params: any): void {
        this.selectedTax = params.id;
        this.filterTax();
    }

    // Function Create popup modal 
    createNewTax(): void{
        //this.createTaxModal.show();
    }
    
    

}
