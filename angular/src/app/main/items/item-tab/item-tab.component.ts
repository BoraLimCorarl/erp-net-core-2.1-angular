import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';
import { CacheService } from '../../shared/cache.service';

@Component({
    selector: 'app-item-tab',
    templateUrl: './item-tab.component.html',
    styleUrls: ['./item-tab.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemTabComponent extends AppComponentBase implements OnInit, AfterContentChecked {


    canViewList: boolean = this.isGranted(PermissionName.tenant.setup.items.get);
    canViewProperties: boolean = this.isGranted(PermissionName.tenant.setup.itemProperties.get);
    canViewPriceList: boolean = this.isGranted(PermissionName.tenant.customers.itemPrices.get);
    canViewCodeFormulaList: boolean = this.isGranted(PermissionName.tenant.setup.itemFormulas.get);
    cacheName = "item-tab";
    hasItemPriceFeature = this.feature.isEnabled("App.SetupFeatureItemPrices");
    constructor(injector: Injector,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,

    ) {
        super(injector);
        this.titleService.setTitle(this.l("Items") + this.corarlApp);
    }

    activeTap: string;


    ngOnInit() {
        this.initTabFromCache();
    }

    initTabFromCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.activeTap = cache && cache != "" ? cache : 'itemList';
    }

    ngAfterContentChecked() { 
        this.cdref.detectChanges();
    }
    tabClick(tab: string) {
        this.activeTap = tab;
        this._cacheService.setCache(this.cacheName, this.activeTap);
        
    }
}
