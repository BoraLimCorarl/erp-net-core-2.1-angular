import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ImpersonationService } from '@app/admin/users/impersonation.service';
import { CommonLookupModalComponent } from '@app/shared/common/lookup/common-lookup-modal.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CommonLookupServiceProxy, EntityDto, EntityDtoOfInt64, FindUsersInput, GetSubscriptionInput, GetTenantEditionInput, HostMaintanceServiceProxy, HostTenantListInput, NameValueDto, TenantListDto, TenantServiceProxy } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { CreateTenantModalComponent } from './create-tenant-modal.component';
import { EditTenantModalComponent } from './edit-tenant-modal.component';
import { TenantFeaturesModalComponent } from './tenant-features-modal.component';
import { BsModalService } from '@node_modules/ngx-bootstrap';
import { RenewSubscriptionComponent } from './renew-subscription/renew-subscription.component';

@Component({
    selector: 'admin-tenant',
    templateUrl: './tenants.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})
export class TenantsComponent extends AppComponentBase implements OnInit {

    // @ViewChild('impersonateUserLookupModal') impersonateUserLookupModal: CommonLookupModalComponent;
    @ViewChild('createTenantModal') createTenantModal: CreateTenantModalComponent;
    @ViewChild('editTenantModal') editTenantModal: EditTenantModalComponent;
    @ViewChild('tenantFeaturesModal') tenantFeaturesModal: TenantFeaturesModalComponent;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;

    subscriptionDateRange: Date[] = [moment().startOf('day').toDate(), moment().add(30, 'days').endOf('day').toDate()];
    creationDateRange: Date[] = [moment().startOf('day').toDate(), moment().endOf('day').toDate()];
    toDate: Date = new Date();

    filters: {
        filterText: string;
        creationDateRangeActive: boolean;
        subscriptionEndDateRangeActive: boolean;
        selectedEditionId: number;
    } = <any>{};

    constructor(
        injector: Injector,
        private _tenantService: TenantServiceProxy,
        private _activatedRoute: ActivatedRoute,
        private _commonLookupService: CommonLookupServiceProxy,
        private _impersonationService: ImpersonationService,
        private _hostMaintanceService: HostMaintanceServiceProxy,
        private modalService: BsModalService,
    ) {
        super(injector);
        this.setFiltersFromRoute();
    }

    setFiltersFromRoute(): void {
        if (this._activatedRoute.snapshot.queryParams['subscriptionEndDateStart'] != null) {
            this.filters.subscriptionEndDateRangeActive = true;
            this.subscriptionDateRange[0] = moment(this._activatedRoute.snapshot.queryParams['subscriptionEndDateStart']).toDate();
        } else {
            this.subscriptionDateRange[0] = moment().startOf('day').toDate();
        }

        if (this._activatedRoute.snapshot.queryParams['subscriptionEndDateEnd'] != null) {
            this.filters.subscriptionEndDateRangeActive = true;
            this.subscriptionDateRange[1] = moment(this._activatedRoute.snapshot.queryParams['subscriptionEndDateEnd']).toDate();
        } else {
            this.subscriptionDateRange[1] = moment().add(30, 'days').endOf('day').toDate();
        }

        if (this._activatedRoute.snapshot.queryParams['creationDateStart'] != null) {
            this.filters.creationDateRangeActive = true;
            this.creationDateRange[0] = moment(this._activatedRoute.snapshot.queryParams['creationDateStart']).toDate();
        } else {
            this.creationDateRange[0] = moment().add(-7, 'days').startOf('day').toDate();
        }

        if (this._activatedRoute.snapshot.queryParams['creationDateEnd'] != null) {
            this.filters.creationDateRangeActive = true;
            this.creationDateRange[1] = moment(this._activatedRoute.snapshot.queryParams['creationDateEnd']).toDate();
        } else {
            this.creationDateRange[1] = moment().endOf('day').toDate();
        }
    }

    ngOnInit(): void {
        this.filters.filterText = this._activatedRoute.snapshot.queryParams['filterText'] || '';

        // this.impersonateUserLookupModal.configure({
        //     title: this.l('SelectAUser'),
        //     dataSource: (skipCount: number, maxResultCount: number, filter: string, tenantId?: number) => {
        //         let input = new FindUsersInput();
        //         input.filter = filter;
        //         input.maxResultCount = maxResultCount;
        //         input.skipCount = skipCount;
        //         input.tenantId = tenantId;
        //         return this._commonLookupService.findUsers(input);
        //     }
        // });
    }

    getTenants(event?: LazyLoadEvent) {
        if (this.primengTableHelper.shouldResetPaging(event)) {
            this.paginator.changePage(0);

            return;
        }

        this.primengTableHelper.showLoadingIndicator();

        this._tenantService.getTenants(
            this.filters.filterText,
            this.filters.subscriptionEndDateRangeActive ? moment(this.toDate) : undefined,
            this.filters.subscriptionEndDateRangeActive ? moment(this.toDate) : undefined,
            this.filters.creationDateRangeActive ? moment(this.creationDateRange[0]) : undefined,
            this.filters.creationDateRangeActive ? moment(this.creationDateRange[1]) : undefined,
            this.filters.selectedEditionId,
            this.filters.selectedEditionId !== undefined && (this.filters.selectedEditionId + '') !== '-1',
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe(result => {
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.hideLoadingIndicator();
        });
    }

    // showUserImpersonateLookUpModal(record: any): void {
    //     this.impersonateUserLookupModal.tenantId = record.id;
    //     this.impersonateUserLookupModal.show();
    // }

    unlockUser(record: any): void {
        this._tenantService.unlockTenantAdmin(new EntityDtoOfInt64({ id: record.id })).subscribe(() => {
            this.notify.success(this.l('UnlockedTenandAdmin', record.name));
        });
    }

    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    createTenant(): void {
        this.createTenantModal.show();
    }
    syncStaticRole(params? :any) {
        var obj = new GetTenantEditionInput({
            id : params != undefined ? params.id : undefined,
            editionId : params  != undefined ? params.editionId : undefined,
        });
        var input = new HostTenantListInput({
             tenants: params != undefined ? [obj] : [],
             roleName: ""
        });
        this.message.confirm(
            this.l('TenantSyncStaticWarningMessage'),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._hostMaintanceService.assignPermissionsToStaticRoles(input).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );


   
       
    }
    deleteTenant(tenant: TenantListDto): void {
        this.message.confirm(
            this.l('TenantDeleteWarningMessage', tenant.tenancyName),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.deleteTenant(tenant.id).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('SuccessfullyDeleted'));
                    });
                }
            }
        );
    }

    enableTenant(tenant: TenantListDto): void {
        var input = new EntityDto ();
        input.id = tenant.id;
        this.message.confirm(
            this.l('EnableWarningMessage', tenant.tenancyName),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.enable(input).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('SuccessfullyDeleted'));
                    });
                }
            }
        );
    }

    disableTenant(tenant: TenantListDto): void {
        var input = new EntityDto ();
                    input.id = tenant.id;
        this.message.confirm(
            this.l('DisableWarningMessage', tenant.tenancyName),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.disable(input).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('SuccessfullyDeleted'));
                    });
                }
            }
        );
    }

    // impersonateUser(item: NameValueDto): void {
    //     this._impersonationService
    //         .impersonate(
    //             parseInt(item.value),
    //             this.impersonateUserLookupModal.tenantId
    //         );
    // }

    renewSubscription(param) {
        var data = new GetSubscriptionInput();
        data.id = param.subscription.id;
        data.duration = param.subscription.duration;
        data.editionId = param.subscription.editionId;
        data.durationType = param.subscription.durationType;
        data.endDate = param.subscription.endDate;
        data.unlimited = param.subscription.unlimited;
        data.tenantId = param.id;
        data.startDate = param.subscription.startDate;
        data.isTrail = param.subscription.isTrail;
        data.showWarning = param.subscription.showWarning;
        data.packageId = param.subscription.packageId;
        data.subscriptionDate = param.subscription.subscriptionDate;
        let modalRef = this.modalService.show(
            RenewSubscriptionComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    input: data,
                    tenantName: param.name,
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }



    disableDebugMode(params: any): void {
        this.message.confirm(
            this.l('DebugModeDisableWarningMessage', params.tenancyName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._tenantService.disableDebugMode(data).subscribe((result) => {
                        this.reloadPage();
                    });
                }
            }
        );
    }

    enableDebugMode(params: any): void {
        this.message.confirm(
            this.l('DebugModeEnableWarningMessage', params.tenancyName),
            (isConfirmed) => {
                if (isConfirmed) {
                    let data = new EntityDtoOfInt64({ id: params.id });
                    this._tenantService.enableDebugMode(data).subscribe((result) => {
                        this.reloadPage();
                    });
                }
            }
        );
    }


}
