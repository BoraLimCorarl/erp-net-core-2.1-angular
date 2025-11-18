import { Component, Injector, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { accountModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { AccountServiceProxy, SendEmailActivationLinkInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { RecaptchaComponent } from 'ng-recaptcha';
import { AppConsts } from '../../shared/AppConsts';

@Component({
    templateUrl: './email-activation.component.html',
    animations: [accountModuleAnimation()]
})
export class EmailActivationComponent extends AppComponentBase {

    model: SendEmailActivationLinkInput = new SendEmailActivationLinkInput();
    saving = false;

    @ViewChild('recaptchaRef2') recaptchaRef: RecaptchaComponent;
    recaptchaSiteKey: string = AppConsts.recaptchaSiteKey;
    captchaResponse?: string;

    constructor (
        injector: Injector,
        private _accountService: AccountServiceProxy,
        private _router: Router
        ) {
        super(injector);
    }

    save(): void {
        if (this.useCaptcha) {
            this.recaptchaRef.execute();
        } else {
            this.requestSave();
        }
    }

    requestSave(): void {
        this.saving = true;

        this.model.captchaResponse = this.captchaResponse;

        this._accountService.sendEmailActivationLink(this.model)
            .pipe(finalize(() => { this.saving = false; }))
            .subscribe(() => {
                this.message.success(this.l('ActivationMailSentMessage'), this.l('MailSent')).then(() => {
                    this._router.navigate(['account/login']);
                });
                if (this.recaptchaRef) {
                    this.recaptchaRef.reset();
                }
            });
    }

    get useCaptcha(): boolean {
        return this.setting.getBoolean('App.UserManagement.UseCaptchaOnLogin');
    }

    captchaResolved(captchaResponse: string): void {
        this.captchaResponse = captchaResponse;
        this.requestSave();
    }
}
