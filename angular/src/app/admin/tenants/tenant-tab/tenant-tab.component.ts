import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';
import { CacheService } from '@app/main/shared/cache.service';


@Component({
    selector: 'app-tenant-tab',
    templateUrl: './tenant-tab.component.html',
    styleUrls: ['./tenant-tab.component.css'],
    animations: [appModuleAnimation()]
})
export class TenantTabComponent extends AppComponentBase implements OnInit, AfterContentChecked {


    
     canviewCustomerList: boolean = this.isGranted(PermissionName.host.tenantByHost.signUps.get);
     canviewTenantList: boolean = this.isGranted(PermissionName.host.tenantByHost.hosttenant.get); 
     canviewSubScriptionHistory: boolean = this.isGranted(PermissionName.host.tenantByHost.hosttenant.get); 
    cacheName = "tenant-tab"; 
    constructor(injector: Injector,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,

    ) {
        super(injector);
        this.titleService.setTitle(this.l("Tenants") + this.corarlApp);
    }

    activeTap: string;


    ngOnInit() {
        this.initTabFromCache();
    }

    initTabFromCache() {
        let cache = this._cacheService.getCache(this.cacheName);
       this.activeTap = cache && cache != "" ? cache :  this.canviewTenantList && !this.canviewCustomerList && !this.canviewSubScriptionHistory ? "tenantList" : !this.canviewTenantList &&  !this.canviewSubScriptionHistory && this.canviewCustomerList ? "customerList": !this.canviewCustomerList && !this.canviewTenantList && this.canviewSubScriptionHistory ? "subScriptionHistoryList" : "tenantList";  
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
