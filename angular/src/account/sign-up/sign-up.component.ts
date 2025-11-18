import { Component, Injector, OnInit, ViewContainerRef, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConsts } from '@shared/AppConsts';
import { AppComponentBase } from '@shared/common/app-component-base';
import { AppUiCustomizationService } from '@shared/common/ui/app-ui-customization.service';
import * as _ from 'lodash';
import * as moment from 'moment';
import { AccountServiceProxy, CreateOrUpdateSignUpInput, GenerateTokenInput, IsTenantAvailableInput, IsTenantAvailableOutput, SignUpServiceProxy, VerifyTokenInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { AppTenantAvailabilityState } from '@shared/AppEnums';
import { NgForm } from '@angular/forms';
import { Guid } from 'guid-typescript';
import { environment } from 'environments/environment';
import { PixelService } from '@app/admin/shared/PixelService/pixel-service';

@Component({
    templateUrl: './sign-up.component.html',
    styleUrls: [
        './sign-up.component.less'
    ],
    encapsulation: ViewEncapsulation.None
})
export class SignUpComponent extends AppComponentBase implements OnInit {
    private viewContainerRef: ViewContainerRef;
    currentYear: number = moment().year();
    remoteServiceBaseUrl: string = AppConsts.remoteServiceBaseUrl;
    tenantChangeDisabledRoutes: string[] = ['select-edition', 'buy', 'upgrade', 'extend', 'register-tenant'];
    tenancyName: string = null;
    isHaveSubDomain: boolean = false;
    saving: boolean = false;
    isMultiTenancyEnabled: boolean = false;
    firstName = "";
    lastName = "";
    phoneNumber = "";
    phoneNumberError: boolean = true;
    phoneNumberErrorInContact: boolean = true;
    isSubmitted: boolean = false;
    isValidPhoneNumber: boolean;
    isVerifyCode: number = 1;
    first: string = "";
    second: string = "";
    third: string = "";
    fourth: string = "";
    fifth: string = "";
    six: string = "";
    hidenEmail: string = "";
    displayCount: any;
    isDisplayResend: boolean = false;
    polocyDescription :string;
    model: CreateOrUpdateSignUpInput = new CreateOrUpdateSignUpInput();
    modelGenerateToken: GenerateTokenInput = new GenerateTokenInput();
    modelVerifyToken: VerifyTokenInput = new VerifyTokenInput();
    link : any;
    weSendingYouaConformationEmail :string;
    public constructor(
        injector: Injector,
        viewContainerRef: ViewContainerRef,
        private _router: Router,
        private _uiCustomizationService: AppUiCustomizationService,
        private _signUpService: SignUpServiceProxy,
        private pixel: PixelService,
        private _route: ActivatedRoute,
    ) {
        super(injector);
        document.title = this.l("SignUp") + " - " + this.appSession.application.name;
    
        this.viewContainerRef = viewContainerRef;
    }

    useFullWidthLayout(): boolean {
        return this._router.url.indexOf('/account/select-edition') >= 0;
    }
    ngOnInit(): void {
        this.polocyDescription = this.l("PolocyDescription",this.appSession.application.name);
        this.isMultiTenancyEnabled = abp.multiTenancy.isEnabled;
        this.tenancyName = this.appSession != undefined && this.appSession.tenant != undefined ? this.appSession.tenant.tenancyName :
            abp.utils.getCookieValue(AppConsts.tenantcyCookie) ? abp.utils.getCookieValue(AppConsts.tenantcyCookie) : null;
        this.isHaveSubDomain = this.tenancyName != null;
        document.body.className = this._uiCustomizationService.getAccountModuleBodyClass();  
        this.pixel.initialize();
        this.pixel.track("PageView"); 
        this.link = this.appSession.application;
        this.weSendingYouaConformationEmail = this.l("WeSendingYouaConformationEmail",this.link.name);
      
            
    }
    onRevokeConsent(): void {
        this.pixel.remove();
      }
    goBack() {   
        this.onRevokeConsent();
        this.backToPrevious();   
      
    }  
    verifyCode(form: NgForm) {

        if (form.invalid) return;

        this.convertEmail();
        this.isSubmitted = true;
       
        this.timer(1);
        if (form.valid) {
            this.modelGenerateToken.token = this.modelGenerateToken.token != undefined ? this.modelGenerateToken.token : Guid.create().toString();
            this.model.referralCode = this._route.snapshot.params['id'];
            this.modelGenerateToken.signUpInput = this.model;
            this.modelGenerateToken.clientId = environment.clientId,
            this._signUpService.generateCodeAndPutToCache(this.modelGenerateToken)
                .pipe(finalize(() => this.isSubmitted = false))
                .subscribe((result) => {
                    this.isVerifyCode = 2;
                },
                err => {
                    this.isSubmitted = false;
                });
        }
        else {
            this.isSubmitted = false;
        }
    }
    resendEmail() {
        this.isDisplayResend = false;    
        this.timer(1);
        this.modelGenerateToken.token = this.modelGenerateToken.token != undefined ? this.modelGenerateToken.token : Guid.create().toString();
        this.modelGenerateToken.signUpInput = this.model;
        this.modelGenerateToken.clientId = environment.clientId,
            this._signUpService.generateCodeAndPutToCache(this.modelGenerateToken)
                .pipe(finalize(() => this.isSubmitted = false))
                .subscribe((result) => {                                                 
                });
    }

    convertEmail() {
        let name = this.model.email.substring(0, this.model.email.indexOf("@"))
        let first = Array.from(name)[0];
        let sec = Array.from(name)[1];
        let third = name.charAt(name.length - 1);
        let last = this.model.email.charAt(this.model.email.length - 1);
        let before = this.model.email.substring(this.model.email.indexOf("@") + 1)[0];
        this.hidenEmail = first + sec + "****" + third + "@" + before + "*******" + last;
    }

    timer(minute) {
        // let minute = 1;
        let seconds: number = minute * 35;
        let textSec: any = "0";
        let statSec: number = 35;

        // const prefix = minute < 10 ? "0" : "";

        const timer = setInterval(() => {
            seconds--;
            if (statSec != 0) statSec--;
            else statSec = 34;

            if (statSec < 10) {
                textSec = "0" + statSec;
            } else textSec = statSec;

            this.displayCount = textSec;

            if (seconds == 0) {
                this.isDisplayResend = true;
                clearInterval(timer);
            }
        }, 1000);
    }


    verifyCodeBack(param: number) {
        this.isVerifyCode = param;
    }

    verifyCodeToSaveData() {
        this.isSubmitted = false;
        this.model.referralCode = this._route.snapshot.params['id'];
        this.modelVerifyToken.token = this.modelGenerateToken.token;
        this.modelVerifyToken.clientId = environment.clientId,
            this.modelVerifyToken.code = this.first + this.second + this.third + this.fourth + this.fifth + this.six;
        this.modelVerifyToken.signUpInput = this.model;
        this._signUpService.verifyCodeFromCache(this.modelVerifyToken)
            .pipe(finalize(() => this.isSubmitted = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.isVerifyCode = 3;             
                this.pixel.track("Lead",{content_category: "ZoBookk",content_name: "Sign Up"});
              
            });
    }
    // Start Functionality for check phone number is valid
    hasError($event) {
        //console.log($event);
        this.phoneNumberError = $event;
    }

    getNumber($event) {
        //console.log($event);
        this.phoneNumber = $event;
    }

    onCountryChange($event) {
        //console.log($event);
    }


    getTelephoneNumber($event, index: number) {
        //  this.model.contactPersons[index].phoneNumber = $event;
    }
    hasErrorInContactPhone($event) {
        this.phoneNumberErrorInContact = $event;
    }
    goToHome(): void {
        (window as any).location.href = '/';
    }

    moveNext(model, target: HTMLInputElement, previous?: HTMLInputElement,  event?: KeyboardEvent) {

        if (event.keyCode == 8 || event.keyCode == 46 || event.key == "Backspace" || event.key == "Delete") {
            if (previous) {
                previous.focus();
                previous.select();
            }
        }
        else {
            if (target) {
                target.focus();
                target.select();
            }
        }        
    }
}
