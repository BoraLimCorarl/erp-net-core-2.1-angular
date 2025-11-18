import { Component, OnInit, Injector, ViewChild, ViewEncapsulation, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { AccountCycleServiceProxy, CreateOrUpdateCache } from '@shared/service-proxies/service-proxies';

import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';

import { Title } from '@angular/platform-browser';
import { Table } from 'primeng/table';
import { CreateClosePeriodComponent } from '@app/main/close-periods/create-close-period/create-close-period.component';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';

@Component({
    selector: 'app-close-periods',
    templateUrl: './close-periods.component.html',
    styleUrls: ['./close-periods.component.css'],
    animations: [appModuleAnimation()]
})
export class ClosePeriodsComponent extends AppComponentBase implements OnInit {

    numberPageSize: number = 0;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('createClosePeriodComponentModal') createClosePeriodComponentModal: CreateClosePeriodComponent;
    sidebar: number;
    display: boolean;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    displayStatus: boolean = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.closePeriod.create);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.closePeriod.delete);
    tableWidth = {
        no: '40px',
        date: '150px',
        rounding: '200px',
        remark: '120px'
    };
    constructor(injector: Injector,
        private _closePeriodService: AccountCycleServiceProxy,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("ClosePeriod") + this.corarlApp);
    }

    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
    }

    getLists(event?: LazyLoadEvent): void {
        this.setMinHeightTable();
        this.primengTableHelper.showLoadingIndicator();
        this._closePeriodService.getList(
            null,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe(result => {
            this.numberPageSize = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            if (result.totalCount == 0) {
                window.location.reload();
            }
            this.display = false;
        });
    }

    // create new popup
    createNew(): void {
        this.createClosePeriodComponentModal.show();
    }

    //public remove(): void {
    //    this.message.confirm(
    //        this.l('ClosePeriodWarningMessage'),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this._closePeriodService.delete().subscribe((result) => {
    //                    //this.getLists();
    //                    window.location.reload();
    //                });
    //            }
    //        }
    //    );
        
    //}

    remove(): void {
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._closePeriodService.delete()
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                window.location.reload();
            });
    }
}
