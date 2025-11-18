import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import { ProductionPlanServiceProxy, CreateOrUpdateProductionPlanInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { read } from 'fs';
import { ucs2 } from 'punycode';
@Component({
    selector: 'app-edit-production-plan',
    templateUrl: './edit-production-plan.component.html',
    styleUrls: ['./edit-production-plan.component.css'],
    animations: [appModuleAnimation()]
})

export class EditProductionPlanComponent extends AppComponentBase implements OnInit {

    model: CreateOrUpdateProductionPlanInput = new CreateOrUpdateProductionPlanInput();
    status: string = this.l("Open");
    isSubmitted: boolean;
    saving: boolean;
    startDate: Date = new Date();
    endDate: Date | undefined;
    isAutoSequence: boolean = false;
    locationId: string;
    requireReference: boolean;
    loading: boolean;

    isConfirm: boolean = false;
    isValidate: boolean = false;

    constructor(injector: Injector,
        private _productionPlanService: ProductionPlanServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewProductionPlan") + this.corarlApp);
    }

    getDetail() {
        let id = this._route.snapshot.params['id'];
        this.loading = true;
        this._productionPlanService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.model = new CreateOrUpdateProductionPlanInput();
                this.model.init(result);
                this.startDate = this.toLocalDate(result.startDate);
                if (result.endDate) this.endDate = this.toLocalDate(result.endDate);
                else this.endDate = undefined;
                this.locationId = result.locationId.toString();
                this.status = result.status == 1 ? this.l("Open") : this.l("Close");
            });
    }

    ngOnInit() {
        this.initVariable();

        this.getDetail();
    }

    locationChange(id) {
        this.locationId = id;
    }
    updateStatus(status) {
        this.model.status = status;
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 20;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new CreateOrUpdateProductionPlanInput();
        this.model.reference = "";
        this.model.status = 1;

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = this.appSession.tenant.defaultUserLocationId.toString();
        } else if (this.appSession.tenant.locationId) {

            this.locationId = this.appSession.tenant.locationId.toString();
        }
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.locationId && this.startDate && requireReference) {
            this.save(form, bool);
        }
        else {
            this.scrollTop();
        }
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.locationId = Number(this.locationId);
        this.model.startDate = moment(this.toUTCDate(this.startDate));
        this.model.endDate = this.endDate ? moment(this.toUTCDate(this.endDate)) : undefined;
        this._productionPlanService.update(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }

    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }
}
