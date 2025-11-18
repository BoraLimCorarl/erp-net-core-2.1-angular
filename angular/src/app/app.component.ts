import { AfterViewInit, Component, Injector, Inject, OnInit, ViewContainerRef, ViewChild, HostListener, Renderer2, OnDestroy } from '@angular/core';
import { Router, NavigationEnd, NavigationStart } from '@angular/router';
import { AppConsts } from '@shared/AppConsts';
import { SubscriptionStartType } from '@shared/AppEnums';
import { UrlHelper } from '@shared/helpers/UrlHelper';
import { ChatSignalrService } from 'app/shared/layout/chat/chat-signalr.service';
import * as moment from 'moment';
import { AppComponentBase } from 'shared/common/app-component-base';
import { SignalRHelper } from 'shared/helpers/SignalRHelper';
import { CommonLookupModalComponent } from '@app/shared/common/lookup/common-lookup-modal.component';
import { BsModalService } from 'ngx-bootstrap';
import { MessageConfirmComponent } from './main/locations/message-confirm/message-confirm.component';
import { UpgradePackageComponent } from './main/upgrade-package/upgrade-package.component';
import { DOCUMENT } from '@angular/common';
import { TawkServiceProxy, TawkDto } from '../shared/service-proxies/service-proxies';
import { environment } from 'environments/environment';

@Component({
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.less']
})
export class AppComponent extends AppComponentBase implements OnInit, AfterViewInit, OnDestroy {

    private viewContainerRef: ViewContainerRef;
    private router: Router;
    toggleMenuFooter: boolean;
    subscriptionStartType = SubscriptionStartType;
    installationMode = true;
    isTrail : boolean = false;
    showWarning : boolean = false;
    isExp : boolean = false;
    @ViewChild('chatBarComponent') chatBarComponent;
    @ViewChild('userLookupModal') userLookupModal: CommonLookupModalComponent;

    script = this._renderer.createElement('script');

    public constructor(
        injector: Injector,
        viewContainerRef: ViewContainerRef,
        private _renderer: Renderer2,
        @Inject(DOCUMENT) private _document,
        private _tawkService: TawkServiceProxy,
        private _router: Router,
        private _chatSignalrService: ChatSignalrService,
        private modalService: BsModalService) {
        super(injector);
        this.viewContainerRef = viewContainerRef; // You need this small hack in order to catch application root view container ref (required by ng2 bootstrap modal)
        this.router = _router;
    }

    ngOnInit(): void {
        if (this.appSession.application) {
            SignalRHelper.initSignalR(() => { this._chatSignalrService.init(); });
        }

        this.installationMode = UrlHelper.isInstallUrl(location.href);
        this.isTrail =this.appSession != null && this.appSession.tenant != null && this.appSession.tenant.subscription != null ? this.appSession.tenant.subscription.isTrail : false;
        this.showWarning =this.appSession != null && this.appSession.tenant != null && this.appSession.tenant.subscription != null ? this.appSession.tenant.subscription.showWarning : false;
        this.isExp = this.appSession != null && this.appSession.tenant != null && this.appSession.tenant.subscription != null ? this.appSession.tenant.subscription.isExp : false;
        if(this.isExp){
            var value ="";
            if(this.appSession.tenant.subscription.durationType == 2){
              value = this.appSession.tenant.subscription.duration + "-" + this.l("Day");
            }
            else if(this.appSession.tenant.subscription.durationType == 1){
                value = this.appSession.tenant.subscription.duration + "-" + this.l("Year");
            } 
            else{
                value = this.appSession.tenant.subscription.duration + "-" + this.l("Month");
            }
            this.checkValidation(value);
        }

        this.bindEvent();

        this.initLiveChat();

        window.onbeforeunload = () => this.ngOnDestroy();
    }

    ngOnDestroy() {
        this.logoutChat();
    }

    checkValidation(value : any) {
        let modalRef = this.modalService.show(
            MessageConfirmComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md modal-dialog-centered',
                initialState: {
                    headerTitle: this.isTrail ? this.l('TrailExpiredMessage_Header') : this.l('ExpiredMessage_Header'),
                    bodyTilte: this.isTrail ? this.l("TrailExpiredMessage_Body", value) : this.l("ExpiredMessage_Body",value),
                    isExp : this.isExp,
                },
                ignoreBackdropClick: true,
            }
        );
    }

    upgrade(){
        let modalRef = this.modalService.show(         
            UpgradePackageComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                   
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe(result => {
            if (result) {
               
            }
        });
    }

    subscriptionStatusBarVisible(): boolean {
        return this.appSession.tenantId > 0 &&
            (this.appSession.tenant.isInTrialPeriod ||
                this.subscriptionIsExpiringSoon());
    }

    subscriptionIsExpiringSoon(): boolean {
        if (this.appSession.tenant.subscriptionEndDateUtc) {
            return moment().utc().add(AppConsts.subscriptionExpireNootifyDayCount, 'days') >= moment(this.appSession.tenant.subscriptionEndDateUtc);
        }

        return false;
    }

    ngAfterViewInit(): void {
        abp.signalr.autoConnect = false;
    }


    bindEvent() {
        const seft = this;

        if (!seft.appSession) return;

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {

                let tenantCookie: any = abp.utils.getCookieValue("Abp.TenantId");
                let tenantSession: any = seft.appSession.tenantId;
               
                if (!document.hidden) {

                    if (tenantCookie != tenantSession) window.location.reload();
                }
            }
        });
       
    }

    initLiveChat() {

        if (!this.appSession.application || !this.appSession.application.tawkEnable) return;

        const self = this;
        
        this._tawkService.getTawk("", environment.clientId).subscribe(tawk => {

            let userId = `${tawk.encryptKey}-${self.appSession.tenantId > 0 ? self.appSession.tenantId : 0}-${self.appSession.userId}`;

            self.script.text = `
                var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
                (function () {
                  var s1 = document.createElement("script"), s0 = document.getElementsByTagName("script")[0];
                  s1.async = true;
                  s1.src = 'https://embed.tawk.to/${tawk.propertyId}/${tawk.widgetId}';
                  s1.charset = 'UTF-8';
                  s1.setAttribute('crossorigin', '*');
                  s0.parentNode.insertBefore(s1, s0);
                })();

                Tawk_API.autoStart=false;
                window.Tawk_API = window.Tawk_API || {};

                window.Tawk_API.onStatusChange = function(status){
                    if (status === 'online') {
                       console.log("Tawk now is online");
                       window.Tawk_API.start();
                    }
                };

                window.Tawk_API.loginSuccess = false;

                if (window.Tawk_API.onLoad) delete window.Tawk_API.onLoad;
                window.Tawk_API.onLoad = function(){

                    if(window.Tawk_API.loginSuccess) return;

                    console.log('Tawk loaded');
                    console.log('Begin login');

                    window.Tawk_API.login({
                        hash: '${tawk.hash}',
                        userId: '${userId}',
                        name: {
                            first: '${self.appSession.user ? self.appSession.user.name : ''}',
                            last: '${self.appSession.user ? self.appSession.user.surname : ''}',
                        },
                        tenantId: '${self.appSession.tenantId ? self.appSession.tenantId : 0}',
                        subdomain: '${self.appSession.tenancyName ? self.appSession.tenancyName : 'HOST'}',
                        company: '${self.appSession.tenant ? self.appSession.tenant.name : ''}'
                    },
                    function (error) {
                        if (error != undefined) {
                            console.log(error);
                        }
                        else {

                            if(window.location.pathname !== '/app/main/apps'){
                                window.Tawk_API.showWidget()
                                window.Tawk_API.minimize();
                            }

                            window.Tawk_API.loginSuccess = true;
                            console.log('Login Success');
                        }
                    });
                };
            `;


            self._renderer.appendChild(self._document.body, self.script);
            
            self.waitForTawkLoginSuccess(api => {
                //rounter change event
                self.router.events.subscribe((e) => {
                    if (e instanceof NavigationEnd) {
                        if (e.url == '/app/main/apps') {
                            if (!api.isChatHidden() && !api.isChatMaximized()) api.hideWidget();
                        }
                        else if (api.isChatHidden()) {
                            api.showWidget();
                            api.minimize();
                        }
                    }
                });
            });
        });
        
    }
    
    waitForTawkLoginSuccess(callback: (api: any) => void): void {

        const self = this;

        const intervalId = setInterval(() => {
            if (window['Tawk_API'] && window['Tawk_API'].getStatus && window['Tawk_API'].getStatus() == 'online' && window['Tawk_API'].loginSuccess) {
                callback(window['Tawk_API']);
                clearInterval(intervalId); // Stop checking once the element is found
            }
        }, 1000); // Check every 100 milliseconds
    }

    logoutChat() {

        if (!this.appSession.application || !this.appSession.application.tawkEnable) return;

        if (window['Tawk_API']) {
            console.log("Shutdown");
            window['Tawk_API'].endChat();
            window['Tawk_API'].shutdown();
        }

    }
    
}
