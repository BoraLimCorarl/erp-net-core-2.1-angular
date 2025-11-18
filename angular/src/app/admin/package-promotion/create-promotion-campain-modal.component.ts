import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { PromotionServiceProxy, PromotionDto, CommonLookupServiceProxy, PromotionCampaignDto, PromotionCampaignServiceProxy, PackageEditionDto, PackageServiceProxy, PromotionCampaignEditionDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';
import * as moment from 'moment';
import { Guid } from 'guid-typescript';


@Component({
    selector: 'create-promotion-campain',
    templateUrl: './create-promotion-campain-modal.component.html',
})
export class CreatePromotionCampainModalComponent extends AppComponentBase implements OnInit {

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    model: PromotionCampaignDto = new PromotionCampaignDto();
    startDate: Date = new Date();
    endDate = new Date();
    packageItems: Array<any> = [];
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: PromotionCampaignServiceProxy,
        private _packageService: PackageServiceProxy) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new PromotionCampaignDto();
        this.model.campaignType = 0;
        this.isSubmitted = false;
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.endDate = moment(this.toUTCDate(this.endDate));
        this.model.startDate = moment(this.toUTCDate(this.startDate));
       
        if (this.model.isSpecificPackage) {
            this.model.promotionId = undefined;
            this.model.promotionEditions = [];
            this.packageItems.map(t => {
                let item = PromotionCampaignEditionDto.fromJS({
                    id: undefined,
                    editionId: t.editionId,
                    editionName: t.undefined,
                    sortOrder: t.sortOrder,
                    promotionId: t.promotionId,
                    promotionName: undefined,
                });
                this.model.promotionEditions.push(item);
            });

        }
        else {
            this.model.packageId = undefined;
            this.model.promotionEditions = undefined;
        }
        this._service.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.bsModalRef.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (!this.model.isSpecificPackage && !this.model.promotionId) {
            return;
        }

        if (this.model.campaignType == undefined) return;

        if (this.model.isSpecificPackage && !this.model.packageId && this.model.promotionEditions == undefined) {
            return;
        }
       
        if (this.validationPackage) {
            return;
        }
        if (form.valid && this.startDate && this.endDate) {
            this.save(form, bool);
        }
    }
    selectedPackageChange(param?: any) {
        if (this.model.packageId) {
            this.setPackageEditions(param);
        }
        else {
            this.packageItems = [];
        }
    }
    changeValue() {
        if (this.model.isSpecificPackage) {
            this.model.promotionId = undefined;
        } else {
            this.model.packageId = undefined;
            this.model.promotionEditions = undefined;
            this.packageItems = [];
        }
    }
    setPackageEditions(id: any) {
        this.loading = true;
        this.packageItems = [];
        this._packageService.getPackageEditions(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                result.items.map(s => {
                    let item = {
                        id: s.id,
                        editionId: s.editionId,
                        editionName: s.editionName,
                        sortOrder: s.sortOrder,
                        promotionId: undefined,
                    }
                    this.packageItems.push(item);
                });
            });
    }
    private reset(form: NgForm) {
        this.model = new PromotionCampaignDto();
        this.packageItems = [];
        form.reset();
        this.initModel();
    }

    get validationPackage(): boolean {

        if (this.model.isSpecificPackage) {
            return !this.packageItems || !this.packageItems.length || !this.packageItems.find(t => t.promotionId != undefined && t.promotionId != Guid.EMPTY);           
        }
        else {
            return !this.model.promotionId;
        }

    }
}

