import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CustomerTypeServiceProxy, GetCustomerTypeListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheService } from './cache.service';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'customer-type-combo',
    template: `
        <ng-select [items]="optionLists"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   bindValue="value"
                    [loading]="loading"
                   [(ngModel)]="selectedCustomerType"
                   [ngClass]="{'select-error': isValidate}"
                   [placeholder]="placeholder"
                   (change)="selectChange($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CustomerTypeComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('customerTypeCombobox') locationComboboxElement: ElementRef;
    loading: boolean;
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectCustomerType');
    filter: GetCustomerTypeListInput;
    @Input() selectedCustomerType: any;
    @Input() isValidate: boolean = false;
    @Input() isMultiple: boolean = false;
    @Output() selectedCustomerTypeChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedCustomerTypeObjectChange: EventEmitter<any> = new EventEmitter<any>();
    cacheName = "customer-type-combo";
    constructor(
        private _classService: CustomerTypeServiceProxy,
        private _cacheService: CacheService,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        this.filter = new GetCustomerTypeListInput();
        this.filter.maxResultCount = this.maxResultCount;
        //this.selectedCustomerType = this.selectedCustomerType ? String(this.selectedCustomerType) : undefined;
        this.selectedCustomerType = this.selectedCustomerType instanceof Array ? this.selectedCustomerType.map(Number) : (this.selectedCustomerType != null || this.selectedCustomerType != undefined) && this.selectedCustomerType ? Number(this.selectedCustomerType) : undefined;
        this.getLists();
        //let cache = this._cacheService.getCache(this.cacheName);
        // if (!cache) {
        //     this.getLists();
        // } else {
        //     if (cache.data && cache.data.length == 0) {
        //         this.getLists();
        //     } else {
        //         this.optionLists = cache.data;
        //     }
        // }
    }

    selectChange(event): void {
        this.selectedCustomerTypeChange.emit(this.selectedCustomerType);
        this.selectedCustomerTypeObjectChange.emit(event);
    }

    private getLists(): void {
        this.filter.maxResultCount = 1000;
        this.loading = true;
        this._classService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.customerTypeName,
                        value: item.id
                    });
                });
                this.optionLists = arrayList;
                this._cacheService.setCache(this.cacheName, { data: arrayList });
            });
    }
    
}

