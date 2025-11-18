import { AbpSessionService } from '@abp/session/abp-session.service';
import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { accountModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { SessionServiceProxy, UpdateUserSignInTokenOutput } from '@shared/service-proxies/service-proxies';
import { RecaptchaComponent } from 'ng-recaptcha';
import { UrlHelper } from 'shared/helpers/UrlHelper';
import { AppConsts } from '../../shared/AppConsts';
import { ExternalLoginProvider, LoginService } from './login.service';
import { EmailValidator } from '@angular/forms';
import { environment } from 'environments/environment';

@Component({
    templateUrl: './login.component.html',
    animations: [accountModuleAnimation()]
})
export class LoginComponent extends AppComponentBase implements OnInit {
    submitting = false;
    isMultiTenancyEnabled: boolean = this.multiTenancy.isEnabled;
    signUpEnable : boolean;
    @ViewChild('recaptchaRef') recaptchaRef: RecaptchaComponent;
    recaptchaSiteKey: string = AppConsts.recaptchaSiteKey;
    captchaResponse?: string;

    constructor(
        injector: Injector,
        public loginService: LoginService,
        private _router: Router,
        private _sessionService: AbpSessionService,
        private _sessionAppService: SessionServiceProxy
    ) {
        super(injector);

        document.title = "Login - " + this.appSession.application.name;
    }

    get multiTenancySideIsTeanant(): boolean {
        return this._sessionService.tenantId > 0;
    }

    get isTenantSelfRegistrationAllowed(): boolean {
        return this.setting.getBoolean('App.TenantManagement.AllowSelfRegistration');
    }

    get isSelfRegistrationAllowed(): boolean {
        if (!this._sessionService.tenantId) {
            return false;
        }

        return this.setting.getBoolean('App.UserManagement.AllowSelfRegistration');
    }

    get useCaptcha(): boolean {
        return this.setting.getBoolean('App.UserManagement.UseCaptchaOnLogin');
    }

    captchaResolved(captchaResponse: string): void {
        this.captchaResponse = captchaResponse;
        this.requestLogin();
    }

    ngOnInit(): void {
        this.signUpEnable = this.appSession != null ? this.appSession.application.enableSetup : false;  
        if (this._sessionService.userId > 0 && UrlHelper.getReturnUrl() && UrlHelper.getSingleSignIn()) {
            this._sessionAppService.updateUserSignInToken()
                .subscribe((result: UpdateUserSignInTokenOutput) => {
                    const initialReturnUrl = UrlHelper.getReturnUrl();
                    const returnUrl = initialReturnUrl + (initialReturnUrl.indexOf('?') >= 0 ? '&' : '?') +
                        'accessToken=' + result.signInToken +
                        '&userId=' + result.encodedUserId +
                        '&tenantId=' + result.encodedTenantId;

                    location.href = returnUrl;
                });
        }

        let state = UrlHelper.getQueryParametersUsingHash().state;
        if (state && state.indexOf('openIdConnect') >= 0) {
            this.loginService.openIdConnectLoginCallback({});
        }
    }

    login(): void {
        if (this.useCaptcha) {
            this.recaptchaRef.execute();
        } else {
            this.requestLogin();
        }        
    }

    private requestLogin() {
        this.submitting = true;
        this.loginService.authenticateModel.captchaResponse = this.captchaResponse;
        this.loginService.authenticateModel.clientId = environment.clientId,     
        this.loginService.authenticate(
            () => {
                this.submitting = false;
                if (this.recaptchaRef) {
                    this.recaptchaRef.reset();
                }
            }
        );
    }

    externalLogin(provider: ExternalLoginProvider) {
        this.loginService.externalAuthenticate(provider);
    }

    gotoSignUpPage() { 
        this._router.navigate(['account/sign-up']);
    }
}
