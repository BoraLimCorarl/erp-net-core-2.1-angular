import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { AccountServiceProxy } from '@shared/service-proxies/service-proxies';
import { TenantChangeModalComponent } from './tenant-change-modal.component';
import { AppConsts } from '@shared/AppConsts';

@Component({
    selector: 'tenant-change',
    template:
    `<span *ngIf="isMultiTenancyEnabled">
        <span *ngIf="tenancyName" title="{{name}}"><strong>{{tenancyName}}</strong></span>
        <span *ngIf="!tenancyName">{{l("Host")}}</span>
        (<a href="javascript:;" (click)="showChangeModal()">{{l("Change")}}</a>)
        <tenantChangeModal #tenantChangeModal></tenantChangeModal>
    </span>`
})
export class TenantChangeComponent extends AppComponentBase implements OnInit {

    @ViewChild('tenantChangeModal') tenantChangeModal: TenantChangeModalComponent;

    tenancyName: string;
    name: string;

    constructor(
        injector: Injector,
        private _accountService: AccountServiceProxy
        ) {
        super(injector);
    }

    ngOnInit() {
    
        this.tenancyName = this.appSession != undefined && this.appSession.tenant != undefined ? this.appSession.tenant.tenancyName : 
        abp.utils.getCookieValue(AppConsts.tenantcyCookie) ? abp.utils.getCookieValue(AppConsts.tenantcyCookie) : null;
            this.name = this.appSession != null && this.appSession.tenant != undefined ? this.appSession.tenant.name : null;
        
    }

    get isMultiTenancyEnabled(): boolean {
        return abp.multiTenancy.isEnabled;
    }

    showChangeModal(): void {
        this.tenantChangeModal.show(this.tenancyName);
    }
}
