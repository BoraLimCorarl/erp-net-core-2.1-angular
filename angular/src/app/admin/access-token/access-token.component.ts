import { Component, Injector, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RecaptchaComponent } from 'ng-recaptcha';
import { AppConsts } from '../../../shared/AppConsts';
import { TokenAuthServiceProxy, AuthenticateModel, AuthenticateResultModel, GetTokenOutput } from '../../../shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { environment } from 'environments/environment';

@Component({
    templateUrl: './access-token.component.html',
    animations: [appModuleAnimation()]
})
export class AccessTokenComponent extends AppComponentBase {

    authenticateModel: AuthenticateModel = new AuthenticateModel();
    @ViewChild('recaptchaRef') recaptchaRef: RecaptchaComponent;
    recaptchaSiteKey: string = AppConsts.recaptchaSiteKey;
    captchaResponse?: string;
    submitting = false;
    accessToken: string = "";
    errorMessage: string = "";

    constructor(
        injector: Injector,
        private _tokenAuthService: TokenAuthServiceProxy,
    ) {
        super(injector);
    }

    get useCaptcha(): boolean {
        return this.setting.getBoolean('App.UserManagement.UseCaptchaOnLogin');
    }

    login(): void {
        if (this.useCaptcha) {
            this.recaptchaRef.execute();
        } else {
            this.requestLogin();
        }
    }

    captchaResolved(captchaResponse: string): void {
        this.captchaResponse = captchaResponse;
        this.requestLogin();
    }

    private requestLogin()
    {
        this.submitting = true;
        this.authenticateModel.captchaResponse = this.captchaResponse;
        this.authenticateModel.clientId = environment.clientId,  
        this._tokenAuthService
            .refreshToken(this.authenticateModel)
            .pipe(finalize(() => { this.submitting = false; }))
            .subscribe((result: GetTokenOutput) => {
                if(result){
                     this.accessToken = result.token;
                    this.submitting = false;
                    if (this.recaptchaRef) {
                        this.recaptchaRef.reset();
                    }
                }

            });


    }



}
