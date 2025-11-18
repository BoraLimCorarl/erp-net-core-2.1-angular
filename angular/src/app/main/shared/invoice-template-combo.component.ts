import {
    Component, OnInit,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { InvoiceTemplateServiceProxy, InvoiceTemplateDto, GetInvoiceTemplateListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';
import { CacheService } from './cache.service';

@Component({
    selector: 'invoice-template-combo',
    template: `
        <ng-select [items]="itemLists"
                   bindLabel="name"
                   [loading]="loading"
                   (ngModelChange)="selectChange($event)"
                   [(ngModel)]="selectedItem">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class InoviceTemplateComboComponent extends AppComponentBase implements OnInit {
   
    cacheName = "invoice-template-combo";
    searchable: boolean = true;
    itemLists: InvoiceTemplateDto[];
    filter: GetInvoiceTemplateListInput;
    @Input() templateType: number | undefined;
    @Input() selectedItem: InvoiceTemplateDto;
    @Output() selectedItemChange: EventEmitter<InvoiceTemplateDto> = new EventEmitter<InvoiceTemplateDto>();
    loading: boolean;
    constructor(
        private _itemService: InvoiceTemplateServiceProxy,
        private _cacheService: CacheService,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
       
        this.filter = new GetInvoiceTemplateListInput();
       
        let cache = this._cacheService.getCache(this.cacheName);
        if (!cache) {
            this.filterItem();
        } else {
            if (cache.data && (cache.data.length == 0 || this.templateType != cache.templateType)) {
                this.filterItem();
            } else {
                this.itemLists = cache.data;
            }
        }
    }

    private filterItem(value?: string): void {
        this.filter.filter = value;
        this.filter.templateType = this.templateType;
        this.loading = true;
        this._itemService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {                
                this.itemLists = result.items;
                this._cacheService.setCache(this.cacheName, { data: this.itemLists, templateType: this.templateType });
            });
    }

    selectChange(option: InvoiceTemplateDto) {
        this.selectedItemChange.emit(option);
    }
    
}

