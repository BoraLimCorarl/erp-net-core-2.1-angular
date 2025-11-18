import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CommonLookupServiceProxy, GetStatusOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheService } from './cache.service';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'paid-status-combo',
    template: `
        <ng-select [items]="paidStatusLists"
                   [ngClass]="{'select-error': isValidate}"
                   [multiple]="isMultiple"                   
                    bindLabel="label"
                    bindValue="value"
                    [loading]="loading"
                   placeholder="{{l('SelectStatus')}}"
                   (change)="selected()"
                   [(ngModel)]="selectedStatus">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class PaidStatusComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountTypeCombobox') accountTypeComboboxElement: ElementRef;
    loading: boolean;
    searchable: boolean = true;    
    paidStatusLists: Array<any>;
    //filter: GetAccountTypeListInput;
    @Input() selectedStatus: any;
    @Input() isMultiple: boolean = true;
    @Input() removeVoid: boolean = false;
    @Input() isValidate: boolean = false;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    cacheName = "paid-status-combo";
    constructor(
        private _commonService: CommonLookupServiceProxy,
        private _cacheService: CacheService,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        let cache = this._cacheService.getCache(this.cacheName);
        if (!cache) {
            this.init();
        } else {
            if (cache.data && cache.data.length == 0) {
                this.init();
            } else {
                this.paidStatusLists = cache.data;
            }
        }
    }

    private init(): void {
        this.loading = true;
        this._commonService.getPaidStatus().pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            result.map(item => {
                arrayList.push({
                    label: item.code,
                    value: item.status,//.toString()
                });
            });
            this.paidStatusLists = arrayList;
             this._cacheService.setCache(this.cacheName, { data: arrayList });
        });
    }

    selected() {
        this.selectedChange.emit(this.selectedStatus);
    }

    deselected() {
        this.selectedChange.emit(this.selectedStatus);
    }
}

