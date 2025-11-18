import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ProductionPlanDetailOutput, ProductionPlanServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy } from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import * as moment from 'moment';
@Component({
    selector: 'app-view-production-plan',
    templateUrl: './view-production-plan.component.html',
    styleUrls: ['./view-production-plan.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewProductionPlanComponent extends AppComponentBase implements OnInit {

    model: ProductionPlanDetailOutput;
    loading: boolean;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.delete);

    constructor(injector: Injector,
        private _productionPlanService: ProductionPlanServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("ViewBankTransfer") + this.corarlApp);
    }

    ngOnInit() {
        this.model = new ProductionPlanDetailOutput();
        this.getDetail();
    }

    getDetail(): void {
        this.loading = true;
        let id = this._route.snapshot.params['id'];
        this._productionPlanService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
            });
    }


    delete(params: any): void {
        this.confirmModal.show(params);
    }


    removeData() {
        this.primengTableHelper.showLoadingIndicator();
        this._productionPlanService.delete(this._route.snapshot.params['id'])
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.backToPrevious();
            });
    }
    
    confirm(params: any) {
        this.removeData();
    }
        
    close(form: NgForm): void {
        this.backToPrevious();
    }

}
