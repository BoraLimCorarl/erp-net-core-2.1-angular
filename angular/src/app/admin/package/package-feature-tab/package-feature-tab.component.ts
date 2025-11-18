import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';
import { CacheService } from '../../../main/shared/cache.service';

@Component({
    selector: 'app-package-feature-tab',
    templateUrl: './package-feature-tab.component.html',
    styleUrls: ['./package-feature-tab.component.css'],
    animations: [appModuleAnimation()]
})
export class PackageFeatureTabComponent extends AppComponentBase implements OnInit, AfterContentChecked {


    canViewPackage: boolean = this.isGranted(PermissionName.host.client.package.page);
    canViewFeature: boolean = this.isGranted(PermissionName.host.client.package.page);
    cacheName = "package-feature-tab";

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
        this.activeTap = cache && cache != "" ? cache : 'packageList';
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
        let title = !this.activeTap || this.activeTap == 'packageList' ? this.l("Packages") : this.l('Features');
        this.titleService.setTitle( title + this.corarlApp);
    }
}
