import { Component, ElementRef, EventEmitter, Injector, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { TenantServiceProxy, FindTenantsInput, TenantSummaryDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'tenant-combo',
    template:
    `<select #TenantCombobox
        class="form-control"
        [(ngModel)]="selectedModel"
        (ngModelChange)="selectedModelChange.emit($event)">
            <option value="">(Host)</option>
            <option *ngFor="let t of models" [value]="t.id">{{t.tenancyName}}</option>
    </select>`
})
export class TenantComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('TenantCombobox') tenantComboboxElement: ElementRef;

    models: TenantSummaryDto[] = [];

    @Input() selectedModel: string = undefined;
    @Output() selectedModelChange: EventEmitter<number> = new EventEmitter<number>();

    filter: FindTenantsInput = new FindTenantsInput();

    constructor(
        private _tenantService: TenantServiceProxy,
        injector: Injector) {
        super(injector);
    }

    ngOnInit(): void {
        this.filter.isActive = true;
        this._tenantService.findTenants(this.filter).subscribe(result => {
            this.models = result.items;
        });
    }
}
