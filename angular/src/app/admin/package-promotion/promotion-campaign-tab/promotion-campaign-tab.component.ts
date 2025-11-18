import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';
import { CacheService } from '../../../main/shared/cache.service';

@Component({
    selector: 'app-promotion-campaign-tab',
    templateUrl: './promotion-campaign-tab.component.html',
    styleUrls: ['./promotion-campaign-tab.component.css'],
    animations: [appModuleAnimation()]
})
export class PromotionCampaignTabComponent extends AppComponentBase implements OnInit, AfterContentChecked {


    canViewPromotion: boolean = this.isGranted(PermissionName.host.client.packagePromotion.page);
    canViewCampaign: boolean = this.isGranted(PermissionName.host.client.packagePromotion.page);
    cacheName = "promotion-campaign-tab";

    constructor(injector: Injector,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,

    ) {
        super(injector);        
    }

    activeTap: string;


    ngOnInit() {
        this.initTabFromCache();
        this.setTitle();
    }

    initTabFromCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.activeTap = cache && cache != "" ? cache : 'promotionList';
    }

    ngAfterContentChecked() {
        //  this.filter = new GetTaxListInput();
        this.cdref.detectChanges();
    }

    tabClick(tab: string) {
        this.activeTap = tab;
        this._cacheService.setCache(this.cacheName, this.activeTap);

        this.setTitle();
    }

    setTitle() {
        let title = !this.activeTap || this.activeTap == 'promotionList' ? this.l("Promotions") : this.l('Campaigns');
        this.titleService.setTitle( title + this.corarlApp);
    }
}
