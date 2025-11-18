import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import {GetVendorTypeListInput, VendorTypeServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheService } from './cache.service';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'vendor-type-combo',
    template: `
        <ng-select [items]="optionLists"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   bindValue="value"
                    [loading]="loading"
                   [(ngModel)]="selectedVendorType"
                   [ngClass]="{'select-error': isValidate}"
                   [placeholder]="placeholder"
                   (change)="select($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class VendorTypeComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('vendorTypeCombobox') vendortTypeComboboxElement: ElementRef;
    loading: boolean;
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectVendorType');
    filter: GetVendorTypeListInput;
    @Input() selectedVendorType: any;
    @Input() isValidate: boolean = false;
    @Input() isMultiple: boolean = false;
    @Output() selectedVendorTypeChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedVendorTypeObjectChange: EventEmitter<any> = new EventEmitter<any>();
    cacheName = "vendor-type-combo";
    constructor(
        private _vendorService: VendorTypeServiceProxy,
        private _cacheService: CacheService,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        this.filter = new GetVendorTypeListInput();
        this.filter.maxResultCount = this.maxResultCount;
        //this.selectedVendorType = this.selectedVendorType ? String(this.selectedVendorType) : undefined;
        this.selectedVendorType = this.selectedVendorType instanceof Array ? this.selectedVendorType.map(Number) : (this.selectedVendorType != null || this.selectedVendorType != undefined) && this.selectedVendorType ? Number(this.selectedVendorType) : undefined;
        this.getLists();
        // let cache = this._cacheService.getCache(this.cacheName);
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

    select($event): void {
        this.selectedVendorTypeObjectChange.emit($event);
        this.selectedVendorTypeChange.emit(this.selectedVendorType);

    }

    private getLists(): void {
        this.filter.maxResultCount = 1000;
        this.loading = true;
        this._vendorService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.vendorTypeName,
                        value: item.id
                    });
                });
                this.optionLists = arrayList;
                this._cacheService.setCache(this.cacheName, { data: arrayList });
            });
    }
    
}

