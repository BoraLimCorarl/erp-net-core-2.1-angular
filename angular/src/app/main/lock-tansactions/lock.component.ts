import { Component, OnInit, Injector, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-lock',
    templateUrl: './lock.component.html',
    animations: [appModuleAnimation()]
})
export class LockComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    constructor(injector: Injector,
        private titleService: Title,
        private cdref: ChangeDetectorRef,

    ) {
        super(injector);
        this.titleService.setTitle(this.l("TransactionLock") + this.corarlApp);
    }

    activeTap: string;


    ngOnInit() {
        this.activeTap = "transactionLock";
    }

    ngAfterContentChecked() {
        //  this.filter = new GetTaxListInput();
        this.cdref.detectChanges();
    }


}
