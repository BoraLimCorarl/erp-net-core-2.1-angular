import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';
import { CacheService } from '../../shared/cache.service';

@Component({
    selector: 'app-customer-tab',
    templateUrl: './customer-tab.component.html',
    styleUrls: ['./customer-tab.component.css'],
    animations: [appModuleAnimation()]
})
export class CustomerTabComponent extends AppComponentBase implements OnInit, AfterContentChecked {


    canViewList: boolean = this.isGranted(PermissionName.tenant.setup.customers.get) || this.isGranted(PermissionName.tenant.customers.customer.get) ; 
    canViewLisCustomerType  :  boolean = this.isGranted(PermissionName.tenant.setup.customerTypes.get); 
    cacheName = "customer-tab";
    constructor(injector: Injector,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,

    ) {
        super(injector);
        this.titleService.setTitle(this.l("Customers") + this.corarlApp);
    }

    activeTap: string;


    ngOnInit() {
        this.initTabFromCache();
    }

    initTabFromCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.activeTap = cache && cache != "" ? cache : 'customerList';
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
