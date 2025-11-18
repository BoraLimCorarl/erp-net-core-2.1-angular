import { Component, Injector, OnInit, ViewContainerRef, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { AppConsts } from '@shared/AppConsts';
import { AppComponentBase } from '@shared/common/app-component-base';
import { AppUiCustomizationService } from '@shared/common/ui/app-ui-customization.service';
import * as _ from 'lodash';
import * as moment from 'moment';
import { LoginService } from './login/login.service';
import { AccountServiceProxy, IsTenantAvailableInput, IsTenantAvailableOutput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { AppTenantAvailabilityState } from '@shared/AppEnums';

@Component({
    templateUrl: './account.component.html',
    styleUrls: [
        './account.component.less'
    ],
    encapsulation: ViewEncapsulation.None
})
export class AccountComponent extends AppComponentBase implements OnInit {

    private viewContainerRef: ViewContainerRef;

    currentYear: number = moment().year();
    remoteServiceBaseUrl: string = AppConsts.remoteServiceBaseUrl;
    tenantChangeDisabledRoutes: string[] = ['select-edition', 'buy', 'upgrade', 'extend', 'register-tenant'];
    tenancyName : string = null;
    isHaveSubDomain : boolean = false;
    saving : boolean = false;
    isMultiTenancyEnabled : boolean = false;
    signUpEnable = false;
    public constructor(
        injector: Injector,
        private _router: Router,
        private _loginService: LoginService,
        private _uiCustomizationService: AppUiCustomizationService,
        private _accountService: AccountServiceProxy,
        viewContainerRef: ViewContainerRef
    ) {
        super(injector);

        // We need this small hack in order to catch application root view container ref for modals
        this.viewContainerRef = viewContainerRef;
    }
    
    // old code
    // showTenantChange(): boolean {
    //     if (!this._router.url) {
    //         return false;
    //     }

    //     if (_.filter(this.tenantChangeDisabledRoutes, route => this._router.url.indexOf('/account/' + route) >= 0).length) {
    //         return false;
    //     }

    //     return abp.multiTenancy.isEnabled && !this.supportsTenancyNameInUrl();
    // }

    useFullWidthLayout(): boolean {
        return this._router.url.indexOf('/account/select-edition') >= 0;
    }

    ngOnInit(): void {  
        this.signUpEnable = this.appSession.application.enableSetup;   
         this.isMultiTenancyEnabled = abp.multiTenancy.isEnabled;
        this.tenancyName = this.appSession != undefined && this.appSession.tenant != undefined ? this.appSession.tenant.tenancyName : 
                            abp.utils.getCookieValue(AppConsts.tenantcyCookie) ? abp.utils.getCookieValue(AppConsts.tenantcyCookie) : null;
        this.isHaveSubDomain  = this.tenancyName != null;
        this._loginService.init();
        document.body.className = this._uiCustomizationService.getAccountModuleBodyClass();
    }
    saveSubDomain(){
        if (this.tenancyName != undefined && this.tenancyName.toLocaleLowerCase() == 'host') {
            abp.multiTenancy.setTenantIdCookie(undefined);
            let expiredDate = new Date();
            expiredDate.setHours(expiredDate.getHours() + 24);
            var t = AppConsts.tenantcyCookie;
            abp.utils.setCookieValue(AppConsts.tenantcyCookie, "HOST", expiredDate , AppConsts.appBaseUrl);        
           // location.reload();
            this.isHaveSubDomain = true;
            return;
        }
        let input = new IsTenantAvailableInput();
        input.tenancyName = this.tenancyName;
        this.saving = true;
        this._accountService.isTenantAvailable(input)
            .pipe(finalize(() => { this.saving = false; }))
            .subscribe((result: IsTenantAvailableOutput) => {
                switch (result.state) {
                    case AppTenantAvailabilityState.Available:
                        abp.multiTenancy.setTenantIdCookie(result.tenantId);                    
                      //  location.reload();
                        this.isHaveSubDomain = true;
                        return;
                    case AppTenantAvailabilityState.InActive:
                        this.message.warn(this.l('TenantIsNotActive', this.tenancyName));
                        break;
                    case AppTenantAvailabilityState.NotFound: //NotFound
                        this.message.warn(this.l('ThereIsNoTenantDefinedWithName{0}', this.tenancyName));
                        break;
                }
            });
    }

    showTenantChange() {          
        this.isHaveSubDomain = false;    
    }

    goToHome(): void {
        (window as any).location.href = '/';
    }

    getBgUrl(): string {
        return 'url(./assets/metronic/dist/html/' + this.ui.getTheme() + '/assets/demo/' + this.ui.getTheme() + '/media/img/bg/bg-4.jpg)';
    }

    private supportsTenancyNameInUrl() {
        return (AppConsts.appBaseUrlFormat && AppConsts.appBaseUrlFormat.indexOf(AppConsts.tenancyNamePlaceHolderInUrl) >= 0);
    }

    gotoSignUpPage() {          
         this._router.navigate(['account/sign-up']);
    }
}
