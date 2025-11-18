import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import { CacheService } from '../../shared/cache.service';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-physical-count-tab',
    templateUrl: './physical-count-tab.component.html',
    styleUrls: ['./physical-count-tab.component.css'],
    animations: [appModuleAnimation()]
})
export class PhysicalCountTabComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    cacheName = "physical-count-tab";
    canSetting: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.setting);

    constructor(injector: Injector,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,

    ) {
        super(injector);
        this.titleService.setTitle(this.l("PhysicalCount") + this.corarlApp);
    }

    activeTap: string;


    ngOnInit() {
        this.initTabFromCache();
    }

    initTabFromCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.activeTap = cache && cache != "" ? cache : 'physicalCount';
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
