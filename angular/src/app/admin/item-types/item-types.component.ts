import { Component, OnInit, Injector, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ItemTypeServiceProxy, GetItemTypeListInput } from '@shared/service-proxies/service-proxies';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';
import { Table } from 'primeng/table';

@Component({
      selector: 'app-item-types',
      templateUrl: './item-types.component.html',
      styleUrls: ['./item-types.component.css'],
      animations: [appModuleAnimation()],
      encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemTypesComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    filterText: GetItemTypeListInput;
    canSync: boolean = this.permission.isGranted(PermissionName.host.client.itemType.sync);

    constructor(injector: Injector, private _itemTypeService: ItemTypeServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.filterText = new GetItemTypeListInput();
        this.getLists();
    }

    getLists(event?: any): void {
        this.primengTableHelper.showLoadingIndicator();
        this._itemTypeService.getList(
            this.filterText.filter,
        ).subscribe((result) => {
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.isLoading = false;
            this.primengTableHelper.totalRecordsCount = result.items.length;
        });
    }

    sync(): void {
        this._itemTypeService.sync().subscribe((result) => {
            this.getLists();
        });
    }
}
