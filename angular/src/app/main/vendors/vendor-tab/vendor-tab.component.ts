import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';
import { CacheService } from '../../shared/cache.service';

@Component({
    selector: 'app-vendor-tab',
    templateUrl: './vendor-tab.component.html',
    styleUrls: ['./vendor-tab.component.css'],
    animations: [appModuleAnimation()]
})
export class VendorTabComponent extends AppComponentBase implements OnInit, AfterContentChecked {


    canViewList: boolean = this.isGranted(PermissionName.tenant.setup.vendors.get) || this.isGranted(PermissionName.tenant.vendors.vendor.get) ; 
    canViewLisVedorType  :  boolean = this.isGranted(PermissionName.tenant.setup.vendorTypes.get); 
    cacheName = "vendor-tab";
    constructor(injector: Injector,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,

    ) {
        super(injector);
        this.titleService.setTitle(this.l("Vendors") + this.corarlApp);
    }

    activeTap: string;


    ngOnInit() {
        this.initTabFromCache();
    }

    initTabFromCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.activeTap = cache && cache != "" ? cache : 'vendorList';
    }

    ngAfterContentChecked() {
        //  this.filter = new GetTaxListInput();
        this.cdref.detectChanges();
    }

    tabClick(tab: string) {
        this.activeTap = tab;
        this._cacheService.setCache(this.cacheName, this.activeTap);
    }

}
