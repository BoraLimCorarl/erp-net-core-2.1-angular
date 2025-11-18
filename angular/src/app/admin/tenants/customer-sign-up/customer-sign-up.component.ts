import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ImpersonationService } from '@app/admin/users/impersonation.service';
import { CommonLookupModalComponent } from '@app/shared/common/lookup/common-lookup-modal.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CommonLookupServiceProxy, EntityDtoOfGuid, EntityDtoOfInt64, FindUsersInput, GetSubscriptionInput, NameValueDto, SignUpServiceProxy, TenantListDto, TenantServiceProxy, LinkTenantInput, EnumStatus, UpdateStatusInput, EnumStatus2 } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { BsModalService } from '@node_modules/ngx-bootstrap';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CreateCustomerSignUpComponent } from './create-customer-sign-up.component';
import { UpdateCustomerSignUpComponent } from './update-customer-sign-up.component';
import { CreateTenantModalComponent } from '../create-tenant-modal.component';
import { LinkTenantComponent } from './link-tenant.component.component';

@Component({
    selector: 'customer-sign-up',
    templateUrl: './customer-sign-up.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})
export class CustomerSignUpComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    canDelete: boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.delete);
    canEnable: boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.enable);
    canDisable: boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.disable);
    canEdit: boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.edit);
    canView: boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.view);
    canCreate: boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.create);
    canUpdateStatus : boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.updateStatus);
    canLinkTenant: boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.linkTenant);   
    listSubscriptionStatus : any[];
    status: number | undefined;
    isConvert: boolean;
    referrals : any[] = [];
    listStatus : any[]= [];
    @ViewChild('createTenantModal') createTenantModal: CreateTenantModalComponent;
    filters: {
        filterText: string;
        isActive: boolean  ,
        referrals: Array<number>,  
        status : Array<EnumStatus>  
    } = <any>{};

    constructor(
        injector: Injector,
        private _tenantService: SignUpServiceProxy,
        private _activatedRoute: ActivatedRoute,
        private modalService: BsModalService,
    ) {
        super(injector);

    }

    ngOnInit(): void {     
    }

    onStatusChange(event?: number) {      
            this.filters.isActive = event == 0 ? false : event == 1 ? true : undefined;
            this.isConvert = undefined;     
        this.getSignUps();
    }
    onSubScriptionStatusChange(event?: number){
        this.filters.status = event == 0 ? [EnumStatus._0] : event == 1 ? [EnumStatus._1] : event == 2 ? [EnumStatus._2]: undefined;
        this.isConvert = undefined;     
    this.getSignUps();
    }
    getSignUps(event?: LazyLoadEvent) {
        if (this.primengTableHelper.shouldResetPaging(event)) {
            this.paginator.changePage(0);

            return;
        }
        this.primengTableHelper.showLoadingIndicator();
        this.filters.referrals = this.referrals;
        this.filters.status = this.listStatus;
        this._tenantService.getList(
            this.filters.isActive,
            this.isConvert,
            this.filters.referrals,
            this.filters.status,
            this.filters.filterText,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe(result => {
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.hideLoadingIndicator();
        });
    }

    search(){
        this.getSignUps();
    }

    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    deleteSignUp(param: any): void {
        let data = new EntityDtoOfGuid({ id: param.id });
        this.message.confirm(
            this.l('DeleteWarningMessage', param.signUpCode),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.delete(param.id).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    disableSignUp(param: any): void {
        let data = new EntityDtoOfGuid({ id: param.id });
        this.message.confirm(
            this.l('DisableWarningMessage', param.signUpCode),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.disable(data).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    noteLigible(param: any): void {
        let data = new UpdateStatusInput();
        data.id = param.id;
        data.status = 3;
        this.message.confirm(
            this.l('NotELigibleWarningMessage', param.signUpCode),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.updateStaus(data).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }
    pending(param: any): void {
        let data = new UpdateStatusInput();
        data.id = param.id;
        data.status = 0;
        this.message.confirm(
            this.l('PenddingWarningMessage', param.signUpCode),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.updateStaus(data).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    enableSignUp(param: any): void {
        let data = new EntityDtoOfGuid({ id: param.id });
        this.message.confirm(
            this.l('EnableWarningMessage', param.signUpCode),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.enable(data).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    linkTenant(param: any) {

        let modalRef = this.modalService.show(
            LinkTenantComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: param
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    createCustomerRegister() {
        let modalRef = this.modalService.show(
            CreateCustomerSignUpComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    updateCustomerRegister(param: any) {
        let modalRef = this.modalService.show(
            UpdateCustomerSignUpComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    Id: param.id
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    viewCustomerRegister(param: any) {
        let modalRef = this.modalService.show(
            UpdateCustomerSignUpComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    Id: param.id,
                    isDetail: true
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    convertCustomerRegisterToTenant(param: any) {
        this.createTenantModal.show(param.id);
    }

}
