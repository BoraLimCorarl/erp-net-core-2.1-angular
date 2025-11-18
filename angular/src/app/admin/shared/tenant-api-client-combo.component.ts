import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ApiClientServiceProxy, FindTenantsInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';
import { CacheService } from '@app/main/shared/cache.service';

@Component({
    selector: 'tenant-api-client-combo',
    template: `
        <ng-select [items]="optionLists"
                   [ngClass]="{'select-error': isValidate}"
                   [multiple]="isMultiple"
                   [placeholder]="placeholder"
                   (change)="select()"
                   [loading]="loading"
                   (search)="changed($event)"
                   bindLabel="label"
                   [clearable]="clearable"
                   bindValue="value"
                   (ngModelChange)="selectedTenantChange.emit($event)"
                   [(ngModel)]="selectedTenant">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class TenantApiClientComboComponent extends AppComponentBase implements OnInit {
    modelChanged: Subject<string> = new Subject<string>();
    @ViewChild('tenatnCombobox') locationComboboxElement: ElementRef;
    cacheName = "tenant-combo";
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectTenant');
    filter: FindTenantsInput;
    @Input() selectedTenant: any;
    @Input() isValidate: boolean = false;
    @Input() isMultiple: boolean = false;
    @Input() clearable: boolean = false;
    @Output() selectedTenantChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    constructor(
        private _tenantService: ApiClientServiceProxy,
        private _cacheService: CacheService,
        injector: Injector
    ) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLists(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new FindTenantsInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.selectedTenant = this.selectedTenant ? String(this.selectedTenant) : undefined;
       
            this.getLists();   
    }

    select(): void {
        this.selectedTenantChange.emit(this.selectedTenant);
    }

    getLists(value?: string): void {

        this.loading = true;
        this.filter.filter = value;
        this.filter.isActive = true;
        this._tenantService.findTenantForApiClient(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.tenancyName,
                        value: this.isMultiple ? item.id : item.id.toString()
                    });
                });
                this.optionLists = arrayList;           
            });
    }
    
}

