import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FormatServiceProxy, GetFormatListInput } from '@shared/service-proxies/service-proxies';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/table';
@Component({
  selector: 'app-format-settings',
  templateUrl: './format-settings.component.html',
  styleUrls: ['./format-settings.component.css'],
  animations: [appModuleAnimation()]
})
export class FormatSettingsComponent extends AppComponentBase implements OnInit {


    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filterText: GetFormatListInput;
    canSync: boolean = this.permission.isGranted(PermissionName.host.client.format.sync);
    indexSkipCount: number = 0;
    constructor(injector: Injector, private _formatService: FormatServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.filterText = new GetFormatListInput();
    }

    getLists(event?: LazyLoadEvent): void {
        this.indexSkipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
        this.primengTableHelper.showLoadingIndicator();
        this._formatService.getList(
            this.filterText.filter,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.indexSkipCount
        ).subscribe((result) => {
            this.primengTableHelper.isLoading = false;
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
        });
    }

    sync(): void {
        this._formatService.sync().subscribe((result) => {
            this.getLists();
        });
    }
}
