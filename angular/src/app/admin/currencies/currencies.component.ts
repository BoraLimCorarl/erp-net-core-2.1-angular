import { Component, OnInit, Injector, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { CurrencyServiceProxy, GetCurrencyListInput } from '@shared/service-proxies/service-proxies';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';

@Component({
    selector: 'app-currencies',
    templateUrl: './currencies.component.html',
    styleUrls: ['./currencies.component.css'],
    animations: [appModuleAnimation()],
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CurrenciesComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filterText: GetCurrencyListInput;
    indexSkipCount: number = 0;
    canSync: boolean = this.permission.isGranted(PermissionName.host.client.currency.sync);
    constructor(injector: Injector, private _currencyService: CurrencyServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.filterText = new GetCurrencyListInput();
    }

    getLists(event?: LazyLoadEvent): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.primengTableHelper.showLoadingIndicator();
        this._currencyService.getList(
            this.filterText.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.indexSkipCount
        ).subscribe((result) => {
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.isLoading = false;
        });
    }

    sync(): void {
        this._currencyService.sync().subscribe((result) => {
            this.getLists();
        });
    }
}
